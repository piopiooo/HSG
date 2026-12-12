import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  ADMIN_TEACHER_EMAIL,
  fetchTeacherTrackingData,
  isAdminTeacherUser,
  syncAllLocalStudentsToCloud,
} from "../services/cloudSync";
import type {
  CloudDailyLogRecord,
  CloudStudentSummary,
  DailyLogMap,
  StudentProfile,
} from "../types";
import {
  calcDayXp,
  getDayKey,
  LS_KEYS,
  readJson,
  sanitizeRoomCode,
  toStudentSlug,
} from "../utils/storage";
import { ModuleShell, type KpiStat, type SegmentedTab } from "./ModuleShell";

type TrackPeriod = "day" | "week" | "month";

interface TeacherDashboardProps {
  authUser: User | null;
  userRole: "teacher" | "student";
  authBusy: boolean;
  authError: string;
  activeStudent: StudentProfile | null;
  onGoogleSignIn: () => void;
}

interface AggregatedStudentRow {
  profileId: string;
  studentName: string;
  studentClass: string;
  roomCode: string;
  idN: number;
  idR: number;
  wfN: number;
  wfR: number;
  wrN: number;
  wrR: number;
  totalN: number;
  totalR: number;
  accuracy: number;
  xp: number;
  activeDays: number;
  idiomsMastered: number;
  wfMastered: number;
  wrCorrect: number;
  wrAttempted: number;
  wfWrongRoots: string[];
  dailyBreakdown: CloudDailyLogRecord[];
}

function getMondayOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - day);
  return copy;
}

function formatShortVi(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

function collectLocalStudentsLogs(): {
  profiles: CloudStudentSummary[];
  logs: CloudDailyLogRecord[];
} {
  const profiles: CloudStudentSummary[] = [];
  const logs: CloudDailyLogRecord[] = [];
  const activeMe = readJson<StudentProfile | null>(LS_KEYS.ME, null);

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith("hsg_log_") || k === "hsg_log_") continue;
      const rawName = k.slice("hsg_log_".length);
      const map = readJson<DailyLogMap>(k, {});
      const days = Object.keys(map).sort();
      if (days.length === 0) continue;

      const wfMeta = readJson<{
        studentName?: string;
        studentClass?: string;
        roomCode?: string;
        masteredIds?: number[];
      } | null>(`${LS_KEYS.WF_STATE}__${toStudentSlug(rawName)}`, null);

      const isMe = activeMe && activeMe.name.trim().toLowerCase() === rawName;
      const displayName =
        (isMe ? activeMe.name : wfMeta?.studentName)?.trim() || rawName;
      const studentClass =
        (isMe ? activeMe.cls : wfMeta?.studentClass)?.trim() || "Trên máy";
      const roomCode = sanitizeRoomCode(
        (isMe ? activeMe.roomCode : wfMeta?.roomCode) || "LOCAL"
      );

      const profileId = `local__${rawName}`;
      let totalXp = 0;
      days.forEach((d) => {
        const e = map[d] || {};
        const xp = calcDayXp(e);
        totalXp += xp;
        logs.push({
          logId: `${profileId}__${d}`,
          uid: "local",
          profileId,
          studentSlug: rawName,
          studentName: displayName,
          studentClass,
          roomCode,
          day: d,
          idN: e.id?.n || 0,
          idR: e.id?.r || 0,
          wfN: e.wf?.n || 0,
          wfR: e.wf?.r || 0,
          wrN: e.wr?.n || 0,
          wrR: e.wr?.r || 0,
          xp,
        });
      });

      profiles.push({
        profileId,
        uid: "local",
        studentSlug: rawName,
        studentName: displayName,
        studentClass,
        roomCode,
        idiomsMastered: 0,
        wfMastered: Array.isArray(wfMeta?.masteredIds) ? wfMeta.masteredIds.length : 0,
        wrAttempted: 0,
        wrCorrect: 0,
        totalXp,
        streak: 0,
        lastActiveDay: days[days.length - 1],
        wfWrongRoots: [],
      });
    }
  } catch {
    // ignore storage iteration error
  }
  return { profiles, logs };
}

function formatReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: string; path?: string };
    if (parsed?.error) {
      return parsed.path
        ? `Không thể truy cập ${parsed.path}: ${parsed.error}`
        : parsed.error;
    }
  } catch {
    // plain message
  }
  return raw || "Không thể tải dữ liệu lớp lúc này.";
}

export function TeacherDashboard({
  authUser,
  userRole,
  authBusy,
  authError,
  activeStudent,
  onGoogleSignIn,
}: TeacherDashboardProps) {
  const [period, setPeriod] = useState<TrackPeriod>("day");
  const [selectedDay, setSelectedDay] = useState<string>(() => getDayKey());
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => getMondayOfWeek(new Date()));
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getDayKey().slice(0, 7)
  );
  const [roomFilter, setRoomFilter] = useState<string>("ALL");
  const [searchText, setSearchText] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [cloudProfiles, setCloudProfiles] = useState<CloudStudentSummary[]>([]);
  const [cloudLogs, setCloudLogs] = useState<CloudDailyLogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [pushingLocal, setPushingLocal] = useState(false);
  const [pushMessage, setPushMessage] = useState("");
  const [fetchError, setFetchError] = useState("");
  const [lastFetchedAt, setLastFetchedAt] = useState<string>("");

  const isTeacherAuth = Boolean(
    authUser &&
      authUser.emailVerified &&
      (userRole === "teacher" || isAdminTeacherUser(authUser))
  );

  const { rangeStart, rangeEnd, rangeLabel } = useMemo(() => {
    if (period === "day") {
      return {
        rangeStart: selectedDay,
        rangeEnd: selectedDay,
        rangeLabel: `Ngày ${formatShortVi(selectedDay)}`,
      };
    }
    if (period === "week") {
      const sun = new Date(weekAnchor);
      sun.setDate(weekAnchor.getDate() + 6);
      const startStr = getDayKey(weekAnchor);
      const endStr = getDayKey(sun);
      return {
        rangeStart: startStr,
        rangeEnd: endStr,
        rangeLabel: `Tuần ${startStr.slice(8, 10)}/${startStr.slice(5, 7)} – ${endStr.slice(8, 10)}/${endStr.slice(5, 7)}/${endStr.slice(0, 4)}`,
      };
    }
    const [y, m] = selectedMonth.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    return {
      rangeStart: `${selectedMonth}-01`,
      rangeEnd: `${selectedMonth}-${String(lastDay).padStart(2, "0")}`,
      rangeLabel: `Tháng ${String(m).padStart(2, "0")}/${y}`,
    };
  }, [period, selectedDay, weekAnchor, selectedMonth]);

  const loadData = useCallback(async () => {
    if (!isTeacherAuth) return;
    setLoading(true);
    setFetchError("");
    try {
      // Fetch last 120 days or back to rangeStart so switching day/week/month is instant
      const d = new Date();
      d.setDate(d.getDate() - 120);
      const fallbackSince = getDayKey(d);
      const sinceDay = rangeStart < fallbackSince ? rangeStart : fallbackSince;

      const data = await fetchTeacherTrackingData(sinceDay);
      setCloudProfiles(data.profiles);
      setCloudLogs(data.logs);
      setLastFetchedAt(
        new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (err) {
      setFetchError(formatReadableError(err));
    } finally {
      setLoading(false);
    }
  }, [isTeacherAuth, rangeStart]);

  useEffect(() => {
    if (isTeacherAuth) {
      void loadData();
    }
  }, [isTeacherAuth, loadData]);

  // Merge cloud records with any un-synced local browser records so nothing is hidden
  const localFallback = useMemo(() => collectLocalStudentsLogs(), [cloudProfiles.length]);

  const localUnsyncedProfiles = useMemo(() => {
    if (!isTeacherAuth) return localFallback.profiles;
    const cloudNames = new Set(
      cloudProfiles.map((p) => p.studentName.trim().toLowerCase())
    );
    return localFallback.profiles.filter(
      (lp) => !cloudNames.has(lp.studentName.trim().toLowerCase())
    );
  }, [isTeacherAuth, cloudProfiles, localFallback.profiles]);

  const activeProfiles = useMemo(() => {
    if (!isTeacherAuth) return localFallback.profiles;
    return [...cloudProfiles, ...localUnsyncedProfiles];
  }, [isTeacherAuth, cloudProfiles, localFallback.profiles, localUnsyncedProfiles]);

  const activeLogs = useMemo(() => {
    if (!isTeacherAuth) return localFallback.logs;
    const unsyncedIds = new Set(localUnsyncedProfiles.map((p) => p.profileId));
    const extraLogs = localFallback.logs.filter((l) => unsyncedIds.has(l.profileId));
    return [...cloudLogs, ...extraLogs];
  }, [isTeacherAuth, cloudLogs, localFallback.logs, localUnsyncedProfiles]);

  const handlePushLocalToCloud = async () => {
    if (!authUser) return;
    setPushingLocal(true);
    setPushMessage("");
    const res = await syncAllLocalStudentsToCloud(authUser, activeStudent);
    setPushingLocal(false);
    if (res.error) {
      setPushMessage(`Lỗi đẩy dữ liệu: ${res.error}`);
    } else {
      setPushMessage(`Đã đồng bộ ${res.syncedCount} hồ sơ từ máy lên Cloud.`);
      await loadData();
    }
  };

  const roomOptions = useMemo(() => {
    const set = new Set<string>();
    activeProfiles.forEach((p) => {
      if (p.roomCode) set.add(p.roomCode);
    });
    return Array.from(set).sort();
  }, [activeProfiles]);

  const rows: AggregatedStudentRow[] = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const logsByProfile = new Map<string, CloudDailyLogRecord[]>();

    activeLogs.forEach((log) => {
      if (log.day < rangeStart || log.day > rangeEnd) return;
      const arr = logsByProfile.get(log.profileId) || [];
      arr.push(log);
      logsByProfile.set(log.profileId, arr);
    });

    const result: AggregatedStudentRow[] = [];
    const seenProfileIds = new Set<string>();

    const pushRow = (
      profileId: string,
      studentName: string,
      studentClass: string,
      roomCode: string,
      idiomsMastered: number,
      wfMastered: number,
      wrCorrect: number,
      wrAttempted: number,
      wfWrongRoots: string[]
    ) => {
      if (roomFilter !== "ALL" && roomCode !== roomFilter) return;
      if (
        q &&
        !`${studentName} ${studentClass} ${roomCode}`.toLowerCase().includes(q)
      ) {
        return;
      }
      const pLogs = (logsByProfile.get(profileId) || []).sort((a, b) =>
        b.day.localeCompare(a.day)
      );

      let idN = 0,
        idR = 0,
        wfN = 0,
        wfR = 0,
        wrN = 0,
        wrR = 0,
        xp = 0;
      pLogs.forEach((l) => {
        idN += l.idN;
        idR += l.idR;
        wfN += l.wfN;
        wfR += l.wfR;
        wrN += l.wrN;
        wrR += l.wrR;
        xp += l.xp;
      });
      const totalN = idN + wfN + wrN;
      const totalR = idR + wfR + wrR;
      const accuracy = totalN > 0 ? Math.round((totalR * 100) / totalN) : 0;

      result.push({
        profileId,
        studentName,
        studentClass,
        roomCode,
        idN,
        idR,
        wfN,
        wfR,
        wrN,
        wrR,
        totalN,
        totalR,
        accuracy,
        xp,
        activeDays: pLogs.length,
        idiomsMastered,
        wfMastered,
        wrCorrect,
        wrAttempted,
        wfWrongRoots,
        dailyBreakdown: pLogs,
      });
    };

    activeProfiles.forEach((p) => {
      seenProfileIds.add(p.profileId);
      pushRow(
        p.profileId,
        p.studentName,
        p.studentClass,
        p.roomCode,
        p.idiomsMastered,
        p.wfMastered,
        p.wrCorrect,
        p.wrAttempted,
        p.wfWrongRoots
      );
    });

    // Also include any log whose profile isn't in activeProfiles yet
    logsByProfile.forEach((arr, pid) => {
      if (seenProfileIds.has(pid) || arr.length === 0) return;
      const sample = arr[0];
      pushRow(
        pid,
        sample.studentName,
        sample.studentClass,
        sample.roomCode,
        0,
        0,
        0,
        0,
        []
      );
    });

    return result.sort(
      (a, b) => b.xp - a.xp || b.totalN - a.totalN || a.studentName.localeCompare(b.studentName)
    );
  }, [activeProfiles, activeLogs, rangeStart, rangeEnd, roomFilter, searchText]);

  const summary = useMemo(() => {
    const activeStudents = rows.filter((r) => r.totalN > 0).length;
    const totalQuestions = rows.reduce((s, r) => s + r.totalN, 0);
    const totalRight = rows.reduce((s, r) => s + r.totalR, 0);
    const totalXp = rows.reduce((s, r) => s + r.xp, 0);
    const avgAccuracy =
      totalQuestions > 0 ? Math.round((totalRight * 100) / totalQuestions) : 0;
    return { activeStudents, totalQuestions, avgAccuracy, totalXp };
  }, [rows]);

  const exportCsv = () => {
    const esc = (v: string | number) =>
      `"${String(v ?? "").replace(/"/g, '""')}"`;
    let csv = "\uFEFF";
    csv += `BAO CAO THEO DOI HOC SINH HSG 9 - ${rangeLabel}\n`;
    csv +=
      "STT,Ho va ten,Lop,Phong,So ngay hoc,Idioms dung/tong,Word Form dung/tong,Writing dung/tong,Tong dung,Tong cau,Chinh xac (%),XP trong ky,Idiom thuoc (/100),WF thuoc (/340),WR dung (/180),Tu WF hay sai\n";
    rows.forEach((r, idx) => {
      csv += [
        idx + 1,
        esc(r.studentName),
        esc(r.studentClass),
        esc(r.roomCode),
        r.activeDays,
        `${r.idR}/${r.idN}`,
        `${r.wfR}/${r.wfN}`,
        `${r.wrR}/${r.wrN}`,
        r.totalR,
        r.totalN,
        `${r.accuracy}%`,
        r.xp,
        r.idiomsMastered,
        r.wfMastered,
        r.wrCorrect,
        esc(r.wfWrongRoots.join("; ")),
      ].join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BaoCao_HSG9_${period}_${rangeStart}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: SegmentedTab<TrackPeriod>[] = [
    { id: "day", label: "Theo Ngày" },
    { id: "week", label: "Theo Tuần" },
    { id: "month", label: "Theo Tháng" },
  ];

  const kpis: KpiStat[] = [
    { label: "HS hoạt động", value: `${summary.activeStudents}/${rows.length}` },
    { label: "Câu trong kỳ", value: summary.totalQuestions, tone: "emerald" },
    { label: "Chính xác TB", value: `${summary.avgAccuracy}%`, tone: "amber" },
    { label: "Tổng XP kỳ", value: summary.totalXp },
  ];

  const fmtCell = (r: number, n: number) => (n > 0 ? `${r}/${n}` : "–");

  return (
    <ModuleShell
      title="Theo dõi lớp (Giáo viên)"
      subtitle={
        isTeacherAuth
          ? `Đồng bộ trực tuyến · ${rangeLabel}${lastFetchedAt ? ` · Cập nhật ${lastFetchedAt}` : ""}`
          : "Kết nối Google Giáo viên để xem bài nộp từ tất cả học sinh"
      }
      rightAction={
        isTeacherAuth ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              aria-label="Làm mới dữ liệu"
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        ) : undefined
      }
      tabs={tabs}
      activeTab={period}
      onTabChange={setPeriod}
      kpis={kpis}
    >
      {/* Cloud Auth Gate Banner */}
      {!isTeacherAuth && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          {!authUser ? (
            <>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Đăng nhập tài khoản Giáo viên để theo dõi từ xa
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Dùng email giáo viên ({ADMIN_TEACHER_EMAIL}) đăng nhập Google để xem kết quả làm bài của toàn bộ học sinh trên các thiết bị khác nhau. (Bên dưới đang hiển thị tạm dữ liệu học sinh đã làm trên máy này nếu có.)
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Cloud className="w-4 h-4" />
                {authBusy ? "Đang đăng nhập..." : "Đăng nhập Google Giáo viên"}
              </button>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Tài khoản đang đăng nhập ({authUser.email}) đang ở quyền Học sinh
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Để xem điểm toàn lớp, vui lòng đăng nhập bằng tài khoản Giáo viên ({ADMIN_TEACHER_EMAIL}).
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shrink-0"
              >
                Đổi tài khoản Google
              </button>
            </div>
          )}
          {authError && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {authError}
            </p>
          )}
        </div>
      )}

      {isTeacherAuth && localUnsyncedProfiles.length > 0 && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs text-amber-900 dark:text-amber-200">
            <strong>Có {localUnsyncedProfiles.length} học sinh làm trên máy này chưa lên Cloud.</strong>{" "}
            Bấm đồng bộ để lưu chung lên bảng theo dõi trực tuyến.
            {pushMessage && <div className="mt-1 font-semibold">{pushMessage}</div>}
          </div>
          <button
            type="button"
            disabled={pushingLocal}
            onClick={() => void handlePushLocalToCloud()}
            className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0"
          >
            {pushingLocal ? "Đang đồng bộ..." : "Đẩy lên Cloud"}
          </button>
        </div>
      )}

      {isTeacherAuth && localUnsyncedProfiles.length === 0 && pushMessage && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {pushMessage}
        </div>
      )}

      {/* Time Picker + Room Filter + Search */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
        {period === "day" && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDay}
              onChange={(e) => {
                if (e.target.value) setSelectedDay(e.target.value);
              }}
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="button"
              onClick={() => setSelectedDay(getDayKey())}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
            >
              Hôm nay
            </button>
          </div>
        )}

        {period === "week" && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const prev = new Date(weekAnchor);
                prev.setDate(prev.getDate() - 7);
                setWeekAnchor(prev);
              }}
              aria-label="Tuần trước"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setWeekAnchor(getMondayOfWeek(new Date()))}
              className="flex-1 min-h-[44px] px-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
            >
              {rangeLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = new Date(weekAnchor);
                next.setDate(next.getDate() + 7);
                setWeekAnchor(next);
              }}
              aria-label="Tuần sau"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {period === "month" && (
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => {
                if (e.target.value) setSelectedMonth(e.target.value);
              }}
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="button"
              onClick={() => setSelectedMonth(getDayKey().slice(0, 7))}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
            >
              Tháng này
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm tên học sinh, lớp..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base sm:text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-xs font-semibold outline-none focus:border-emerald-600"
          >
            <option value="ALL">Tất cả phòng ({activeProfiles.length})</option>
            {roomOptions.map((r) => (
              <option key={r} value={r}>
                Phòng: {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {fetchError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-xs text-rose-700 dark:text-rose-300">
          {fetchError}
        </div>
      )}

      {/* Student Results List */}
      {rows.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {loading
            ? "Đang tải danh sách học sinh..."
            : "Chưa có dữ liệu học sinh nào trong bộ lọc này."}
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((r, idx) => {
            const expanded = expandedId === r.profileId;
            return (
              <div
                key={r.profileId}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(expanded ? null : r.profileId)
                  }
                  className="w-full p-4 text-left space-y-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                          {r.studentName}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {r.studentClass || "Tự do"} · {r.roomCode}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        Tích luỹ: Idioms {r.idiomsMastered}/100 · WF {r.wfMastered}/340 · Writing {r.wrCorrect}/{r.wrAttempted}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          ⭐ {r.xp} XP
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {r.totalR}/{r.totalN} ({r.accuracy}%)
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Period 4-column summary */}
                  <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2 text-center font-mono text-xs tabular-nums">
                    <div>
                      <div className="text-[10px] font-sans text-slate-400">Idioms</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {fmtCell(r.idR, r.idN)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-sans text-slate-400">Word Form</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {fmtCell(r.wfR, r.wfN)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-sans text-slate-400">Writing</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {fmtCell(r.wrR, r.wrN)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-sans text-slate-400">Ngày học</div>
                      <div className="font-bold text-emerald-700 dark:text-emerald-400">
                        {r.activeDays}
                      </div>
                    </div>
                  </div>
                </button>

                {expanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 bg-slate-50/40 dark:bg-slate-950/30">
                    {r.wfWrongRoots.length > 0 && (
                      <p className="text-xs text-rose-600 dark:text-rose-400">
                        <strong>Từ Word Form hay sai:</strong>{" "}
                        <span className="font-mono">{r.wfWrongRoots.join(", ")}</span>
                      </p>
                    )}

                    {r.dailyBreakdown.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Chưa làm câu nào trong {rangeLabel}.
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Chi tiết từng ngày trong kỳ ({r.dailyBreakdown.length} ngày):
                        </p>
                        <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs tabular-nums">
                          {r.dailyBreakdown.map((d) => (
                            <div
                              key={d.logId}
                              className="px-3 py-2 flex items-center justify-between gap-2 flex-wrap"
                            >
                              <span className="font-bold text-slate-900 dark:text-white">
                                {formatShortVi(d.day)}
                              </span>
                              <span className="text-slate-600 dark:text-slate-300">
                                ID {fmtCell(d.idR, d.idN)} · WF {fmtCell(d.wfR, d.wfN)} · WR {fmtCell(d.wrR, d.wrN)}
                              </span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                ⭐ {d.xp}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </ModuleShell>
  );
}

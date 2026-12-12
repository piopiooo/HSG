import { useMemo, useState } from "react";
import type { User } from "firebase/auth";
import {
  CheckCircle2,
  Cloud,
  Flame,
  GraduationCap,
  RefreshCw,
  Star,
  Target,
  UserRoundCheck,
} from "lucide-react";
import type { CloudSyncStatus } from "../services/cloudSync";
import type { DailyLogMap, DayModuleStats, StudentProfile } from "../types";
import { calcDayXp, calcStreak, getDayKey, sanitizeRoomCode } from "../utils/storage";

type PeriodView = "day" | "week" | "month";

interface ReportViewProps {
  student: StudentProfile;
  logMap: DailyLogMap;
  authUser: User | null;
  userRole: "teacher" | "student";
  syncStatus: CloudSyncStatus;
  onSyncNow: () => void;
  onSwitchStudent: () => void;
  onOpenTeacherView: () => void;
}

function formatStatsCell(c?: DayModuleStats) {
  if (!c || !c.n) return "–";
  const pct = Math.round((c.r * 100) / c.n);
  return `${c.r}/${c.n} (${pct}%)`;
}

function getIsoWeekRange(dayStr: string): { key: string; label: string } {
  const [y, m, d] = dayStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayOfWeek = (dt.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(dt);
  monday.setDate(dt.getDate() - dayOfWeek);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmtShort = (x: Date) =>
    `${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}`;
  const monKey = getDayKey(monday);
  return {
    key: monKey,
    label: `${fmtShort(monday)} – ${fmtShort(sunday)}/${sunday.getFullYear()}`,
  };
}

export function ReportView({
  student,
  logMap,
  authUser,
  userRole,
  syncStatus,
  onSyncNow,
  onSwitchStudent,
  onOpenTeacherView,
}: ReportViewProps) {
  const [periodView, setPeriodView] = useState<PeriodView>("day");

  const days = Object.keys(logMap).sort().reverse();
  const todayKey = getDayKey();
  const todayLog = logMap[todayKey] || {};

  const streak = calcStreak(logMap);
  const todayXp = calcDayXp(todayLog);
  const totalXp = days.reduce((acc, d) => acc + calcDayXp(logMap[d]), 0);

  const todayCount =
    (todayLog.id?.n || 0) + (todayLog.wf?.n || 0) + (todayLog.wr?.n || 0);
  const todayRight =
    (todayLog.id?.r || 0) + (todayLog.wf?.r || 0) + (todayLog.wr?.r || 0);
  const goalPct = Math.min(100, Math.round((todayCount / 40) * 100));

  const aggregatedRows = useMemo(() => {
    if (periodView === "day") {
      return days.map((d) => {
        const entry = logMap[d] || {};
        return {
          key: d,
          label: d.split("-").reverse().join("/"),
          id: entry.id || { n: 0, r: 0 },
          wf: entry.wf || { n: 0, r: 0 },
          wr: entry.wr || { n: 0, r: 0 },
          xp: calcDayXp(entry),
          activeDays: 1,
        };
      });
    }

    const bucketMap = new Map<
      string,
      {
        key: string;
        label: string;
        id: DayModuleStats;
        wf: DayModuleStats;
        wr: DayModuleStats;
        xp: number;
        activeDays: number;
      }
    >();

    days.forEach((d) => {
      const entry = logMap[d] || {};
      let key = d.slice(0, 7);
      let label = `Tháng ${d.slice(5, 7)}/${d.slice(0, 4)}`;
      if (periodView === "week") {
        const wk = getIsoWeekRange(d);
        key = wk.key;
        label = `Tuần ${wk.label}`;
      }

      const cur = bucketMap.get(key) || {
        key,
        label,
        id: { n: 0, r: 0 },
        wf: { n: 0, r: 0 },
        wr: { n: 0, r: 0 },
        xp: 0,
        activeDays: 0,
      };
      cur.id.n += entry.id?.n || 0;
      cur.id.r += entry.id?.r || 0;
      cur.wf.n += entry.wf?.n || 0;
      cur.wf.r += entry.wf?.r || 0;
      cur.wr.n += entry.wr?.n || 0;
      cur.wr.r += entry.wr?.r || 0;
      cur.xp += calcDayXp(entry);
      cur.activeDays += 1;
      bucketMap.set(key, cur);
    });

    return Array.from(bucketMap.values()).sort((a, b) =>
      b.key.localeCompare(a.key)
    );
  }, [days, logMap, periodView]);

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Hồ sơ học tập · Phòng {sanitizeRoomCode(student.roomCode)}
            </p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {student.name}
              {student.cls ? ` · ${student.cls}` : ""}
            </h1>
          </div>
          <button
            type="button"
            onClick={onSwitchStudent}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 shrink-0"
          >
            <UserRoundCheck className="w-4 h-4" />
            Đổi / Cloud
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 min-w-0">
            <Cloud
              className={`w-4 h-4 shrink-0 ${
                !authUser
                  ? "text-slate-400"
                  : syncStatus.state === "error"
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            />
            <span className="truncate">
              {!authUser
                ? "Đang lưu trên máy · Chạm Đổi / Cloud để đăng nhập Google"
                : syncStatus.state === "error"
                ? `Lỗi đồng bộ: ${syncStatus.error || "Không xác định"}`
                : syncStatus.state === "syncing"
                ? "Đang đồng bộ lên Cloud..."
                : syncStatus.lastSyncedAt
                ? `Đã đồng bộ (${syncStatus.lastSyncedAt}) · ${authUser.email}`
                : `Đã kết nối Cloud (${authUser.email})`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {authUser && (
              <button
                type="button"
                disabled={syncStatus.state === "syncing"}
                onClick={onSyncNow}
                className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1.5"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    syncStatus.state === "syncing" ? "animate-spin" : ""
                  }`}
                />
                Đồng bộ ngay
              </button>
            )}
            {userRole === "teacher" && (
              <button
                type="button"
                onClick={onOpenTeacherView}
                className="min-h-[38px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5"
              >
                <GraduationCap className="w-4 h-4" />
                Mở bảng Giáo viên →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3-stat KPI bar */}
      <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-3.5 text-center">
          <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
            <Flame className="w-4 h-4" />
            <span className="font-mono text-xl font-bold tabular-nums">{streak}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Chuỗi ngày</p>
        </div>
        <div className="p-3.5 text-center">
          <div className="flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400">
            <Star className="w-4 h-4" />
            <span className="font-mono text-xl font-bold tabular-nums">{todayXp}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">XP hôm nay</p>
        </div>
        <div className="p-3.5 text-center">
          <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalXp}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tổng XP</p>
        </div>
      </div>

      {/* Daily 40-question goal */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            {todayCount >= 40 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Target className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>
              {todayCount >= 40
                ? "Hoàn thành mục tiêu hôm nay"
                : `Mục tiêu hôm nay: ${todayCount}/40 câu`}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {todayRight} đúng · {goalPct}%
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <div>
            Idioms: <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">{formatStatsCell(todayLog.id)}</span>
          </div>
          <div>
            Word Form: <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">{formatStatsCell(todayLog.wf)}</span>
          </div>
          <div>
            Writing: <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">{formatStatsCell(todayLog.wr)}</span>
          </div>
        </div>
      </div>

      {/* Period History (Day / Week / Month) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Nhật ký luyện tập cá nhân
          </h3>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(
              [
                { id: "day", label: "Ngày" },
                { id: "week", label: "Tuần" },
                { id: "month", label: "Tháng" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriodView(tab.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  periodView === tab.id
                    ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {aggregatedRows.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Chưa có kết quả. Làm bài ở 3 phần Idioms, Word Form hoặc Writing để lưu điểm tại đây.
          </div>
        ) : (
          <>
            {/* Mobile compact stacked list */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
              {aggregatedRows.map((row) => {
                const sumN = row.id.n + row.wf.n + row.wr.n;
                const sumR = row.id.r + row.wf.r + row.wr.r;
                const acc = sumN ? Math.round((sumR * 100) / sumN) : 0;
                return (
                  <div key={row.key} className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {row.label}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {sumR}/{sumN} ({acc}%) · ⭐ {row.xp}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div>ID: <span className="font-mono text-slate-700 dark:text-slate-300">{formatStatsCell(row.id)}</span></div>
                      <div>WF: <span className="font-mono text-slate-700 dark:text-slate-300">{formatStatsCell(row.wf)}</span></div>
                      <div>WR: <span className="font-mono text-slate-700 dark:text-slate-300">{formatStatsCell(row.wr)}</span></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">
                      {periodView === "day" ? "Ngày" : periodView === "week" ? "Tuần" : "Tháng"}
                    </th>
                    <th className="py-2.5 px-3 font-semibold">Idioms</th>
                    <th className="py-2.5 px-3 font-semibold">Word Form</th>
                    <th className="py-2.5 px-3 font-semibold">Writing</th>
                    <th className="py-2.5 px-3 font-semibold">Tổng</th>
                    <th className="py-2.5 px-4 font-semibold text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs tabular-nums">
                  {aggregatedRows.map((row) => {
                    const sumStats: DayModuleStats = {
                      n: row.id.n + row.wf.n + row.wr.n,
                      r: row.id.r + row.wf.r + row.wr.r,
                    };
                    return (
                      <tr key={row.key}>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                          {row.label}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{formatStatsCell(row.id)}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{formatStatsCell(row.wf)}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{formatStatsCell(row.wr)}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{formatStatsCell(sumStats)}</td>
                        <td className="py-2.5 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                          ⭐ {row.xp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

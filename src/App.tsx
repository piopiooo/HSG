import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  Flame,
  GraduationCap,
  Layers,
  MessageSquareQuote,
  Moon,
  PenLine,
  Star,
  Sun,
  Trophy,
  UserRound,
} from "lucide-react";
import { IdiomsModule } from "./components/IdiomsModule";
import { LoginModal } from "./components/LoginModal";
import { ReportView } from "./components/ReportView";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { WordFormModule } from "./components/WordFormModule";
import { WritingModule } from "./components/WritingModule";
import { auth } from "./firebase";
import {
  type CloudSyncStatus,
  ensureUserRoleDoc,
  formatAuthErrorVi,
  getCloudSyncStatus,
  hydrateOwnLogsFromCloud,
  isAdminTeacherUser,
  scheduleStudentCloudSync,
  signInWithGoogle,
  signOutGoogle,
  subscribeCloudSyncStatus,
  syncStudentNow,
} from "./services/cloudSync";
import type { DailyLogMap, ModuleId, StudentProfile, XpToastState } from "./types";
import {
  getSavedAccent,
  saveAccent,
  type AccentCode,
} from "./utils/speech";
import {
  LS_KEYS,
  calcDayXp,
  calcStreak,
  getDayKey,
  getLogKey,
  readJson,
  recordModuleAttempt,
  seedStudentRecords,
  writeJson,
} from "./utils/storage";

function getInitialModule(): ModuleId {
  const h = window.location.hash.slice(1);
  if (h === "id" || h === "wf" || h === "wr" || h === "rp" || h === "gv") return h;
  return "id";
}

function getInitialTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem(LS_KEYS.THEME);
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  } catch {
    // ignore
  }
  return "light";
}

const NAV_ITEMS: { id: ModuleId; label: string; icon: typeof MessageSquareQuote }[] = [
  { id: "id", label: "Idioms", icon: MessageSquareQuote },
  { id: "wf", label: "Word Form", icon: Layers },
  { id: "wr", label: "Writing", icon: PenLine },
  { id: "rp", label: "Hôm nay", icon: Trophy },
  { id: "gv", label: "Giáo viên", icon: GraduationCap },
];

export default function App() {
  const [student, setStudent] = useState<StudentProfile | null>(() =>
    readJson<StudentProfile | null>(LS_KEYS.ME, null)
  );
  const [loginOpen, setLoginOpen] = useState<boolean>(() => !readJson(LS_KEYS.ME, null));
  const [activeModule, setActiveModule] = useState<ModuleId>(() => getInitialModule());
  const [theme, setTheme] = useState<"light" | "dark">(() => getInitialTheme());
  const [logMap, setLogMap] = useState<DailyLogMap>(() => {
    const me = readJson<StudentProfile | null>(LS_KEYS.ME, null);
    return me ? readJson<DailyLogMap>(getLogKey(me.name), {}) : {};
  });
  const [toast, setToast] = useState<XpToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Firebase Auth Gate
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userRole, setUserRole] = useState<"teacher" | "student">("student");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() => getCloudSyncStatus());
  const [accent, setAccent] = useState<AccentCode>(() => getSavedAccent());

  useEffect(() => subscribeCloudSyncStatus(setSyncStatus), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(LS_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setUserRole("student");
        return;
      }
      const adminFallback = isAdminTeacherUser(user);
      if (adminFallback) {
        setUserRole("teacher");
      }
      void ensureUserRoleDoc(user)
        .then((role) => {
          setUserRole(adminFallback ? "teacher" : role);
        })
        .catch(() => {
          setUserRole(adminFallback ? "teacher" : "student");
        });
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (student) {
      seedStudentRecords(student);
      setLogMap(readJson<DailyLogMap>(getLogKey(student.name), {}));
    }
  }, [student]);

  useEffect(() => {
    if (!authReady || !authUser || !student) return;
    void hydrateOwnLogsFromCloud(authUser, student)
      .then((merged) => {
        setLogMap(merged);
        scheduleStudentCloudSync(authUser, student, true);
      })
      .catch(() => {
        // Ignore offline hydration error; local logs remain available
      });
  }, [authReady, authUser, student]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError("");
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatAuthErrorVi(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    setAuthError("");
    try {
      await signOutGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Không thể đăng xuất."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSelectModule = (mod: ModuleId) => {
    setActiveModule(mod);
    if (window.location.hash !== `#${mod}`) {
      window.history.replaceState(null, "", `#${mod}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveStudent = (profile: StudentProfile) => {
    writeJson(LS_KEYS.ME, profile);
    seedStudentRecords(profile);
    setStudent(profile);
    setLogMap(readJson<DailyLogMap>(getLogKey(profile.name), {}));
    setLoginOpen(false);
    if (authUser) {
      scheduleStudentCloudSync(authUser, profile, true);
    }
  };

  const handleLogAttempt = useCallback(
    (mod: "id" | "wf" | "wr", ok: boolean) => {
      if (!student) return;
      const { logMap: nextMap, toastText } = recordModuleAttempt(student.name, mod, ok);
      setLogMap(nextMap);

      if (authUser) {
        scheduleStudentCloudSync(authUser, student, false);
      }

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text: toastText, ok });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 1300);
    },
    [student, authUser]
  );

  const streak = useMemo(() => calcStreak(logMap), [logMap]);
  const todayXp = useMemo(() => calcDayXp(logMap[getDayKey()]), [logMap]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Compact Sticky Top Bar (48px) */}
      <header className="sticky top-0 z-30 h-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-2">
          {/* Student Switcher / App Brand */}
          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className="min-h-[44px] -ml-1.5 px-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 min-w-0 transition-colors"
            title="Đổi học sinh hoặc kết nối Google Cloud"
          >
            <div
              className={`w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0 ${
                authUser ? "bg-emerald-600" : "bg-slate-700 dark:bg-slate-600"
              }`}
            >
              <UserRound className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {student ? student.name : "Ôn HSG 9"}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-none truncate">
                {student?.cls ? `Lớp ${student.cls} · ` : ""}
                {authUser
                  ? syncStatus.state === "error"
                    ? "Lỗi đồng bộ"
                    : syncStatus.state === "syncing"
                    ? "Đang đồng bộ..."
                    : "Cloud"
                  : "Chưa nối Cloud"}
              </div>
            </div>
          </button>

          {/* Desktop Top Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Phần học">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModule(item.id)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    active
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact HUD + Theme Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            {student && (
              <button
                type="button"
                onClick={() => handleSelectModule("rp")}
                className="min-h-[44px] px-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 font-mono text-xs font-bold tabular-nums"
                title="Xem báo cáo hôm nay"
              >
                <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                  <Flame className="w-3.5 h-3.5" />
                  {streak}
                </span>
                <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                  <Star className="w-3.5 h-3.5" />
                  {todayXp}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const next: AccentCode = accent === "en-US" ? "en-GB" : "en-US";
                setAccent(next);
                saveAccent(next);
              }}
              aria-label={`Giọng đọc: ${accent === "en-US" ? "Anh-Mỹ (US)" : "Anh-Anh (UK)"}`}
              title="Đổi giọng đọc Anh-Mỹ / Anh-Anh"
              className="min-h-[44px] px-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              {accent === "en-US" ? "US" : "UK"}
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Chế độ sáng" : "Chế độ tối"}
              className="min-h-[44px] min-w-[44px] -mr-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 pt-4 pb-20 md:pb-10">
        {activeModule === "gv" ? (
          <TeacherDashboard
            authUser={authUser}
            userRole={userRole}
            authBusy={authBusy}
            authError={authError}
            activeStudent={student}
            onGoogleSignIn={() => void handleGoogleSignIn()}
          />
        ) : student ? (
          <>
            {activeModule === "id" && (
              <IdiomsModule studentName={student.name} accent={accent} onLog={handleLogAttempt} />
            )}
            {activeModule === "wf" && (
              <WordFormModule student={student} accent={accent} onLog={handleLogAttempt} />
            )}
            {activeModule === "wr" && (
              <WritingModule student={student} accent={accent} onLog={handleLogAttempt} />
            )}
            {activeModule === "rp" && (
              <ReportView
                student={student}
                logMap={logMap}
                authUser={authUser}
                userRole={userRole}
                syncStatus={syncStatus}
                onSyncNow={() => void syncStudentNow(authUser, student, true)}
                onSwitchStudent={() => setLoginOpen(true)}
                onOpenTeacherView={() => handleSelectModule("gv")}
              />
            )}
          </>
        ) : (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            Nhập tên học sinh hoặc đăng nhập Google để bắt đầu ôn luyện.
          </div>
        )}
      </main>

      {/* XP Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 bottom-16 md:bottom-6 z-40 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-lg pointer-events-none ${
            toast.ok ? "bg-emerald-600" : "bg-amber-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Fixed Mobile Bottom Navigation Bar (52px) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
        aria-label="Điều hướng chính"
      >
        <div className="grid grid-cols-5 h-[52px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? "text-emerald-600 dark:text-emerald-400 font-bold"
                    : "text-slate-500 dark:text-slate-400 font-medium"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10.5px] leading-none tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Student Profile & Cloud Sync Modal */}
      {loginOpen && (
        <LoginModal
          open={loginOpen}
          initialProfile={student}
          authUser={authUser}
          authBusy={authBusy}
          authError={authError}
          syncStatus={syncStatus}
          allowClose={Boolean(student)}
          onGoogleSignIn={() => void handleGoogleSignIn()}
          onGoogleSignOut={() => void handleGoogleSignOut()}
          onSyncNow={() => void syncStudentNow(authUser, student, true)}
          onSave={handleSaveStudent}
          onClose={() => setLoginOpen(false)}
        />
      )}
    </div>
  );
}

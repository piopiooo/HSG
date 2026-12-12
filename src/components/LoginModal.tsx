import { useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { Cloud, GraduationCap, LogOut, RefreshCw, X } from "lucide-react";
import type { CloudSyncStatus } from "../services/cloudSync";
import type { StudentProfile } from "../types";
import { sanitizeRoomCode } from "../utils/storage";

interface LoginModalProps {
  open: boolean;
  initialProfile: StudentProfile | null;
  authUser: User | null;
  authBusy: boolean;
  authError: string;
  syncStatus: CloudSyncStatus;
  allowClose?: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onSyncNow: () => void;
  onSave: (profile: StudentProfile) => void;
  onClose?: () => void;
}

export function LoginModal({
  open,
  initialProfile,
  authUser,
  authBusy,
  authError,
  syncStatus,
  allowClose = false,
  onGoogleSignIn,
  onGoogleSignOut,
  onSyncNow,
  onSave,
  onClose,
}: LoginModalProps) {
  const [name, setName] = useState(
    initialProfile?.name || authUser?.displayName || ""
  );
  const [cls, setCls] = useState(initialProfile?.cls || "");
  const [roomCode, setRoomCode] = useState(
    sanitizeRoomCode(initialProfile?.roomCode)
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (authUser?.displayName && !name.trim()) {
      setName(authUser.displayName);
    }
  }, [authUser, name]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Vui lòng nhập họ và tên.");
      return;
    }
    onSave({
      name: trimmedName,
      cls: cls.trim(),
      roomCode: sanitizeRoomCode(roomCode),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-4 pb-safe max-h-[92vh] overflow-y-auto"
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 id="login-modal-title" className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                Hồ sơ &amp; Đồng bộ Cloud
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Lưu kết quả trên máy và gửi về bảng theo dõi giáo viên
              </p>
            </div>
          </div>

          {allowClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Google Cloud Sync Box */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
          {authUser ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <Cloud className="w-4 h-4 shrink-0" />
                    <span>Đã kết nối Google Cloud</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {authUser.email}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {initialProfile && (
                    <button
                      type="button"
                      disabled={syncStatus.state === "syncing"}
                      onClick={onSyncNow}
                      className="min-h-[40px] px-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          syncStatus.state === "syncing" ? "animate-spin" : ""
                        }`}
                      />
                      Đồng bộ
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onGoogleSignOut}
                    className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Đăng xuất
                  </button>
                </div>
              </div>
              {syncStatus.state === "synced" && syncStatus.lastSyncedAt && (
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  Đã đồng bộ lên hệ thống lúc {syncStatus.lastSyncedAt}
                </p>
              )}
              {syncStatus.state === "error" && syncStatus.error && (
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 break-words">
                  Lỗi đồng bộ: {syncStatus.error}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Đăng nhập Google để tự động lưu điểm lên hệ thống (học sinh nộp bài, giáo viên xem theo Ngày / Tuần / Tháng).
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2 transition-colors"
              >
                <Cloud className="w-4 h-4 text-emerald-600" />
                {authBusy ? "Đang kết nối..." : "Đăng nhập bằng Google"}
              </button>
            </div>
          )}
          {authError && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {authError}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="student-name-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Họ và tên học sinh
            </label>
            <input
              id="student-name-input"
              type="text"
              autoFocus
              autoComplete="name"
              placeholder="Ví dụ: Nguyễn Minh Anh"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base font-medium text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="student-class-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Lớp
              </label>
              <input
                id="student-class-input"
                type="text"
                placeholder="Ví dụ: 9/1"
                value={cls}
                onChange={(e) => setCls(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base font-medium text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="student-room-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Mã nhóm / Phòng GV
              </label>
              <input
                id="student-room-input"
                type="text"
                placeholder="AL3-HSG"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-base font-semibold uppercase text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-sm"
        >
          Lưu hồ sơ &amp; Vào học
        </button>
      </form>
    </div>
  );
}

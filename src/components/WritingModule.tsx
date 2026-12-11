import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import { STRUCTURE_GROUPS, WRITING_EXERCISES, type WritingExercise } from "../data/writing";
import type { StudentProfile, WritingStudent } from "../types";
import { LS_KEYS, normalizeWriting, readJson, writeJson } from "../utils/storage";
import type { AccentCode } from "../utils/speech";
import { ModuleShell, type KpiStat, type SegmentedTab } from "./ModuleShell";
import { SpeakButton } from "./SpeakControls";

type WrTab = "practice" | "mistakes" | "study" | "dashboard";
type PracticeFilter = "all" | "todo" | "correct";

interface WritingModuleProps {
  student: StudentProfile;
  accent: AccentCode;
  onLog: (module: "wr", ok: boolean) => void;
}

const PAGE_SIZE = 15;

export function WritingModule({ student, accent, onLog }: WritingModuleProps) {
  const [activeTab, setActiveTab] = useState<WrTab>("practice");
  const [filterMode, setFilterMode] = useState<PracticeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [structureSearch, setStructureSearch] = useState("");
  const [page, setPage] = useState(0);
  const [orderedExercises, setOrderedExercises] = useState<WritingExercise[]>(() => [
    ...WRITING_EXERCISES,
  ]);

  const [studentsList, setStudentsList] = useState<WritingStudent[]>(() =>
    readJson<WritingStudent[]>(LS_KEYS.WR_STUDENTS, [])
  );

  // Local input drafts & revealed answer state (non-persisted until checked)
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [inlineNotices, setInlineNotices] = useState<Record<number, string>>({});
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [pendingListenIds, setPendingListenIds] = useState<Record<number, boolean>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Ensure student record exists and stays synced with active student profile
  const activeStudent = useMemo(() => {
    const found = studentsList.find(
      (s) => s.name.toLowerCase() === student.name.toLowerCase()
    );
    if (found) return found;
    return {
      id: "s_active",
      name: student.name,
      createdAt: new Date().toISOString(),
      progress: { attempted: {}, totalCorrect: 0, totalAttempted: 0 },
    };
  }, [studentsList, student.name]);

  // Seed drafts from saved progress when student changes
  useEffect(() => {
    const nextDrafts: Record<number, string> = {};
    Object.entries(activeStudent.progress.attempted).forEach(([idStr, att]) => {
      nextDrafts[Number(idStr)] = att.answer || "";
    });
    setDrafts(nextDrafts);
    setRevealedIds({});
    setPendingListenIds({});
    setInlineNotices({});
  }, [activeStudent.id, student.name]);

  const saveStudentProgress = (updatedStudent: WritingStudent) => {
    const existingIdx = studentsList.findIndex(
      (s) => s.name.toLowerCase() === student.name.toLowerCase()
    );
    const nextList =
      existingIdx >= 0
        ? studentsList.map((s, idx) => (idx === existingIdx ? updatedStudent : s))
        : [...studentsList, updatedStudent];

    setStudentsList(nextList);
    writeJson(LS_KEYS.WR_STUDENTS, nextList);
    try {
      localStorage.setItem(LS_KEYS.WR_CURRENT, updatedStudent.id);
    } catch {
      // ignore
    }
  };

  const attemptedMap = activeStudent.progress.attempted;
  const totalExercises = WRITING_EXERCISES.length;
  const totalAttempted = activeStudent.progress.totalAttempted;
  const totalCorrect = activeStudent.progress.totalCorrect;
  const accuracy = totalAttempted
    ? Math.round((totalCorrect / totalAttempted) * 100)
    : 0;
  const remaining = Math.max(0, totalExercises - totalAttempted);

  const wrongIdsCount = useMemo(
    () =>
      Object.values(attemptedMap).filter((a) => !a.correct).length,
    [attemptedMap]
  );

  const practicedKeywordsCount = useMemo(() => {
    const keys = new Set<string>();
    Object.keys(attemptedMap).forEach((idStr) => {
      const ex = WRITING_EXERCISES.find((e) => e.id === Number(idStr));
      if (ex) keys.add(ex.keyword);
    });
    return keys.size;
  }, [attemptedMap]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedExercises.filter((ex) => {
      const att = attemptedMap[ex.id];
      if (activeTab === "mistakes") {
        if (!att || att.correct) return false;
      } else if (filterMode === "todo" && att) {
        return false;
      } else if (filterMode === "correct" && (!att || !att.correct)) {
        return false;
      }
      if (q) {
        return `${ex.id} ${ex.original} ${ex.keyword} ${ex.prefix} ${ex.suffix}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [orderedExercises, attemptedMap, activeTab, filterMode, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleExercises = filteredList.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  );

  const checkExercise = (ex: WritingExercise, overrideValue?: string) => {
    const raw = (overrideValue ?? drafts[ex.id] ?? "").trim();
    if (!raw) {
      setInlineNotices((prev) => ({
        ...prev,
        [ex.id]: "Vui lòng điền vào chỗ trống trước khi kiểm tra.",
      }));
      return;
    }

    const userNorm = normalizeWriting(raw);
    const isCorrect = ex.alternatives.some((ans) => normalizeWriting(ans) === userNorm);
    onLog("wr", isCorrect);

    const nextAttempted = {
      ...attemptedMap,
      [ex.id]: {
        correct: isCorrect,
        answer: raw,
        date: new Date().toISOString(),
      },
    };

    let nextCorrect = 0;
    let nextTotal = 0;
    Object.values(nextAttempted).forEach((a) => {
      nextTotal += 1;
      if (a.correct) nextCorrect += 1;
    });

    setInlineNotices((prev) => {
      const copy = { ...prev };
      delete copy[ex.id];
      return copy;
    });
    setRevealedIds((prev) => {
      const copy = { ...prev };
      delete copy[ex.id];
      return copy;
    });

    setPendingListenIds((prev) => ({ ...prev, [ex.id]: true }));

    saveStudentProgress({
      ...activeStudent,
      progress: {
        attempted: nextAttempted,
        totalCorrect: nextCorrect,
        totalAttempted: nextTotal,
      },
    });
  };

  const checkVisiblePage = () => {
    let nextAttempted = { ...attemptedMap };
    let changed = false;

    visibleExercises.forEach((ex) => {
      const raw = (drafts[ex.id] ?? "").trim();
      if (!raw) return;
      const userNorm = normalizeWriting(raw);
      const isCorrect = ex.alternatives.some(
        (ans) => normalizeWriting(ans) === userNorm
      );
      onLog("wr", isCorrect);
      nextAttempted[ex.id] = {
        correct: isCorrect,
        answer: raw,
        date: new Date().toISOString(),
      };
      changed = true;
    });

    if (!changed) return;

    let nextCorrect = 0;
    let nextTotal = 0;
    Object.values(nextAttempted).forEach((a) => {
      nextTotal += 1;
      if (a.correct) nextCorrect += 1;
    });

    setPendingListenIds((prev) => {
      const next = { ...prev };
      visibleExercises.forEach((ex) => {
        if ((drafts[ex.id] ?? "").trim()) next[ex.id] = true;
      });
      return next;
    });

    saveStudentProgress({
      ...activeStudent,
      progress: {
        attempted: nextAttempted,
        totalCorrect: nextCorrect,
        totalAttempted: nextTotal,
      },
    });
  };

  const showVisibleAnswers = () => {
    const nextDrafts = { ...drafts };
    const nextRevealed = { ...revealedIds };
    const nextPending = { ...pendingListenIds };
    visibleExercises.forEach((ex) => {
      nextDrafts[ex.id] = ex.answer;
      nextRevealed[ex.id] = true;
      nextPending[ex.id] = true;
    });
    setDrafts(nextDrafts);
    setRevealedIds(nextRevealed);
    setPendingListenIds(nextPending);
  };

  const resetVisibleDrafts = () => {
    const nextDrafts = { ...drafts };
    const nextRevealed = { ...revealedIds };
    const nextPending = { ...pendingListenIds };
    visibleExercises.forEach((ex) => {
      const saved = attemptedMap[ex.id];
      nextDrafts[ex.id] = saved?.answer || "";
      delete nextRevealed[ex.id];
      delete nextPending[ex.id];
    });
    setDrafts(nextDrafts);
    setRevealedIds(nextRevealed);
    setPendingListenIds(nextPending);
  };

  const shuffleExercises = () => {
    const copy = [...orderedExercises];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setOrderedExercises(copy);
    setPage(0);
  };

  const handleConfirmResetAll = () => {
    saveStudentProgress({
      ...activeStudent,
      progress: {
        attempted: {},
        totalCorrect: 0,
        totalAttempted: 0,
      },
    });
    setDrafts({});
    setRevealedIds({});
    setPendingListenIds({});
    setInlineNotices({});
    setConfirmResetOpen(false);
  };

  const markSentenceListened = (id: number) => {
    setPendingListenIds((prev) => {
      if (!prev[id]) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const pendingListenCount = visibleExercises.filter((ex) =>
    Boolean(pendingListenIds[ex.id])
  ).length;

  const filteredStructureGroups = useMemo(() => {
    const q = structureSearch.trim().toLowerCase();
    if (!q) return STRUCTURE_GROUPS;
    return STRUCTURE_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          it.key.toLowerCase().includes(q) ||
          it.form.toLowerCase().includes(q) ||
          g.title.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [structureSearch]);

  const tabs: SegmentedTab<WrTab>[] = [
    { id: "practice", label: "Luyện viết" },
    { id: "mistakes", label: "Câu sai", badge: wrongIdsCount },
    { id: "study", label: "Cấu trúc" },
    { id: "dashboard", label: "Tiến độ" },
  ];

  const kpis: KpiStat[] = [
    { label: "Đã làm", value: `${totalAttempted}/180` },
    { label: "Đúng", value: totalCorrect, tone: "emerald" },
    { label: "Chính xác", value: `${accuracy}%`, tone: "amber" },
    { label: "Còn lại", value: remaining },
  ];

  return (
    <ModuleShell
      title="180 Writing Transformations"
      subtitle="Viết lại câu giữ nguyên nghĩa với từ cho sẵn · 11 nhóm cấu trúc"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={(t) => {
        setActiveTab(t);
        setPage(0);
      }}
      kpis={kpis}
    >
      {/* TAB 1 & TAB 2: PRACTICE OR REVIEW MISTAKES */}
      {(activeTab === "practice" || activeTab === "mistakes") && (
        <div className="space-y-3">
          {/* Controls Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Tìm theo câu, từ khóa (ACCOUNT, WISH...)..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base sm:text-sm outline-none focus:border-emerald-600"
                />
              </div>

              {activeTab === "practice" && (
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tất cả" },
                      { id: "todo", label: "Chưa làm" },
                      { id: "correct", label: "Đã đúng" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFilterMode(f.id);
                        setPage(0);
                      }}
                      className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                        filterMode === f.id
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Batch action buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={checkVisiblePage}
                className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <CheckCheck className="w-4 h-4" />
                Chấm trang này
              </button>
              <button
                type="button"
                onClick={showVisibleAnswers}
                className="min-h-[42px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                Hiện đáp án
              </button>
              <button
                type="button"
                onClick={shuffleExercises}
                className="min-h-[42px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Shuffle className="w-4 h-4" />
                Trộn câu
              </button>
              <button
                type="button"
                onClick={resetVisibleDrafts}
                className="min-h-[42px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Đặt lại trang
              </button>
            </div>
          </div>

          {visibleExercises.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {activeTab === "mistakes"
                ? "Chưa có câu nào làm sai. Tuyệt vời!"
                : "Không tìm thấy câu hỏi phù hợp."}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {visibleExercises.map((ex, idx) => {
                const att = attemptedMap[ex.id];
                const isRevealed = Boolean(revealedIds[ex.id]);
                const notice = inlineNotices[ex.id];
                const globalPos = safePage * PAGE_SIZE + idx + 1;

                const statusTone = isRevealed
                  ? "correct"
                  : att
                  ? att.correct
                    ? "correct"
                    : "incorrect"
                  : "idle";

                return (
                  <div
                    key={ex.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold tabular-nums">
                          Câu {globalPos}/{filteredList.length} · #{ex.id}
                        </span>
                        <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                          {ex.keyword}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2.5">
                        <p className="text-sm sm:text-[15px] font-medium text-slate-900 dark:text-white leading-relaxed">
                          {ex.original}
                        </p>
                        <SpeakButton
                          text={ex.original}
                          accent={accent}
                          compact
                          onListenEnd={() => markSentenceListened(ex.id)}
                        />
                      </div>

                      {/* Rewrite prompt + inline mobile input */}
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3 space-y-2">
                        <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          → {ex.prefix}{" "}
                          <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                            [ ... ]
                          </span>{" "}
                          {ex.suffix}
                        </div>

                        <input
                          type="text"
                          value={drafts[ex.id] ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDrafts((prev) => ({ ...prev, [ex.id]: val }));
                            if (inlineNotices[ex.id]) {
                              setInlineNotices((prev) => {
                                const copy = { ...prev };
                                delete copy[ex.id];
                                return copy;
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              checkExercise(ex);
                            }
                          }}
                          placeholder="Gõ cụm từ điền vào chỗ trống..."
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          className={`w-full min-h-[46px] px-3.5 py-2 rounded-xl border-2 font-mono text-base font-semibold outline-none transition-colors ${
                            statusTone === "correct"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                              : statusTone === "incorrect"
                              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 focus:border-emerald-600 text-slate-900 dark:text-white"
                          }`}
                        />
                      </div>

                      {notice && (
                        <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                          {notice}
                        </p>
                      )}

                      {!notice && (att || isRevealed) && (
                        <div
                          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                            statusTone === "correct"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                              : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            {statusTone === "correct" ? (
                              <>
                                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>
                                  {isRevealed ? "Đáp án: " : "Chính xác! "}
                                  <strong className="font-mono">{ex.answer}</strong>
                                </span>
                              </>
                            ) : (
                              <>
                                <X className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>
                                  Chưa đúng. Đáp án:{" "}
                                  <strong className="font-mono">{ex.answer}</strong>
                                </span>
                              </>
                            )}
                          </div>
                          <SpeakButton
                            text={`${ex.prefix} ${ex.answer} ${ex.suffix}`}
                            accent={accent}
                            compact
                            pulse={Boolean(pendingListenIds[ex.id])}
                            onListenEnd={() => markSentenceListened(ex.id)}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => checkExercise(ex)}
                      className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all"
                    >
                      Kiểm tra câu này
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="space-y-2">
              {pendingListenCount > 0 && (
                <p className="text-xs font-medium text-center text-amber-700 dark:text-amber-400">
                  Nghe phát âm {pendingListenCount} câu vừa kiểm tra ở trên để mở khóa trang tiếp theo
                </p>
              )}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Trước
                </button>
                <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  Trang {safePage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1 || pendingListenCount > 0}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1"
                >
                  Sau
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 11 STRUCTURE GROUPS */}
      {activeTab === "study" && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={structureSearch}
                onChange={(e) => setStructureSearch(e.target.value)}
                placeholder="Tìm cấu trúc hoặc từ khóa (ACCOUNT, SPITE, RATHER...)..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base sm:text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
            {filteredStructureGroups.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {group.title}
                  </h2>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {group.items.length} mẫu
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.items.map((item) => (
                    <div
                      key={`${group.title}-${item.key}-${item.form}`}
                      className="px-4 py-2.5 flex items-baseline justify-between gap-3 text-xs sm:text-sm"
                    >
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {item.key}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300 text-right">
                        {item.form}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: WRITING PROGRESS DASHBOARD */}
      {activeTab === "dashboard" && (
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Tiến độ Writing · {student.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Đã luyện {practicedKeywordsCount} nhóm từ khóa khác nhau
                </p>
              </div>
              <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {Math.round((totalAttempted / totalExercises) * 100)}%
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{
                  width: `${Math.round((totalAttempted / totalExercises) * 100)}%`,
                }}
              />
            </div>

            <div className="pt-2">
              {!confirmResetOpen ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="min-h-[44px] px-4 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Đặt lại tiến trình Writing
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-2.5">
                  <p className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                    Xác nhận xoá toàn bộ câu đã làm ở phần Writing của {student.name}?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmResetAll}
                      className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
                    >
                      Xác nhận xoá
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                    >
                      Huỷ
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </ModuleShell>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  POS_LABELS,
  WORD_DB,
  type ContextQuestion,
  type PosCat,
  type WordEntry,
} from "../data/wordFormation";
import type { StudentProfile, WordFormState } from "../types";
import {
  buildDeepQuestionSetForWord,
  cleanWordTokens,
  loadWfState,
  normWfAnswer,
  parseDerivativesFromCell,
  saveWfState,
} from "../utils/storage";
import type { AccentCode } from "../utils/speech";
import { ModuleShell, type KpiStat, type SegmentedTab } from "./ModuleShell";
import { SpeakButton, WordPhoneticInline } from "./SpeakControls";

type WfTab = "context" | "family" | "bank" | "report";
type FamTarget = "full" | PosCat;

interface WordFormModuleProps {
  student: StudentProfile;
  accent: AccentCode;
  onLog: (module: "wf", ok: boolean) => void;
}

const AFFIX_PREFIXES = ["un", "in", "dis", "mis"] as const;
const AFFIX_SUFFIXES = ["tion", "ment", "ity", "able", "ive", "ly"] as const;

const FAM_COLUMNS: { key: PosCat; label: string; shortLabel: string; color: string }[] = [
  { key: "verb", label: "1. Động từ (v.)", shortLabel: "Động từ (v.)", color: "text-rose-600 dark:text-rose-400" },
  { key: "noun", label: "2. Danh từ (n.)", shortLabel: "Danh từ (n.)", color: "text-blue-600 dark:text-blue-400" },
  { key: "person", label: "3. Danh từ chỉ người", shortLabel: "Chỉ người", color: "text-indigo-600 dark:text-indigo-400" },
  { key: "adj", label: "4. Tính từ (adj.)", shortLabel: "Tính từ (adj.)", color: "text-emerald-600 dark:text-emerald-400" },
  { key: "adv", label: "5. Trạng từ (adv.)", shortLabel: "Trạng từ (adv.)", color: "text-purple-600 dark:text-purple-400" },
  { key: "other", label: "6. Dạng khác (tiền tố...)", shortLabel: "Dạng khác", color: "text-amber-600 dark:text-amber-400" },
];

export function WordFormModule({ student, accent, onLog }: WordFormModuleProps) {
  const [wfState, setWfState] = useState<WordFormState>(() => loadWfState(student));
  const [activeTab, setActiveTab] = useState<WfTab>("context");

  // Context drill state
  const [ctxIdx, setCtxIdx] = useState(0);
  const [ctxScore, setCtxScore] = useState(0);
  const [ctxDone, setCtxDone] = useState(0);
  const [ctxWrongSession, setCtxWrongSession] = useState<(ContextQuestion & { userAttempt: string })[]>([]);
  const [ctxInput, setCtxInput] = useState("");
  const [ctxCheckedResult, setCtxCheckedResult] = useState<{
    isRight: boolean;
    userAttempt: string;
  } | null>(null);
  const [showStudyTable, setShowStudyTable] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Modals
  const [jumpModalOpen, setJumpModalOpen] = useState(false);
  const [jumpGroupFilter, setJumpGroupFilter] = useState<string>("all");
  const [jumpSearch, setJumpSearch] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);

  // 6-Col Family Drill state
  const [famGroup, setFamGroup] = useState<string>("all");
  const [famTarget, setFamTarget] = useState<FamTarget>("full");
  const [famWord, setFamWord] = useState<WordEntry>(WORD_DB[0]);
  const [famInputs, setFamInputs] = useState<Record<PosCat, string>>({
    verb: "",
    noun: "",
    person: "",
    adj: "",
    adv: "",
    other: "",
  });
  const [famEval, setFamEval] = useState<
    Record<PosCat, { status: string; tone: "emerald" | "amber" | "rose"; expectedRaw: string }> | null
  >(null);

  // Bank 340 state
  const [bankMode, setBankMode] = useState<"all" | "mistakes">("all");
  const [bankSearch, setBankSearch] = useState("");
  const [bankGroup, setBankGroup] = useState<string>("all");

  // Audio gate state
  const [ctxQuestionListened, setCtxQuestionListened] = useState(false);
  const [ctxWordListened, setCtxWordListened] = useState(false);
  const [ctxListeningNow, setCtxListeningNow] = useState(false);
  const [wordSwitchHint, setWordSwitchHint] = useState(false);
  const [famHasListened, setFamHasListened] = useState(false);
  const [famListeningNow, setFamListeningNow] = useState(false);

  const ctxInputRef = useRef<HTMLInputElement>(null);

  const persistState = (next: WordFormState) => {
    setWfState(next);
    saveWfState(student, next);
  };

  useEffect(() => {
    setWfState(loadWfState(student));
    setCtxIdx(0);
    setCtxScore(0);
    setCtxDone(0);
    setCtxWrongSession([]);
    setCtxInput("");
    setCtxCheckedResult(null);
    setCtxQuestionListened(false);
    setCtxWordListened(false);
    setCtxListeningNow(false);
    setWordSwitchHint(false);
    setFamHasListened(false);
    setFamListeningNow(false);
  }, [student.name, student.cls, student.roomCode]);

  const currentWord = useMemo(
    () => WORD_DB.find((w) => w.id === wfState.currentSeqWordId) || WORD_DB[0],
    [wfState.currentSeqWordId]
  );

  const ctxQuestions = useMemo(
    () => buildDeepQuestionSetForWord(currentWord),
    [currentWord]
  );

  const startWord = (wordId: number) => {
    const clamped = Math.max(1, Math.min(WORD_DB.length, wordId));
    setCtxIdx(0);
    setCtxScore(0);
    setCtxDone(0);
    setCtxWrongSession([]);
    setCtxInput("");
    setCtxCheckedResult(null);
    setCtxQuestionListened(false);
    setCtxWordListened(false);
    setCtxListeningNow(false);
    setWordSwitchHint(false);
    setShowStudyTable(false);
    setShowHint(false);
    persistState({ ...wfState, currentSeqWordId: clamped });
    setTimeout(() => ctxInputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (activeTab === "context" && !ctxCheckedResult && ctxIdx < ctxQuestions.length) {
      setTimeout(() => ctxInputRef.current?.focus(), 40);
    }
  }, [activeTab, ctxIdx, ctxCheckedResult, ctxQuestions.length]);

  const pickNextFamWord = (groupVal: string, targetVal: FamTarget) => {
    let pool = WORD_DB;
    if (groupVal === "unmastered") {
      const unmastered = WORD_DB.filter((w) => !wfState.masteredIds.includes(w.id));
      if (unmastered.length > 0) pool = unmastered;
    } else if (groupVal !== "all") {
      pool = WORD_DB.filter((w) => w.group === Number(groupVal));
    }
    if (targetVal !== "full") {
      const rich = pool.filter((w) => w[targetVal] && w[targetVal] !== "–");
      if (rich.length > 0) pool = rich;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)] || WORD_DB[0];
    setFamWord(chosen);
    setFamInputs({ verb: "", noun: "", person: "", adj: "", adv: "", other: "" });
    setFamEval(null);
    setFamHasListened(false);
    setFamListeningNow(false);
  };

  // Global Accuracy KPI
  const { totalAnswered, accuracyPct } = useMemo(() => {
    let tot = 0;
    let right = 0;
    Object.values(wfState.posStats).forEach((s) => {
      tot += s.total || 0;
      right += s.right || 0;
    });
    return {
      totalAnswered: tot,
      accuracyPct: tot > 0 ? Math.round((right / tot) * 100) : 0,
    };
  }, [wfState.posStats]);

  const currentQuestion = ctxQuestions[ctxIdx];
  const sessionCompleted = ctxIdx >= ctxQuestions.length;

  const evaluateContextAnswer = () => {
    if (!currentQuestion || ctxCheckedResult) return;
    const rawTrimmed = ctxInput.trim();
    if (!rawTrimmed) {
      ctxInputRef.current?.focus();
      return;
    }

    const isRight = normWfAnswer(rawTrimmed) === normWfAnswer(currentQuestion.answer);
    onLog("wf", isRight);

    const nextPosStats = { ...wfState.posStats };
    const curPos = nextPosStats[currentQuestion.posCat] || { right: 0, total: 0 };
    nextPosStats[currentQuestion.posCat] = {
      right: curPos.right + (isRight ? 1 : 0),
      total: curPos.total + 1,
    };

    const nextWordAcc = { ...wfState.wordAccuracy };
    const curWordAcc = nextWordAcc[currentQuestion.wordId] || { right: 0, total: 0 };
    nextWordAcc[currentQuestion.wordId] = {
      right: curWordAcc.right + (isRight ? 1 : 0),
      total: curWordAcc.total + 1,
    };

    let nextWrongQ = wfState.wrongQuestionIds;
    let nextWrongW = wfState.wrongWordIds;

    if (isRight) {
      nextWrongQ = nextWrongQ.filter((id) => id !== currentQuestion.id);
    } else {
      setCtxWrongSession((prev) => [...prev, { ...currentQuestion, userAttempt: rawTrimmed }]);
      if (!nextWrongQ.includes(currentQuestion.id)) {
        nextWrongQ = [...nextWrongQ, currentQuestion.id];
      }
      if (!nextWrongW.includes(currentQuestion.wordId)) {
        nextWrongW = [...nextWrongW, currentQuestion.wordId];
      }
    }

    setCtxScore((prev) => prev + (isRight ? 1 : 0));
    setCtxDone((prev) => prev + 1);
    setCtxCheckedResult({ isRight, userAttempt: rawTrimmed });

    persistState({
      ...wfState,
      posStats: nextPosStats,
      wordAccuracy: nextWordAcc,
      wrongQuestionIds: nextWrongQ,
      wrongWordIds: nextWrongW,
    });
  };

  const advanceContextQuestion = () => {
    if (!ctxQuestionListened) return;
    const nextIdx = ctxIdx + 1;
    setCtxIdx(nextIdx);
    setCtxInput("");
    setCtxCheckedResult(null);
    setCtxQuestionListened(false);
    setCtxListeningNow(false);
    setShowHint(false);

    if (nextIdx >= ctxQuestions.length) {
      const total = ctxQuestions.length;
      const pct = total > 0 ? Math.round((ctxScore / total) * 100) : 0;
      const nowStr = new Date().toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      });

      let nextMastered = wfState.masteredIds;
      let nextWrongWords = wfState.wrongWordIds;
      if (ctxWrongSession.length === 0) {
        if (!nextMastered.includes(currentWord.id)) {
          nextMastered = [...nextMastered, currentWord.id];
        }
        nextWrongWords = nextWrongWords.filter((id) => id !== currentWord.id);
      }

      const nextHistory = [
        {
          date: nowStr,
          topic: `Từ #${currentWord.id} ${currentWord.root.toUpperCase()}`,
          score: `${ctxScore}/${total}`,
          acc: `${pct}%`,
        },
        ...wfState.history,
      ].slice(0, 50);

      persistState({
        ...wfState,
        masteredIds: nextMastered,
        wrongWordIds: nextWrongWords,
        history: nextHistory,
      });
    }
  };

  const applyPrefix = (pref: string) => {
    if (ctxCheckedResult) return;
    const cur = ctxInput.trim();
    if (!cur) {
      setCtxInput(pref + currentWord.root.toLowerCase());
    } else if (!cur.toLowerCase().startsWith(pref)) {
      setCtxInput(pref + cur);
    }
    ctxInputRef.current?.focus();
  };

  const applySuffix = (suff: string) => {
    if (ctxCheckedResult) return;
    let base = ctxInput.trim() || currentWord.root.toLowerCase();
    if (base.endsWith("e") && /^[aeiouy]/.test(suff)) {
      base = base.slice(0, -1);
    } else if (base.endsWith("y") && !/[aeiou]y$/.test(base) && suff !== "ing") {
      base = base.slice(0, -1) + "i";
    }
    setCtxInput(base + suff);
    ctxInputRef.current?.focus();
  };

  const reviewNextWrongWord = () => {
    const ids = wfState.wrongWordIds.filter((id) => id !== wfState.currentSeqWordId);
    const next = ids.find((id) => id > wfState.currentSeqWordId) ?? ids[0];
    if (next) startWord(next);
  };

  const toggleMastered = (id: number) => {
    const isMastered = wfState.masteredIds.includes(id);
    const nextMastered = isMastered
      ? wfState.masteredIds.filter((x) => x !== id)
      : [...wfState.masteredIds, id];
    const nextWrong = isMastered
      ? wfState.wrongWordIds
      : wfState.wrongWordIds.filter((x) => x !== id);
    persistState({
      ...wfState,
      masteredIds: nextMastered,
      wrongWordIds: nextWrong,
    });
  };

  const checkFamilyAnswers = () => {
    const keys: PosCat[] =
      famTarget === "full"
        ? ["verb", "noun", "person", "adj", "adv", "other"]
        : [famTarget];

    let allPerfect = true;
    const evalMap = {} as Record<
      PosCat,
      { status: string; tone: "emerald" | "amber" | "rose"; expectedRaw: string }
    >;

    keys.forEach((k) => {
      const expected = cleanWordTokens(famWord[k]);
      const userList = (famInputs[k] || "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s && s !== "-" && s !== "–");

      if (expected.length === 0) {
        if (userList.length === 0) {
          evalMap[k] = {
            status: "Đúng (Không có)",
            tone: "emerald",
            expectedRaw: famWord[k],
          };
        } else {
          evalMap[k] = {
            status: "Không có dạng này",
            tone: "amber",
            expectedRaw: famWord[k],
          };
          allPerfect = false;
        }
      } else {
        const hits = userList.filter((u) => expected.includes(u)).length;
        if (hits > 0 && hits === expected.length) {
          evalMap[k] = {
            status: `Đủ ${hits}/${expected.length}`,
            tone: "emerald",
            expectedRaw: famWord[k],
          };
        } else if (hits > 0) {
          evalMap[k] = {
            status: `Đúng ${hits}/${expected.length}`,
            tone: "amber",
            expectedRaw: famWord[k],
          };
          allPerfect = false;
        } else {
          evalMap[k] = {
            status: `0/${expected.length}`,
            tone: "rose",
            expectedRaw: famWord[k],
          };
          allPerfect = false;
        }
      }
    });

    setFamEval(evalMap);
    if (allPerfect && !wfState.masteredIds.includes(famWord.id)) {
      persistState({
        ...wfState,
        masteredIds: [...wfState.masteredIds, famWord.id],
      });
    }
  };

  const copySummaryText = async () => {
    const posLines = (["verb", "noun", "person", "adj", "adv", "other"] as PosCat[])
      .map((k) => {
        const st = wfState.posStats[k] || { right: 0, total: 0 };
        const pct = st.total > 0 ? Math.round((st.right / st.total) * 100) : 0;
        return `  - ${POS_LABELS[k]}: ${st.right}/${st.total} (${pct}%)`;
      })
      .join("\n");

    const text =
      `BÁO CÁO TIẾN ĐỘ WORD FORMATION HSG (340 TỪ)\n` +
      `• Học sinh: ${student.name}${student.cls ? ` · Lớp ${student.cls}` : ""}\n` +
      `• Đã thuộc: ${wfState.masteredIds.length}/340 từ gốc\n` +
      `• Chính xác chung: ${accuracyPct}% (${totalAnswered} câu)\n` +
      `• Chi tiết theo từ loại:\n${posLines}`;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard fallback failure
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const jumpFilteredWords = useMemo(() => {
    const q = jumpSearch.trim().toLowerCase();
    return WORD_DB.filter((w) => {
      if (jumpGroupFilter !== "all" && w.group !== Number(jumpGroupFilter)) return false;
      if (!q) return true;
      return `${w.id} ${w.root} ${w.vi}`.toLowerCase().includes(q);
    });
  }, [jumpSearch, jumpGroupFilter]);

  const bankFilteredWords = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    return WORD_DB.filter((w) => {
      if (bankMode === "mistakes" && !wfState.wrongWordIds.includes(w.id)) return false;
      if (bankGroup !== "all" && w.group !== Number(bankGroup)) return false;
      if (q) {
        const hay = `${w.id} ${w.root} ${w.vi} ${w.verb} ${w.noun} ${w.person} ${w.adj} ${w.adv} ${w.other}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [bankMode, bankGroup, bankSearch, wfState.wrongWordIds]);

  const tabs: SegmentedTab<WfTab>[] = [
    { id: "context", label: "Luyện đề" },
    { id: "family", label: "6 Cột từ" },
    { id: "bank", label: "Sổ 340", badge: wfState.wrongWordIds.length },
    { id: "report", label: "Tiến độ" },
  ];

  const kpis: KpiStat[] = [
    { label: "Từ đang ôn", value: `#${currentWord.id}/340` },
    { label: "Đã thuộc", value: wfState.masteredIds.length, tone: "emerald" },
    { label: "Chính xác", value: `${accuracyPct}%`, tone: "amber" },
    {
      label: "Từ sai",
      value: wfState.wrongWordIds.length,
      tone: wfState.wrongWordIds.length > 0 ? "rose" : "default",
    },
  ];

  return (
    <ModuleShell
      title="340 Word Formation"
      subtitle="Họ từ vựng nâng cao HSG 9 · Luyện sâu từng từ gốc"
      rightAction={
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
        >
          <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Mẹo từ loại
        </button>
      }
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      kpis={kpis}
    >
      {/* TAB 1: SEQUENTIAL DEEP DRILL */}
      {activeTab === "context" && (
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Sequential Word Switcher Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                startWord(
                  wfState.currentSeqWordId <= 1
                    ? WORD_DB.length
                    : wfState.currentSeqWordId - 1
                )
              }
              aria-label="Từ trước"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setJumpModalOpen(true)}
              className="flex-1 min-w-0 min-h-[44px] px-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-center"
            >
              <div className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Từ #{currentWord.id} / {WORD_DB.length} · Nhóm {currentWord.group}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                Chạm để chọn nhanh từ hoặc nhóm ▾
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!ctxWordListened) {
                  setWordSwitchHint(true);
                  return;
                }
                startWord(
                  wfState.currentSeqWordId >= WORD_DB.length
                    ? 1
                    : wfState.currentSeqWordId + 1
                );
              }}
              aria-label="Từ tiếp theo"
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                ctxWordListened
                  ? "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                  : "bg-slate-100/70 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500"
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {wordSwitchHint && !ctxWordListened && (
            <p className="text-xs font-medium text-center text-amber-700 dark:text-amber-400">
              Hãy bấm Nghe phát âm từ gốc hoặc đáp án trước khi chuyển từ tiếp theo
            </p>
          )}

          {wfState.wrongWordIds.length > 0 && (
            <button
              type="button"
              onClick={reviewNextWrongWord}
              className="w-full min-h-[44px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Ôn lại từ từng làm sai ({wfState.wrongWordIds.length} từ)
            </button>
          )}

          {/* Current Root Word Card + Collapsible 6-Column Family */}
          <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-200 tracking-wide">
                    {currentWord.root.toUpperCase()}
                  </span>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    {currentWord.pos}
                  </span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {currentWord.vi}
                  </span>
                </div>
                <div className="mt-1">
                  <WordPhoneticInline
                    word={currentWord.root}
                    accent={accent}
                    pulseButton={!ctxWordListened && wordSwitchHint}
                    onListenStart={() => setCtxListeningNow(true)}
                    onListenEnd={() => {
                      setCtxListeningNow(false);
                      setCtxWordListened(true);
                      setWordSwitchHint(false);
                    }}
                  />
                </div>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5 tabular-nums">
                  {sessionCompleted
                    ? `Hoàn thành ${ctxQuestions.length}/${ctxQuestions.length} câu · Đúng ${ctxScore}`
                    : `Câu ${ctxIdx + 1} / ${ctxQuestions.length} · Đúng ${ctxScore}/${ctxDone}`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowStudyTable((v) => !v)}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                {showStudyTable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showStudyTable ? "Ẩn họ từ" : "Xem họ từ"}
              </button>
            </div>

            {showStudyTable && (
              <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/60 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {FAM_COLUMNS.map((col) => {
                  const tokens = parseDerivativesFromCell(currentWord[col.key]);
                  return (
                    <div
                      key={col.key}
                      className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-emerald-100 dark:border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className={`font-bold ${col.color}`}>{col.shortLabel}: </span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {currentWord[col.key]}
                        </span>
                      </div>
                      {tokens.length > 0 && (
                        <SpeakButton
                          text={tokens[0].token}
                          accent={accent}
                          compact
                          onListenStart={() => setCtxListeningNow(true)}
                          onListenEnd={() => {
                            setCtxListeningNow(false);
                            setCtxWordListened(true);
                            setWordSwitchHint(false);
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Step progress segments */}
            <div className="flex items-center gap-1.5">
              {ctxQuestions.map((q, idx) => {
                let barColor = "bg-emerald-200/80 dark:bg-slate-700";
                if (idx < ctxIdx) {
                  const wasWrong = ctxWrongSession.some((w) => w.id === q.id);
                  barColor = wasWrong ? "bg-rose-500" : "bg-emerald-600";
                } else if (idx === ctxIdx && !sessionCompleted) {
                  barColor = "bg-amber-500";
                }
                return (
                  <div
                    key={q.id}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${barColor}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Active Question Card OR Word Completion Summary */}
          {!sessionCompleted && currentQuestion ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {currentQuestion.trap}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Gợi ý
                </button>
              </div>

              {showHint && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong>Cần từ loại:</strong> {POS_LABELS[currentQuestion.posCat]} —{" "}
                  {currentQuestion.hint}
                </div>
              )}

              <p className="text-base leading-relaxed font-medium text-slate-800 dark:text-slate-100">
                {currentQuestion.sentence.split("__________").map((part, idx, arr) => (
                  <span key={idx}>
                    {part}
                    {idx < arr.length - 1 && (
                      <span
                        className={`inline-block min-w-[88px] border-b-2 font-mono font-bold text-center mx-1 px-1.5 ${
                          ctxCheckedResult
                            ? ctxCheckedResult.isRight
                              ? "border-emerald-600 text-emerald-700 dark:text-emerald-300"
                              : "border-rose-600 text-rose-700 dark:text-rose-300"
                            : "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {ctxCheckedResult ? currentQuestion.answer : "......"}
                      </span>
                    )}
                  </span>
                ))}
              </p>

              <div className="space-y-2.5">
                <input
                  ref={ctxInputRef}
                  type="text"
                  disabled={Boolean(ctxCheckedResult)}
                  value={ctxInput}
                  onChange={(e) => setCtxInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (ctxCheckedResult) {
                        if (ctxQuestionListened) advanceContextQuestion();
                      } else {
                        evaluateContextAnswer();
                      }
                    }
                  }}
                  placeholder="Gõ dạng đúng của từ..."
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border-2 font-mono text-base font-semibold outline-none transition-colors ${
                    ctxCheckedResult
                      ? ctxCheckedResult.isRight
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                        : "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 focus:border-emerald-600 text-slate-900 dark:text-white"
                  }`}
                />

                {/* Single-Row Scrollable Affix Helper */}
                {!ctxCheckedResult && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                    <span className="text-[11px] font-semibold text-slate-400 shrink-0 mr-0.5">
                      Ghép nhanh:
                    </span>
                    {AFFIX_PREFIXES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => applyPrefix(p)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
                      >
                        {p}-
                      </button>
                    ))}
                    {AFFIX_SUFFIXES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => applySuffix(s)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
                      >
                        -{s}
                      </button>
                    ))}
                  </div>
                )}

                {ctxCheckedResult && (
                  <div
                    className={`p-3.5 rounded-xl border space-y-1.5 ${
                      ctxCheckedResult.isRight
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      {ctxCheckedResult.isRight ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4 shrink-0" />
                          <span>
                            Chưa đúng (Bạn gõ: &ldquo;{ctxCheckedResult.userAttempt}&rdquo;)
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        Đáp án: <span className="font-mono font-bold">{currentQuestion.answer}</span>{" "}
                        <span className="font-normal opacity-80">({currentQuestion.vi})</span>
                      </div>
                      <WordPhoneticInline
                        word={currentQuestion.answer}
                        accent={accent}
                        buttonLabel={ctxQuestionListened ? "Nghe lại" : "Nghe"}
                        pulseButton={!ctxQuestionListened}
                        onListenStart={() => setCtxListeningNow(true)}
                        onListenEnd={() => {
                          setCtxListeningNow(false);
                          setCtxQuestionListened(true);
                          setCtxWordListened(true);
                          setWordSwitchHint(false);
                        }}
                      />
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">{currentQuestion.exp}</p>
                  </div>
                )}

                <button
                  type="button"
                  disabled={Boolean(ctxCheckedResult) && !ctxQuestionListened}
                  onClick={
                    ctxCheckedResult ? advanceContextQuestion : evaluateContextAnswer
                  }
                  className={`w-full min-h-[48px] rounded-xl font-bold text-sm transition-all shadow-sm disabled:opacity-45 disabled:cursor-not-allowed ${
                    ctxCheckedResult
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  {ctxCheckedResult
                    ? ctxListeningNow
                      ? "Đang phát âm thanh..."
                      : ctxQuestionListened
                      ? "Câu tiếp theo →"
                      : "Nghe phát âm đáp án để chuyển tiếp →"
                    : "Kiểm tra đáp án"}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Hoàn thành #{currentWord.id} {currentWord.root.toUpperCase()} ({currentWord.vi})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {student.name}
                  {student.cls ? ` · Lớp ${student.cls}` : ""}
                </p>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-3 text-center">
                <div>
                  <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {ctxScore}/{ctxQuestions.length}
                  </div>
                  <div className="text-[11px] text-slate-500">Số câu đúng</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {ctxQuestions.length > 0
                      ? Math.round((ctxScore / ctxQuestions.length) * 100)
                      : 0}
                    %
                  </div>
                  <div className="text-[11px] text-slate-500">Chính xác</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {wfState.masteredIds.length}/340
                  </div>
                  <div className="text-[11px] text-slate-500">Từ đã thuộc</div>
                </div>
              </div>

              {ctxWrongSession.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    Câu làm sai ở từ này:
                  </p>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                    {ctxWrongSession.map((item) => (
                      <div
                        key={item.id}
                        className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span>
                          Đáp án:{" "}
                          <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                            {item.answer}
                          </strong>
                        </span>
                        <span className="font-mono text-rose-500 line-through">
                          {item.userAttempt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {!ctxWordListened && (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-medium text-amber-800 dark:text-amber-200">
                    <span>Nghe lại phát âm từ gốc trước khi chuyển sang từ mới</span>
                    <SpeakButton
                      text={currentWord.root}
                      accent={accent}
                      compact
                      label="Nghe"
                      pulse
                      onListenStart={() => setCtxListeningNow(true)}
                      onListenEnd={() => {
                        setCtxListeningNow(false);
                        setCtxWordListened(true);
                        setWordSwitchHint(false);
                      }}
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={!ctxWordListened}
                  onClick={() =>
                    startWord(
                      wfState.currentSeqWordId >= WORD_DB.length
                        ? 1
                        : wfState.currentSeqWordId + 1
                    )
                  }
                  className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm"
                >
                  {ctxWordListened
                    ? "Học & Luyện từ tiếp theo →"
                    : "Nghe phát âm để chuyển từ tiếp theo →"}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => startWord(currentWord.id)}
                    className="min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs"
                  >
                    Luyện lại từ này
                  </button>
                  <button
                    type="button"
                    onClick={copySummaryText}
                    className="min-h-[44px] rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedSummary ? "Đã sao chép" : "Sao chép điểm"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 6-COLUMN WORD FAMILY DRILL */}
      {activeTab === "family" && (
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Group Filter */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: "all", label: "Tất cả (340)" },
              { id: "1", label: "N1 (1–100)" },
              { id: "2", label: "N2 (101–150)" },
              { id: "3", label: "N3 (151–200)" },
              { id: "4", label: "N4 (201–266)" },
              { id: "5", label: "N5 (267–340)" },
              { id: "unmastered", label: "Chưa thuộc" },
            ].map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => {
                  setFamGroup(grp.id);
                  pickNextFamWord(grp.id, famTarget);
                }}
                className={`min-h-[40px] shrink-0 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  famGroup === grp.id
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          {/* Target Column Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {[
              { id: "full" as const, label: "Cả 6 cột" },
              { id: "person" as const, label: "Chỉ người" },
              { id: "noun" as const, label: "Danh từ" },
              { id: "adj" as const, label: "Tính từ" },
              { id: "adv" as const, label: "Trạng từ" },
              { id: "verb" as const, label: "Động từ" },
              { id: "other" as const, label: "Dạng khác" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setFamTarget(t.id);
                  setFamEval(null);
                }}
                className={`min-h-[38px] shrink-0 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  famTarget === t.id
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* 6-Column Drill Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  #{famWord.id} · Nhóm {famWord.group} ·{" "}
                  <span className="text-rose-600 dark:text-rose-400">{famWord.pos}</span>
                </div>
                <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                  <h2 className="font-mono text-2xl font-bold text-slate-900 dark:text-white">
                    {famWord.root}
                  </h2>
                  <span className="text-sm text-slate-500 dark:text-slate-300">
                    ({famWord.vi})
                  </span>
                </div>
                <div className="mt-1">
                  <WordPhoneticInline
                    word={famWord.root}
                    accent={accent}
                    buttonLabel={famHasListened ? "Nghe lại" : "Nghe"}
                    pulseButton={!famHasListened}
                    onListenStart={() => setFamListeningNow(true)}
                    onListenEnd={() => {
                      setFamListeningNow(false);
                      setFamHasListened(true);
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleMastered(famWord.id)}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                  wfState.masteredIds.includes(famWord.id)
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                {wfState.masteredIds.includes(famWord.id) ? "Đã thuộc" : "Đánh dấu"}
              </button>
            </div>

            <div className="space-y-3">
              {FAM_COLUMNS.filter((c) => famTarget === "full" || c.key === famTarget).map(
                (col) => {
                  const res = famEval?.[col.key];
                  return (
                    <div key={col.key} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className={`text-xs font-bold ${col.color}`}>
                          {col.label}
                        </label>
                        {res && (
                          <span
                            className={`text-xs font-bold ${
                              res.tone === "emerald"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : res.tone === "amber"
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {res.status}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={famInputs[col.key]}
                        onChange={(e) =>
                          setFamInputs((prev) => ({ ...prev, [col.key]: e.target.value }))
                        }
                        placeholder="Nhập từ (nhiều từ cách dấu phẩy)..."
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-emerald-600 font-mono text-base outline-none"
                      />
                      {res && (
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span>
                            <strong>Đáp án chuẩn:</strong> {res.expectedRaw}
                          </span>
                          {cleanWordTokens(res.expectedRaw)[0] && (
                            <SpeakButton
                              text={cleanWordTokens(res.expectedRaw)[0]}
                              accent={accent}
                              compact
                              onListenStart={() => setFamListeningNow(true)}
                              onListenEnd={() => {
                                setFamListeningNow(false);
                                setFamHasListened(true);
                              }}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={checkFamilyAnswers}
                className="min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
              >
                Đối chiếu đáp án
              </button>
              <button
                type="button"
                disabled={!famHasListened}
                onClick={() => pickNextFamWord(famGroup, famTarget)}
                className="min-h-[48px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm disabled:opacity-45 disabled:cursor-not-allowed px-2"
              >
                {famListeningNow
                  ? "Đang phát..."
                  : famHasListened
                  ? "Từ tiếp theo →"
                  : "Nghe để qua từ →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 340 WORD BANK & MISTAKES */}
      {activeTab === "bank" && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBankMode("all")}
                className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                  bankMode === "all"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                340 Từ gốc
              </button>
              <button
                type="button"
                onClick={() => setBankMode("mistakes")}
                className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                  bankMode === "mistakes"
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                Từ làm sai ({wfState.wrongWordIds.length})
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Tìm từ gốc, phái sinh, nghĩa..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base sm:text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <select
                value={bankGroup}
                onChange={(e) => setBankGroup(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-medium outline-none focus:border-emerald-600"
              >
                <option value="all">Tất cả nhóm</option>
                <option value="1">Nhóm 1 (1–100)</option>
                <option value="2">Nhóm 2 (101–150)</option>
                <option value="3">Nhóm 3 (151–200)</option>
                <option value="4">Nhóm 4 (201–266)</option>
                <option value="5">Nhóm 5 (267–340)</option>
              </select>
            </div>
          </div>

          {bankFilteredWords.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Không tìm thấy từ nào phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {bankFilteredWords.slice(0, 80).map((w) => {
                const mastered = wfState.masteredIds.includes(w.id);
                const wrong = wfState.wrongWordIds.includes(w.id);
                return (
                  <div
                    key={w.id}
                    className={`rounded-2xl bg-white dark:bg-slate-900 border p-3.5 space-y-2.5 ${
                      wrong
                        ? "border-rose-300 dark:border-rose-800"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="font-mono text-xs text-slate-400 tabular-nums">
                            #{w.id}
                          </span>
                          <span className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400">
                            {w.root}
                          </span>
                          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                            {w.pos}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {w.vi}
                        </p>
                        <div className="mt-1">
                          <WordPhoneticInline word={w.root} accent={accent} />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            startWord(w.id);
                            setActiveTab("context");
                          }}
                          className="min-h-[38px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Luyện
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMastered(w.id)}
                          className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold ${
                            mastered
                              ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {mastered ? "✓ Thuộc" : "Đánh dấu"}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-rose-600 dark:text-rose-400">v.: </strong>
                        {w.verb}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-blue-600 dark:text-blue-400">n.: </strong>
                        {w.noun}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-indigo-600 dark:text-indigo-400">Người: </strong>
                        {w.person}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-emerald-600 dark:text-emerald-400">adj.: </strong>
                        {w.adj}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-purple-600 dark:text-purple-400">adv.: </strong>
                        {w.adv}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
                        <strong className="text-amber-600 dark:text-amber-400">Khác: </strong>
                        {w.other}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {bankFilteredWords.length > 80 && (
            <p className="text-xs text-center text-slate-500 dark:text-slate-400">
              Đang hiển thị 80/{bankFilteredWords.length} từ. Dùng ô tìm kiếm để lọc nhanh từ bạn cần.
            </p>
          )}
        </div>
      )}

      {/* TAB 4: PROGRESS REPORT */}
      {activeTab === "report" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Độ chính xác theo từ loại
              </h2>
              <button
                type="button"
                onClick={copySummaryText}
                className="min-h-[38px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedSummary ? "Đã chép" : "Sao chép"}
              </button>
            </div>

            <div className="space-y-3">
              {(["verb", "noun", "person", "adj", "adv", "other"] as PosCat[]).map(
                (k) => {
                  const st = wfState.posStats[k] || { right: 0, total: 0 };
                  const pct = st.total > 0 ? Math.round((st.right / st.total) * 100) : 0;
                  return (
                    <div key={k} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">
                          {POS_LABELS[k]}
                        </span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {st.right}/{st.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Lịch sử luyện từng từ gần đây
            </h2>
            {wfState.history.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                Chưa có bài hoàn thành nào.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {wfState.history.slice(0, 12).map((h, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {h.topic}
                      </div>
                      <div className="text-slate-400 mt-0.5">{h.date}</div>
                    </div>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                      {h.score} ({h.acc})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WORD JUMP MODAL */}
      {jumpModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden pb-safe">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Chọn nhanh từ (#1 – #340)
                </h3>
                <button
                  type="button"
                  onClick={() => setJumpModalOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={jumpSearch}
                onChange={(e) => setJumpSearch(e.target.value)}
                placeholder="Gõ số thứ tự, từ gốc hoặc nghĩa..."
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base sm:text-sm outline-none focus:border-emerald-600"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: "all", label: "Tất cả" },
                  { id: "1", label: "N1" },
                  { id: "2", label: "N2" },
                  { id: "3", label: "N3" },
                  { id: "4", label: "N4" },
                  { id: "5", label: "N5" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setJumpGroupFilter(g.id)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold shrink-0 ${
                      jumpGroupFilter === g.id
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {jumpFilteredWords.map((w) => {
                const isCurrent = w.id === currentWord.id;
                const isMastered = wfState.masteredIds.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setJumpModalOpen(false);
                      startWord(w.id);
                    }}
                    className={`w-full min-h-[54px] text-left px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      isCurrent
                        ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500"
                        : "bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          #{w.id}
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                          {w.root}
                        </span>
                        <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                          {w.pos}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {w.vi}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        isMastered
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400"
                      }`}
                    >
                      {isMastered ? "Thuộc" : `N${w.group}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* RECOGNITION GUIDE MODAL */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xl space-y-3 pb-safe">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Bảng nhận biết từ loại &amp; bẫy HSG
              </h3>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed">
              <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/50">
                <div className="font-bold text-blue-700 dark:text-blue-300">
                  1. Danh từ vật / khái niệm (n.)
                </div>
                <div className="mt-1">
                  <strong>Hậu tố:</strong> -tion/-sion, -ment, -ness, -ity, -ance/-ence, -ship, -hood, -dom, -ism, -th, -ure, -y
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <strong>Vị trí:</strong> Sau a/an/the, tính từ sở hữu, tính từ, giới từ; làm S hoặc O.
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/50">
                <div className="font-bold text-indigo-700 dark:text-indigo-300">
                  2. Danh từ chỉ người (n. person)
                </div>
                <div className="mt-1">
                  <strong>Hậu tố:</strong> -er/-or, -ist, -ian, -ant/-ent, -ee, -eer, -ess (nữ), -ary
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <strong>Lưu ý:</strong> Phân biệt người và vật (employer / employee / employment; beneficiary / benefit).
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/50">
                <div className="font-bold text-emerald-700 dark:text-emerald-300">
                  3. Tính từ (adj.)
                </div>
                <div className="mt-1">
                  <strong>Hậu tố:</strong> -ful, -less, -able/-ible, -ive, -al/-ial, -ous/-ious, -ic/-ical, -ish, -y, -ent/-ant, -ary/-ory, -ed/-ing
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <strong>Vị trí:</strong> Trước N; sau be, seem, look, become, feel, get; sau so/too/very/quite.
                </div>
              </div>

              <div className="p-3 rounded-xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/50">
                <div className="font-bold text-purple-700 dark:text-purple-300">
                  4. Trạng từ (adv.)
                </div>
                <div className="mt-1">
                  <strong>Hậu tố:</strong> -ly (-ily, -ically), dạng đặc biệt: well, fast, hard, late
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <strong>Vị trí:</strong> Bổ nghĩa V, Adj, Adv khác hoặc đứng đầu câu; trước Adj &amp; V3/ed.
                </div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-800/50">
                <div className="font-bold text-rose-700 dark:text-rose-300">
                  5. Động từ (v.) &amp; Tiền tố phủ định
                </div>
                <div className="mt-1">
                  <strong>Động từ:</strong> -ify, -ise/-ize, -en, -ate, en-/em-, be-
                </div>
                <div className="mt-0.5">
                  <strong>Phủ định:</strong> un-, in-, im- (trước b,m,p), il- (trước l), ir- (trước r), dis-, non-, mis-, anti-
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  <strong>Bẫy 2 bước:</strong> OBEY → disobedient; CALCULATE → incalculable; RELY → unreliability.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ModuleShell>
  );
}

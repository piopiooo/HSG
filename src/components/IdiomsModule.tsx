import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Eye, RotateCcw, X } from "lucide-react";
import { IDIOMS_DATA } from "../data/idioms";
import type { IdiomBoxes } from "../types";
import { loadIdiomBoxes, saveIdiomBoxes } from "../utils/storage";
import type { AccentCode } from "../utils/speech";
import { ModuleShell, type KpiStat, type SegmentedTab } from "./ModuleShell";
import { SpeakButton, WordPhoneticInline } from "./SpeakControls";

type IdiomMode = "list" | "card" | "fill" | "quiz";

interface IdiomsModuleProps {
  studentName: string;
  accent: AccentCode;
  onLog: (module: "id", ok: boolean) => void;
}

const STOP_WORDS = new Set([
  "someone",
  "someone’s",
  "one’s",
  "your",
  "with",
  "the",
  "of",
  "in",
  "to",
  "and",
  "a",
  "an",
  "on",
  "up",
  "into",
  "out",
  "by",
  "for",
  "one",
  "have",
  "get",
]);

function extractMissingKey(idiom: string): string {
  const words = idiom
    .replace(/\(.*?\)/g, "")
    .split(/[\s/]+/)
    .map((w) => w.replace(/[^A-Za-z’'-]/g, ""))
    .filter((w) => w && !STOP_WORDS.has(w.toLowerCase()));
  const sorted = [...words].sort((a, b) => b.length - a.length);
  return sorted[0] || words[0] || idiom.split(" ")[0];
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function IdiomsModule({ studentName, accent, onLog }: IdiomsModuleProps) {
  const [boxes, setBoxes] = useState<IdiomBoxes>(() => loadIdiomBoxes(studentName));
  const [mode, setMode] = useState<IdiomMode>("list");
  const [topicFilter, setTopicFilter] = useState<string>("");
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [lastIdx, setLastIdx] = useState<number>(-1);

  useEffect(() => {
    setBoxes(loadIdiomBoxes(studentName));
  }, [studentName]);

  // Card mode state
  const [cardFlipped, setCardFlipped] = useState(false);

  // Fill mode state
  const [fillInput, setFillInput] = useState("");
  const [fillChecked, setFillChecked] = useState<{ ok: boolean; answer: string } | null>(null);
  const fillInputRef = useRef<HTMLInputElement>(null);

  // Quiz mode state
  const [quizOptions, setQuizOptions] = useState<number[]>([]);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);

  // Audio gate state
  const [hasListened, setHasListened] = useState(false);
  const [isListeningNow, setIsListeningNow] = useState(false);

  const topics = useMemo(
    () => Array.from(new Set(IDIOMS_DATA.map((item) => item.t))),
    []
  );

  const pool = useMemo(
    () =>
      IDIOMS_DATA.map((_, idx) => idx).filter(
        (idx) => !topicFilter || IDIOMS_DATA[idx].t === topicFilter
      ),
    [topicFilter]
  );

  const pickNextIndex = useCallback(
    (excludeIdx: number, currentBoxes: IdiomBoxes) => {
      const candidates = pool.filter((i) => i !== excludeIdx);
      const activePool = candidates.length > 0 ? candidates : pool;
      if (activePool.length === 0) return 0;

      const weights = activePool.map(
        (i) => [1, 0.55, 0.3, 0.15, 0.06][currentBoxes[i] || 0]
      );
      let r = Math.random() * weights.reduce((a, b) => a + b, 0);
      for (let k = 0; k < activePool.length; k += 1) {
        r -= weights[k];
        if (r <= 0) return activePool[k];
      }
      return activePool[0];
    },
    [pool]
  );

  const prepareQuestion = useCallback(
    (nextIdx: number, targetMode: IdiomMode) => {
      setCurrentIdx(nextIdx);
      setCardFlipped(false);
      setFillInput("");
      setFillChecked(null);
      setQuizSelected(null);
      setHasListened(false);
      setIsListeningNow(false);

      if (targetMode === "quiz") {
        const item = IDIOMS_DATA[nextIdx];
        const sameTopic = IDIOMS_DATA.map((_, idx) => idx).filter(
          (idx) => idx !== nextIdx && IDIOMS_DATA[idx].t === item.t
        );
        const distractors = shuffleArray(sameTopic).slice(0, 3);
        setQuizOptions(shuffleArray([nextIdx, ...distractors]));
      }
    },
    []
  );

  useEffect(() => {
    if (mode !== "list") {
      const next = pickNextIndex(lastIdx, boxes);
      prepareQuestion(next, mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topicFilter]);

  useEffect(() => {
    if (mode === "fill" && !fillChecked) {
      setTimeout(() => fillInputRef.current?.focus(), 40);
    }
  }, [mode, currentIdx, fillChecked]);

  const gradeCurrent = (ok: boolean) => {
    onLog("id", ok);
    const curBox = boxes[currentIdx] || 0;
    const nextBoxes: IdiomBoxes = {
      ...boxes,
      [currentIdx]: ok ? Math.min(4, curBox + 1) : 0,
    };
    setBoxes(nextBoxes);
    saveIdiomBoxes(nextBoxes, studentName);
    setLastIdx(currentIdx);
    const next = pickNextIndex(currentIdx, nextBoxes);
    prepareQuestion(next, mode);
  };

  const boxCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    pool.forEach((idx) => {
      counts[boxes[idx] || 0] += 1;
    });
    return counts;
  }, [pool, boxes]);

  const tabs: SegmentedTab<IdiomMode>[] = [
    { id: "list", label: "Nhóm từ" },
    { id: "card", label: "Thẻ lật" },
    { id: "fill", label: "Điền từ" },
    { id: "quiz", label: "Trắc nghiệm" },
  ];

  const kpis: KpiStat[] = [
    { label: "Mới/Quên", value: boxCounts[0], tone: boxCounts[0] > 0 ? "rose" : "default" },
    { label: "Hộp 1", value: boxCounts[1] },
    { label: "Hộp 2", value: boxCounts[2] },
    { label: "Hộp 3", value: boxCounts[3], tone: "amber" },
    { label: "Đã thuộc", value: boxCounts[4], tone: "emerald" },
  ];

  const activeItem = IDIOMS_DATA[currentIdx] || IDIOMS_DATA[0];
  const activeBox = boxes[currentIdx] || 0;
  const fillKey = extractMissingKey(activeItem.i);
  const fillParts = useMemo(() => {
    const idx = activeItem.i.indexOf(fillKey);
    if (idx === -1) return { before: activeItem.i, after: "" };
    return {
      before: activeItem.i.slice(0, idx),
      after: activeItem.i.slice(idx + fillKey.length),
    };
  }, [activeItem.i, fillKey]);

  const handleCheckFill = () => {
    if (fillChecked) {
      if (!hasListened) return;
      gradeCurrent(fillChecked.ok);
      return;
    }
    const cleanInput = fillInput.trim().toLowerCase().replace(/'/g, "’");
    if (!cleanInput) {
      fillInputRef.current?.focus();
      return;
    }
    const cleanTarget = fillKey.toLowerCase().replace(/'/g, "’");
    const ok = cleanInput === cleanTarget;
    setFillChecked({ ok, answer: fillKey });
  };

  const handleSelectQuiz = (idx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(idx);
  };

  return (
    <ModuleShell
      title="100 Idioms HSG 9"
      subtitle="Ôn theo 6 chủ đề · Ghi nhớ ngắt quãng 5 hộp Leitner"
      tabs={tabs}
      activeTab={mode}
      onTabChange={setMode}
      kpis={kpis}
    >
      {/* Horizontal Topic Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setTopicFilter("")}
          className={`min-h-[40px] shrink-0 px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
            topicFilter === ""
              ? "bg-emerald-600 border-emerald-600 text-white"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          Tất cả ({IDIOMS_DATA.length})
        </button>
        {topics.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopicFilter(t)}
            className={`min-h-[40px] shrink-0 px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
              topicFilter === t
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* MODE 1: GROUPED LIST */}
      {mode === "list" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
            {topics
              .filter((t) => !topicFilter || t === topicFilter)
              .map((t) => {
                const ids = IDIOMS_DATA.map((_, i) => i).filter(
                  (i) => IDIOMS_DATA[i].t === t
                );
                const done = ids.filter((i) => (boxes[i] || 0) === 4).length;
                return (
                  <details
                    key={t}
                    open={Boolean(topicFilter)}
                    className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <summary className="min-h-[52px] px-4 py-3 flex items-center justify-between gap-2 cursor-pointer list-none select-none hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {t}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                          {done}/{ids.length} thuộc
                        </span>
                        <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
                      </div>
                    </summary>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                      {ids.map((idx) => {
                        const item = IDIOMS_DATA[idx];
                        const box = boxes[idx] || 0;
                        return (
                          <li key={idx} className="px-4 py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-slate-900 dark:text-white">
                                  {item.i}
                                </span>
                                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                  · Hộp {box}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {item.m}
                              </p>
                            </div>
                            <SpeakButton text={item.i} accent={accent} compact />
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                );
              })}
          </div>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 pt-1">
            Đọc qua từng nhóm rồi chuyển sang Thẻ lật, Điền từ hoặc Trắc nghiệm để ghi nhớ nhanh hơn.
          </p>
        </div>
      )}

      {/* MODE 2: FLASHCARD */}
      {mode === "card" && (
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 text-center space-y-4 min-h-[220px] flex flex-col justify-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {activeItem.t} · Hộp {activeBox}
            </div>

            {cardFlipped && (
              <div className="space-y-2.5">
                <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 leading-snug">
                  {activeItem.i}
                </div>
                <div className="flex justify-center">
                  <SpeakButton
                    text={activeItem.i}
                    accent={accent}
                    label={hasListened ? "Nghe lại" : "Nghe phát âm"}
                    pulse={!hasListened}
                    onListenStart={() => setIsListeningNow(true)}
                    onListenEnd={() => {
                      setIsListeningNow(false);
                      setHasListened(true);
                    }}
                  />
                </div>
              </div>
            )}

            <div className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeItem.m}
            </div>

            {!cardFlipped && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Nhẩm lại idiom trong đầu trước khi lật thẻ
              </p>
            )}
          </div>

          {!cardFlipped ? (
            <button
              type="button"
              onClick={() => setCardFlipped(true)}
              className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Eye className="w-4 h-4" />
              Lật thẻ xem đáp án
            </button>
          ) : (
            <div className="space-y-2">
              {!hasListened && (
                <p className="text-xs font-medium text-center text-amber-700 dark:text-amber-400">
                  {isListeningNow
                    ? "Đang phát âm thanh..."
                    : "Bấm Nghe phát âm ở trên trước khi chuyển thẻ tiếp theo"}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!hasListened}
                  onClick={() => gradeCurrent(false)}
                  className="min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Chưa nhớ
                </button>
                <button
                  type="button"
                  disabled={!hasListened}
                  onClick={() => gradeCurrent(true)}
                  className="min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-all"
                >
                  <Check className="w-4 h-4" />
                  Đã nhớ
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: FILL IN THE BLANK */}
      {mode === "fill" && (
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {activeItem.t} · Hộp {activeBox}
            </div>

            <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
              {fillChecked ? (
                activeItem.i
              ) : (
                <>
                  {fillParts.before}
                  <span className="inline-block min-w-[72px] border-b-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 font-mono text-center mx-1 px-1">
                    ?
                  </span>
                  {fillParts.after}
                </>
              )}
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {activeItem.m}
            </p>

            <div className="space-y-2.5 pt-1">
              <input
                ref={fillInputRef}
                type="text"
                disabled={Boolean(fillChecked)}
                value={fillInput}
                onChange={(e) => setFillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleCheckFill();
                  }
                }}
                placeholder="Gõ từ còn thiếu..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border-2 font-mono text-base font-semibold outline-none transition-colors ${
                  fillChecked
                    ? fillChecked.ok
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300"
                    : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 focus:border-emerald-600 text-slate-900 dark:text-white"
                }`}
              />

              {fillChecked && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold space-y-2 ${
                    fillChecked.ok
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                      : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {fillChecked.ok ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4 shrink-0" />
                          <span>
                            Chưa đúng. Đáp án chuẩn:{" "}
                            <span className="font-mono font-bold underline">
                              {fillChecked.answer}
                            </span>
                          </span>
                        </>
                      )}
                    </div>
                    <SpeakButton
                      text={activeItem.i}
                      accent={accent}
                      compact
                      label={hasListened ? "Nghe lại" : "Nghe"}
                      pulse={!hasListened}
                      onListenStart={() => setIsListeningNow(true)}
                      onListenEnd={() => {
                        setIsListeningNow(false);
                        setHasListened(true);
                      }}
                    />
                  </div>
                  <WordPhoneticInline word={fillChecked.answer} accent={accent} showButton={false} />
                </div>
              )}

              <button
                type="button"
                disabled={Boolean(fillChecked) && !hasListened}
                onClick={handleCheckFill}
                className={`w-full min-h-[48px] rounded-xl font-bold text-sm transition-all shadow-sm disabled:opacity-45 disabled:cursor-not-allowed ${
                  fillChecked
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                {fillChecked
                  ? isListeningNow
                    ? "Đang phát âm thanh..."
                    : hasListened
                    ? "Câu tiếp theo →"
                    : "Nghe phát âm để chuyển tiếp →"
                  : "Kiểm tra đáp án"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 4: MULTIPLE CHOICE QUIZ */}
      {mode === "quiz" && (
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-2 text-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {activeItem.t} · Hộp {activeBox}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
              {activeItem.m}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Chọn idiom mang đúng nghĩa trên
            </p>
          </div>

          <div className="space-y-2">
            {quizOptions.map((optIdx) => {
              const isSelected = quizSelected === optIdx;
              const isCorrect = optIdx === currentIdx;
              const resolved = quizSelected !== null;

              let btnStyle =
                "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-emerald-500";
              if (resolved) {
                if (isCorrect) {
                  btnStyle =
                    "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200";
                } else if (isSelected) {
                  btnStyle =
                    "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200";
                } else {
                  btnStyle =
                    "bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500";
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={resolved}
                  onClick={() => handleSelectQuiz(optIdx)}
                  className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border-2 text-left text-sm sm:text-base font-semibold transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                >
                  <span>{IDIOMS_DATA[optIdx].i}</span>
                  {resolved && isCorrect && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {resolved && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {quizSelected !== null && (
            <div className="space-y-2.5">
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                  quizSelected === currentIdx
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {quizSelected === currentIdx ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Chính xác! {activeItem.i}</span>
                    </>
                  ) : (
                    <>
                      <X className="w-4 h-4 shrink-0" />
                      <span>
                        Chưa đúng. Đáp án:{" "}
                        <span className="font-bold underline">{activeItem.i}</span>
                      </span>
                    </>
                  )}
                </div>
                <SpeakButton
                  text={activeItem.i}
                  accent={accent}
                  compact
                  label={hasListened ? "Nghe lại" : "Nghe"}
                  pulse={!hasListened}
                  onListenStart={() => setIsListeningNow(true)}
                  onListenEnd={() => {
                    setIsListeningNow(false);
                    setHasListened(true);
                  }}
                />
              </div>

              <button
                type="button"
                disabled={!hasListened}
                onClick={() => gradeCurrent(quizSelected === currentIdx)}
                className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm transition-all shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isListeningNow
                  ? "Đang phát âm thanh..."
                  : hasListened
                  ? "Câu tiếp theo →"
                  : "Nghe phát âm để chuyển tiếp →"}
              </button>
            </div>
          )}
        </div>
      )}
    </ModuleShell>
  );
}

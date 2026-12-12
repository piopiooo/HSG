import {
  CONTEXT_QUESTIONS,
  type ContextQuestion,
  type PosCat,
  type WordEntry,
} from "../data/wordFormation";
import type {
  DailyLogMap,
  DayLogEntry,
  DayModuleStats,
  IdiomBoxes,
  StudentProfile,
  WordFormState,
  WritingStudent,
} from "../types";

export const LS_KEYS = {
  ME: "hsg_me",
  IDIOM_BOXES: "idb",
  WF_STATE: "wf_hsg_340_upgraded_v1",
  WR_STUDENTS: "hsg_students",
  WR_CURRENT: "hsg_currentStudent",
  THEME: "hsg_theme",
} as const;

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function toStudentSlug(name: string): string {
  const raw = name.trim().toLowerCase();
  const ascii = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);

  // Short deterministic hash to distinguish accents/punctuation
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36).slice(0, 6);
  return `${ascii || "hs"}_${suffix}`;
}

export function sanitizeRoomCode(code?: string): string {
  const clean = (code || "AL3-HSG")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
  return clean.length >= 2 ? clean : "AL3-HSG";
}

export function getDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLogKey(studentName?: string): string {
  return "hsg_log_" + (studentName ? studentName.trim().toLowerCase() : "");
}

export function calcXp(stats?: DayModuleStats): number {
  if (!stats) return 0;
  return stats.r * 10 + Math.max(0, stats.n - stats.r) * 2;
}

export function calcDayXp(entry?: DayLogEntry): number {
  if (!entry) return 0;
  return calcXp(entry.id) + calcXp(entry.wf) + calcXp(entry.wr);
}

export function calcStreak(logMap: DailyLogMap): number {
  let count = 0;
  const cursor = new Date();
  if (!logMap[getDayKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (logMap[getDayKey(cursor)]) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function recordModuleAttempt(
  studentName: string,
  module: "id" | "wf" | "wr",
  ok: boolean
): { logMap: DailyLogMap; toastText: string } {
  const key = getLogKey(studentName);
  const logMap = readJson<DailyLogMap>(key, {});
  const today = getDayKey();
  const dayEntry = logMap[today] || (logMap[today] = {});
  const modStats = dayEntry[module] || (dayEntry[module] = { n: 0, r: 0 });
  modStats.n += 1;
  if (ok) modStats.r += 1;
  writeJson(key, logMap);

  const praises = ["+10 XP · Chính xác!", "+10 XP · Xuất sắc!", "+10 XP · Tiếp tục nào!"];
  const toastText = ok ? praises[modStats.n % praises.length] : "+2 XP · Cố lên!";
  return { logMap, toastText };
}

export function getWfStorageKey(studentName?: string): string {
  if (!studentName || !studentName.trim()) return LS_KEYS.WF_STATE;
  return `${LS_KEYS.WF_STATE}__${toStudentSlug(studentName)}`;
}

export function getIdiomStorageKey(studentName?: string): string {
  if (!studentName || !studentName.trim()) return LS_KEYS.IDIOM_BOXES;
  return `${LS_KEYS.IDIOM_BOXES}__${toStudentSlug(studentName)}`;
}

export function getDefaultWfState(me: StudentProfile | null): WordFormState {
  return {
    studentName: me?.name || "",
    studentClass: me?.cls || "",
    roomCode: sanitizeRoomCode(me?.roomCode),
    currentSeqWordId: 1,
    masteredIds: [],
    wrongWordIds: [],
    wrongQuestionIds: [],
    posStats: {
      verb: { right: 0, total: 0 },
      noun: { right: 0, total: 0 },
      person: { right: 0, total: 0 },
      adj: { right: 0, total: 0 },
      adv: { right: 0, total: 0 },
      other: { right: 0, total: 0 },
    },
    history: [],
    wordAccuracy: {},
    theme: "light",
  };
}

export function loadWfState(me: StudentProfile | null): WordFormState {
  const base = getDefaultWfState(me);
  const perStudentKey = getWfStorageKey(me?.name);
  let saved = readJson<Partial<WordFormState> | null>(perStudentKey, null);
  if (!saved && me?.name) {
    const legacy = readJson<Partial<WordFormState> | null>(LS_KEYS.WF_STATE, null);
    if (legacy && (!legacy.studentName || legacy.studentName.toLowerCase() === me.name.toLowerCase())) {
      saved = legacy;
    }
  }
  const resolved = saved || {};
  return {
    ...base,
    ...resolved,
    studentName: me?.name || resolved.studentName || "",
    studentClass: me?.cls || resolved.studentClass || "",
    roomCode: sanitizeRoomCode(me?.roomCode || resolved.roomCode),
    posStats: { ...base.posStats, ...(resolved.posStats || {}) },
    masteredIds: Array.isArray(resolved.masteredIds) ? resolved.masteredIds : [],
    wrongWordIds: Array.isArray(resolved.wrongWordIds) ? resolved.wrongWordIds : [],
    wrongQuestionIds: Array.isArray(resolved.wrongQuestionIds) ? resolved.wrongQuestionIds : [],
    history: Array.isArray(resolved.history) ? resolved.history : [],
    wordAccuracy: resolved.wordAccuracy || {},
  };
}

export function saveWfState(me: StudentProfile | null, state: WordFormState): void {
  writeJson(getWfStorageKey(me?.name || state.studentName), state);
}

export function seedStudentRecords(me: StudentProfile): void {
  const wf = loadWfState(me);
  wf.studentName = me.name;
  wf.studentClass = me.cls;
  wf.roomCode = sanitizeRoomCode(me.roomCode);
  saveWfState(me, wf);

  const students = readJson<WritingStudent[]>(LS_KEYS.WR_STUDENTS, []);
  let found = students.find((s) => s.name.toLowerCase() === me.name.toLowerCase());
  if (!found) {
    found = {
      id: "s_" + Date.now(),
      name: me.name,
      createdAt: new Date().toISOString(),
      progress: {
        attempted: {},
        totalCorrect: 0,
        totalAttempted: 0,
      },
    };
    students.push(found);
    writeJson(LS_KEYS.WR_STUDENTS, students);
  }
  try {
    localStorage.setItem(LS_KEYS.WR_CURRENT, found.id);
  } catch {
    // ignore
  }
}

export function loadIdiomBoxes(studentName?: string): IdiomBoxes {
  const key = getIdiomStorageKey(studentName);
  const perStudent = readJson<IdiomBoxes | null>(key, null);
  if (perStudent) return perStudent;
  if (studentName) {
    const firstOwner = readJson<StudentProfile | null>(LS_KEYS.ME, null);
    if (firstOwner && firstOwner.name.toLowerCase() === studentName.toLowerCase()) {
      return readJson<IdiomBoxes>(LS_KEYS.IDIOM_BOXES, {});
    }
  }
  return {};
}

export function saveIdiomBoxes(boxes: IdiomBoxes, studentName?: string): void {
  writeJson(getIdiomStorageKey(studentName), boxes);
}

// =========================================================================
// Word Formation Deep Question Generator & Normalization
// =========================================================================

export interface ParsedDerivative {
  token: string;
  gloss: string;
  tag: string;
}

function splitTop(raw: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of raw) {
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

export function parseDerivativesFromCell(raw: string): ParsedDerivative[] {
  if (!raw || /^[–-]$/.test(raw.trim())) return [];
  return splitTop(raw)
    .map((part) => {
      const g = part.match(/\(([^)]*)\)/);
      const tg = part.match(/\[([^\]]+)\]/);
      const token = part
        .replace(/\([^)]*\)/g, "")
        .replace(/\[[^\]]*\]/g, "")
        .trim()
        .toLowerCase();
      return {
        token,
        gloss: g ? g[1].trim() : "",
        tag: tg ? tg[1].replace(/\./g, "").trim().split(" ")[0] : "",
      };
    })
    .filter((i) => /^[a-z'-]+$/.test(i.token));
}

export function cleanWordTokens(rawStr: string): string[] {
  if (!rawStr || rawStr.trim() === "–" || rawStr.trim() === "-") return [];
  return parseDerivativesFromCell(rawStr).map((d) => d.token);
}

export function normWfAnswer(s: string): string {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/judgement/g, "judgment")
    .replace(/is(e|ed|es|ing|ation|ations|ational|er|ers)\b/g, "iz$1");
}

export function normalizeWriting(str: string): string {
  return str
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

const SLOTS: Record<"verb" | "noun" | "person" | "adj" | "adv", [string, string][]> = {
  noun: [
    ["The committee emphasized the importance of __________ in achieving sustainable progress.", "Sau giới từ 'of' cần danh từ."],
    ["Critics argue that the lack of __________ has damaged public trust.", "Sau 'lack of' cần danh từ."],
    ["The report highlighted the growing role of __________ in modern society.", "Sau 'role of' cần danh từ."],
    ["The project achieved remarkable success due to the smooth __________ of all team members.", "Sau tính từ 'smooth' cần danh từ."],
    ["There is growing concern about the __________ of resources in rural areas.", "Sau 'the' và trước 'of' cần danh từ."],
    ["Experts warned that excessive reliance on technology could lead to __________ in critical situations.", "Sau 'lead to' cần danh từ."],
    ["Her sudden __________ surprised everyone in the room.", "Sau tính từ sở hữu và tính từ 'sudden' cần danh từ."],
  ],
  person: [
    ["Every experienced __________ understands how demanding this profession can be.", "Sau tính từ 'experienced' cần danh từ chỉ người số ít."],
    ["As a seasoned __________, she was invited to advise the panel.", "Sau 'a seasoned' cần danh từ chỉ người số ít."],
    ["As an experienced __________, she dedicated her career to guiding young students.", "Sau 'an experienced' cần danh từ chỉ người số ít."],
    ["The company is looking for a reliable __________ to lead the new project.", "Sau 'a reliable' cần danh từ chỉ người số ít."],
    ["He was widely respected as a talented __________ in his field.", "Sau 'a talented' cần danh từ chỉ người số ít."],
  ],
  adj: [
    ["Analysts described the latest outcome as remarkably __________ given the tight deadline.", "Sau trạng từ 'remarkably' cần tính từ."],
    ["Everyone agreed that the plan seemed rather __________ at first glance.", "Sau 'seem rather' cần tính từ."],
    ["The new mentoring programme was designed to help __________ students overcome study difficulties.", "Trước danh từ 'students' cần tính từ."],
    ["She gave a highly __________ performance at the final round.", "Sau trạng từ 'highly', trước danh từ 'performance' cần tính từ."],
    ["Teachers described the new curriculum as both challenging and __________.", "Sau 'and' nối với tính từ 'challenging' cần tính từ (cấu trúc song song)."],
  ],
  adv: [
    ["The entire team responded __________ when unexpected obstacles arose.", "Sau nội động từ 'responded' cần trạng từ chỉ cách thức."],
    ["She spoke __________ throughout the entire meeting.", "Sau động từ thường 'spoke' cần trạng từ."],
    ["She handled the challenging questions __________, impressing all the examiners.", "Sau tân ngữ của 'handled' cần trạng từ bổ nghĩa."],
    ["__________, the proposal was accepted without further debate.", "Đầu câu, trước dấu phẩy cần trạng từ."],
    ["The instructions were explained __________ so that nobody was confused.", "Sau động từ bị động 'explained' cần trạng từ."],
  ],
  verb: [
    ["New policies were introduced to __________ standards across all departments.", "Sau 'to' chỉ mục đích cần động từ nguyên mẫu."],
    ["The council has decided to __________ the proposal next month.", "Sau 'decided to' cần động từ nguyên mẫu."],
    ["Students are encouraged to __________ these rules carefully in competition.", "Sau 'encouraged to' cần động từ nguyên mẫu."],
    ["It is essential to __________ the instructions before the exam begins.", "Sau 'essential to' cần động từ nguyên mẫu."],
    ["We will __________ the results as soon as they become available.", "Sau 'will' cần động từ nguyên mẫu."],
  ],
};

const TRAP: Record<PosCat, string> = {
  noun: "Danh từ chỉ sự việc / khái niệm",
  person: "Danh từ chỉ người",
  adj: "Tính từ (kể cả phủ định)",
  adv: "Trạng từ",
  verb: "Động từ",
  other: "Dạng biến đổi tiền tố",
};

function inferPos(d: ParsedDerivative): "verb" | "noun" | "adj" | "adv" {
  const m: Record<string, "verb" | "noun" | "adj" | "adv"> = {
    v: "verb",
    n: "noun",
    adj: "adj",
    adv: "adv",
  };
  if (m[d.tag]) return m[d.tag];
  const t = d.token;
  if (/ly$/.test(t)) return "adv";
  if (/(ing|ed|ive|able|ible|ful|less|ous|ic|ical|ent|ant|ary|ory)$/.test(t)) return "adj";
  if (/(tion|sion|ment|ness|ity|ance|ence|ship|ism|er|or|ist|al|ure)$/.test(t)) return "noun";
  return "verb";
}

export function buildDeepQuestionSetForWord(w: WordEntry): ContextQuestion[] {
  const qs: ContextQuestion[] = [];
  const used = new Set<string>();
  const ROOT = w.root.toUpperCase();

  CONTEXT_QUESTIONS.filter((q) => q.wordId === w.id).forEach((c) => {
    qs.push({ ...c });
    used.add(c.answer.toLowerCase());
  });

  const add = (cat: PosCat, d: ParsedDerivative, extra: boolean) => {
    const pos: "verb" | "noun" | "person" | "adj" | "adv" =
      cat === "other" ? inferPos(d) : cat;
    const pool = SLOTS[pos];
    const [s, h] = pool[(w.id + qs.length) % pool.length];
    const gl = d.gloss ? ` (${d.gloss})` : "";
    qs.push({
      id: `seq_${w.id}_${cat}_${d.token}`,
      wordId: w.id,
      group: w.group,
      posCat: cat,
      root: ROOT,
      answer: d.token,
      vi: d.gloss || w.vi,
      trap: TRAP[cat] + (extra ? " (mở rộng)" : ""),
      hint: `${h} Dùng họ từ ${ROOT}.`,
      sentence: s.replace("__________", "__________" + gl),
      exp: `${h} Đáp án: '${d.token}'${gl} — thuộc họ từ ${ROOT}.`,
    });
    used.add(d.token);
  };

  (["noun", "person", "adj", "adv", "verb", "other"] as PosCat[]).forEach((cat) => {
    if (qs.length >= 6) return;
    const d = parseDerivativesFromCell(w[cat]).find((x) => !used.has(x.token));
    if (d) add(cat, d, false);
  });

  const rest = (["noun", "adj", "adv", "person", "verb", "other"] as PosCat[]).map((c) => [
    c,
    parseDerivativesFromCell(w[c]).filter((x) => !used.has(x.token)),
  ] as const);

  for (let r = 0; qs.length < 8 && r < 6; r += 1) {
    rest.forEach(([c, arr]) => {
      const d = arr[r];
      if (d && qs.length < 8 && !used.has(d.token)) {
        add(c, d, true);
      }
    });
  }

  if (!qs.length) {
    qs.push({
      id: `seq_${w.id}_base`,
      wordId: w.id,
      group: w.group,
      posCat: "noun",
      root: ROOT,
      answer: w.root.toLowerCase(),
      vi: w.vi,
      trap: "Dạng chuẩn từ gốc",
      hint: `Giữ nguyên dạng chuẩn của ${ROOT}.`,
      sentence: `Understanding the exact usage of __________ (${w.vi}) is essential in advanced English.`,
      exp: `Dạng chuẩn của từ gốc này là '${w.root.toLowerCase()}'.`,
    });
  }

  return qs;
}

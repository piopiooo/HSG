export type ModuleId = "id" | "wf" | "wr" | "rp" | "gv";

export interface StudentProfile {
  name: string;
  cls: string;
  roomCode?: string;
}

export interface DayModuleStats {
  n: number;
  r: number;
}

export interface DayLogEntry {
  id?: DayModuleStats;
  wf?: DayModuleStats;
  wr?: DayModuleStats;
}

export type DailyLogMap = Record<string, DayLogEntry>;

export interface XpToastState {
  id: number;
  text: string;
  ok: boolean;
}

export type IdiomBoxes = Record<number, number>;

export interface PosStat {
  right: number;
  total: number;
}

export interface WfHistoryItem {
  date: string;
  topic: string;
  score: string;
  acc: string;
}

export interface WordFormState {
  studentName: string;
  studentClass: string;
  roomCode: string;
  currentSeqWordId: number;
  masteredIds: number[];
  wrongWordIds: number[];
  wrongQuestionIds: string[];
  posStats: Record<string, PosStat>;
  history: WfHistoryItem[];
  wordAccuracy: Record<number, PosStat>;
  theme: "light" | "dark";
}

export interface WritingAttempt {
  correct: boolean;
  answer: string;
  date: string;
}

export interface WritingStudentProgress {
  attempted: Record<number, WritingAttempt>;
  totalCorrect: number;
  totalAttempted: number;
}

export interface WritingStudent {
  id: string;
  name: string;
  createdAt: string;
  progress: WritingStudentProgress;
}

export interface CloudStudentSummary {
  profileId: string;
  uid: string;
  studentSlug: string;
  studentName: string;
  studentClass: string;
  roomCode: string;
  idiomsMastered: number;
  wfMastered: number;
  wrAttempted: number;
  wrCorrect: number;
  totalXp: number;
  streak: number;
  lastActiveDay: string;
  wfWrongRoots: string[];
  updatedAtIso?: string;
}

export interface CloudDailyLogRecord {
  logId: string;
  uid: string;
  profileId: string;
  studentSlug: string;
  studentName: string;
  studentClass: string;
  roomCode: string;
  day: string;
  idN: number;
  idR: number;
  wfN: number;
  wfR: number;
  wrN: number;
  wrR: number;
  xp: number;
}

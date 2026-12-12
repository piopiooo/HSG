import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentReference,
} from "firebase/firestore";
import { signInWithPopup, signOut, type User } from "firebase/auth";
import { WORD_DB } from "../data/wordFormation";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../firebase";
import type {
  CloudDailyLogRecord,
  CloudStudentSummary,
  DailyLogMap,
  StudentProfile,
} from "../types";
import {
  calcDayXp,
  calcStreak,
  getDayKey,
  getLogKey,
  loadIdiomBoxes,
  loadWfState,
  LS_KEYS,
  readJson,
  sanitizeRoomCode,
  toStudentSlug,
  writeJson,
} from "../utils/storage";
import type { WritingStudent } from "../types";

export const ADMIN_TEACHER_EMAIL = "kimhongaluoi@gmail.com";

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserRoleDoc(user: User): Promise<"teacher" | "student"> {
  const path = `users/${user.uid}`;
  const ref = doc(db, "users", user.uid);
  const isDefaultAdmin =
    user.emailVerified && user.email?.toLowerCase() === ADMIN_TEACHER_EMAIL;

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const role = data?.role === "teacher" || isDefaultAdmin ? "teacher" : "student";
      return role;
    }

    const role: "teacher" | "student" = isDefaultAdmin ? "teacher" : "student";
    await setDoc(ref, {
      uid: user.uid,
      displayName: (user.displayName || "Người dùng").slice(0, 80),
      email: (user.email || "unknown@local").slice(0, 160),
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return role;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function buildStudentSyncSnapshot(user: User, student: StudentProfile) {
  const slug = toStudentSlug(student.name);
  const profileId = `${user.uid}__${slug}`;
  const roomCode = sanitizeRoomCode(student.roomCode);
  const studentName = student.name.trim().slice(0, 60);
  const studentClass = (student.cls || "").trim().slice(0, 30);

  const boxes = loadIdiomBoxes(student.name);
  const idiomsMastered = Math.min(
    100,
    Object.values(boxes).filter((b) => b === 4).length
  );

  const wf = loadWfState(student);
  const wfMastered = Math.min(340, wf.masteredIds.length);
  const wfWrongRoots = wf.wrongWordIds
    .map((id) => WORD_DB.find((w) => w.id === id)?.root)
    .filter((x): x is string => Boolean(x))
    .slice(0, 15);

  const wrStudents = readJson<WritingStudent[]>(LS_KEYS.WR_STUDENTS, []);
  const wrStudent = wrStudents.find(
    (s) => s.name.toLowerCase() === student.name.toLowerCase()
  );
  const wrAttempted = Math.min(180, wrStudent?.progress.totalAttempted || 0);
  const wrCorrect = Math.min(wrAttempted, wrStudent?.progress.totalCorrect || 0);

  const logMap = readJson<DailyLogMap>(getLogKey(student.name), {});
  const totalXp = Object.values(logMap).reduce((sum, entry) => sum + calcDayXp(entry), 0);
  const streak = calcStreak(logMap);

  const days = Object.keys(logMap).sort();
  const todayKey = getDayKey();
  const lastActiveDay = days.length > 0 ? days[days.length - 1] : todayKey;
  const todayEntry = logMap[todayKey] || {};

  const idN = todayEntry.id?.n || 0;
  const idR = Math.min(idN, todayEntry.id?.r || 0);
  const wfN = todayEntry.wf?.n || 0;
  const wfR = Math.min(wfN, todayEntry.wf?.r || 0);
  const wrN = todayEntry.wr?.n || 0;
  const wrR = Math.min(wrN, todayEntry.wr?.r || 0);
  const todayXp = calcDayXp(todayEntry);

  const logId = `${profileId}__${todayKey}`;

  return {
    slug,
    profileId,
    logId,
    todayKey,
    profilePayload: {
      uid: user.uid,
      studentSlug: slug,
      studentName,
      studentClass,
      roomCode,
      idiomsMastered,
      wfMastered,
      wrAttempted,
      wrCorrect,
      totalXp,
      streak,
      lastActiveDay,
      wfWrongRoots,
    },
    dailyPayload: {
      uid: user.uid,
      profileId,
      studentSlug: slug,
      studentName,
      studentClass,
      roomCode,
      day: todayKey,
      idN,
      idR,
      wfN,
      wfR,
      wrN,
      wrR,
      xp: todayXp,
    },
    hasTodayActivity: idN + wfN + wrN > 0,
  };
}

/**
 * Ghi tài liệu theo kiểu "tạo trước, nếu đã tồn tại thì cập nhật".
 * Lý do: với Rules hiện tại, updateDoc lên tài liệu CHƯA tồn tại sẽ bị
 * permission-denied (không phải not-found), nên không thể dùng
 * "update trước rồi create khi not-found".
 */
const knownExisting = new Set<string>();

async function upsertDoc(
  ref: DocumentReference,
  createData: Record<string, unknown>,
  updateData: Record<string, unknown>
): Promise<void> {
  if (!knownExisting.has(ref.path)) {
    try {
      await setDoc(ref, createData);
      knownExisting.add(ref.path);
      return;
    } catch (createErr) {
      // Tài liệu đã tồn tại -> rule create từ chối, chuyển sang update.
      console.warn("Create bị từ chối, thử update:", ref.path, createErr);
    }
  }
  await updateDoc(ref, updateData);
  knownExisting.add(ref.path);
}

let syncTimer: number | null = null;
let lastSyncHash = "";

export function scheduleStudentCloudSync(
  user: User | null,
  student: StudentProfile | null,
  immediate = false
): void {
  if (!user || !user.emailVerified || !student || !student.name.trim()) return;

  if (syncTimer !== null) {
    window.clearTimeout(syncTimer);
    syncTimer = null;
  }

  const runSync = async () => {
    const snap = buildStudentSyncSnapshot(user, student);
    const hash = JSON.stringify({
      p: snap.profilePayload,
      d: snap.dailyPayload,
      a: snap.hasTodayActivity,
    });
    if (!immediate && hash === lastSyncHash) return;

    const profileRef = doc(db, "studentProfiles", snap.profileId);
    try {
      await upsertDoc(
        profileRef,
        {
          ...snap.profilePayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        {
          studentName: snap.profilePayload.studentName,
          studentClass: snap.profilePayload.studentClass,
          roomCode: snap.profilePayload.roomCode,
          idiomsMastered: snap.profilePayload.idiomsMastered,
          wfMastered: snap.profilePayload.wfMastered,
          wrAttempted: snap.profilePayload.wrAttempted,
          wrCorrect: snap.profilePayload.wrCorrect,
          totalXp: snap.profilePayload.totalXp,
          streak: snap.profilePayload.streak,
          lastActiveDay: snap.profilePayload.lastActiveDay,
          wfWrongRoots: snap.profilePayload.wfWrongRoots,
          updatedAt: serverTimestamp(),
        }
      );
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `studentProfiles/${snap.profileId}`
      );
    }

    if (snap.hasTodayActivity) {
      const logRef = doc(db, "studentDailyLogs", snap.logId);
      try {
        await upsertDoc(
          logRef,
          {
            ...snap.dailyPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          {
            studentName: snap.dailyPayload.studentName,
            studentClass: snap.dailyPayload.studentClass,
            roomCode: snap.dailyPayload.roomCode,
            idN: snap.dailyPayload.idN,
            idR: snap.dailyPayload.idR,
            wfN: snap.dailyPayload.wfN,
            wfR: snap.dailyPayload.wfR,
            wrN: snap.dailyPayload.wrN,
            wrR: snap.dailyPayload.wrR,
            xp: snap.dailyPayload.xp,
            updatedAt: serverTimestamp(),
          }
        );
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `studentDailyLogs/${snap.logId}`
        );
      }
    }

    lastSyncHash = hash;
  };

  if (immediate) {
    runSync().catch((e) => console.error("Sync lỗi:", e));
  } else {
    syncTimer = window.setTimeout(() => {
      runSync().catch((e) => console.error("Sync lỗi:", e));
    }, 1500);
  }
}

export async function hydrateOwnLogsFromCloud(
  user: User,
  student: StudentProfile
): Promise<DailyLogMap> {
  const localKey = getLogKey(student.name);
  const localMap = readJson<DailyLogMap>(localKey, {});
  const profileId = `${user.uid}__${toStudentSlug(student.name)}`;

  try {
    const q = query(
      collection(db, "studentDailyLogs"),
      where("uid", "==", user.uid),
      limit(365)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return localMap;

    const merged: DailyLogMap = { ...localMap };
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      if (String(d.profileId || "") !== profileId) return;
      const dayKey = String(d.day || "");
      if (!dayKey) return;
      const cur = merged[dayKey] || {};
      const cloudIdN = Number(d.idN || 0);
      const cloudWfN = Number(d.wfN || 0);
      const cloudWrN = Number(d.wrN || 0);

      merged[dayKey] = {
        id:
          (cur.id?.n || 0) >= cloudIdN
            ? cur.id
            : { n: cloudIdN, r: Number(d.idR || 0) },
        wf:
          (cur.wf?.n || 0) >= cloudWfN
            ? cur.wf
            : { n: cloudWfN, r: Number(d.wfR || 0) },
        wr:
          (cur.wr?.n || 0) >= cloudWrN
            ? cur.wr
            : { n: cloudWrN, r: Number(d.wrR || 0) },
      };
    });

    writeJson(localKey, merged);
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "studentDailyLogs");
  }
}

export async function fetchTeacherTrackingData(sinceDay: string): Promise<{
  profiles: CloudStudentSummary[];
  logs: CloudDailyLogRecord[];
}> {
  let profiles: CloudStudentSummary[] = [];
  let logs: CloudDailyLogRecord[] = [];

  try {
    const profilesSnap = await getDocs(
      query(collection(db, "studentProfiles"), limit(250))
    );
    profiles = profilesSnap.docs.map((d) => {
      const data = d.data();
      return {
        profileId: d.id,
        uid: String(data.uid || ""),
        studentSlug: String(data.studentSlug || ""),
        studentName: String(data.studentName || ""),
        studentClass: String(data.studentClass || ""),
        roomCode: String(data.roomCode || "AL3-HSG"),
        idiomsMastered: Number(data.idiomsMastered || 0),
        wfMastered: Number(data.wfMastered || 0),
        wrAttempted: Number(data.wrAttempted || 0),
        wrCorrect: Number(data.wrCorrect || 0),
        totalXp: Number(data.totalXp || 0),
        streak: Number(data.streak || 0),
        lastActiveDay: String(data.lastActiveDay || ""),
        wfWrongRoots: Array.isArray(data.wfWrongRoots)
          ? data.wfWrongRoots.map(String)
          : [],
        updatedAtIso:
          data.updatedAt && typeof data.updatedAt.toDate === "function"
            ? data.updatedAt.toDate().toISOString()
            : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "studentProfiles");
  }

  try {
    const logsSnap = await getDocs(
      query(
        collection(db, "studentDailyLogs"),
        where("day", ">=", sinceDay),
        orderBy("day", "desc"),
        limit(1200)
      )
    );
    logs = logsSnap.docs.map((d) => {
      const data = d.data();
      return {
        logId: d.id,
        uid: String(data.uid || ""),
        profileId: String(data.profileId || ""),
        studentSlug: String(data.studentSlug || ""),
        studentName: String(data.studentName || ""),
        studentClass: String(data.studentClass || ""),
        roomCode: String(data.roomCode || "AL3-HSG"),
        day: String(data.day || ""),
        idN: Number(data.idN || 0),
        idR: Number(data.idR || 0),
        wfN: Number(data.wfN || 0),
        wfR: Number(data.wfR || 0),
        wrN: Number(data.wrN || 0),
        wrR: Number(data.wrR || 0),
        xp: Number(data.xp || 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "studentDailyLogs");
  }

  return { profiles, logs };
}

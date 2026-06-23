/**
 * Firestore data sync layer for ARIZE
 * Handles user progress, leaderboard, and workout history
 */
import { db, auth } from "./firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UserProfile {
  username: string;
  email: string;
  xp: number;
  level: number;
  currentDay: number;
  streak: number;
  bestStreak: number;
  completedDays: Record<string, boolean>;
  missedDays: Record<string, boolean>;
  startDate: string;
  updatedAt?: any;
  createdAt?: any;
}

export interface LeaderboardEntry {
  uid: string;
  username: string;
  xp: number;
  level: number;
  rank: string;
  streak: number;
}

export interface WorkoutHistoryEntry {
  globalDay: number;
  level: number;
  rank: string;
  isRest: boolean;
  xpGained: number;
  completedAt: any;
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export async function getUserProfile(): Promise<UserProfile | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (err) {
    console.error("getUserProfile error:", err);
    return null;
  }
}

export async function saveUserProfile(data: Partial<UserProfile>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await setDoc(
      doc(db, "users", user.uid),
      { ...data, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    console.error("saveUserProfile error:", err);
  }
}

export function subscribeToUserProfile(
  callback: (profile: UserProfile | null) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user) {
    callback(null);
    return () => {};
  }
  return onSnapshot(doc(db, "users", user.uid), (snap) => {
    callback(snap.exists() ? (snap.data() as UserProfile) : null);
  });
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

export async function getLeaderboard(topN = 50): Promise<LeaderboardEntry[]> {
  try {
    const q = query(
      collection(db, "users"),
      orderBy("xp", "desc"),
      limit(topN)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        username: data.username || "Unknown Hunter",
        xp: data.xp || 0,
        level: data.level || 1,
        rank: data.rank || "E",
        streak: data.streak || 0,
      };
    });
  } catch (err) {
    console.error("getLeaderboard error:", err);
    return [];
  }
}

// ─── Workout History ──────────────────────────────────────────────────────────

export async function logWorkoutCompletion(entry: Omit<WorkoutHistoryEntry, "completedAt">): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const historyRef = doc(
      collection(db, "users", user.uid, "workoutHistory")
    );
    await setDoc(historyRef, { ...entry, completedAt: serverTimestamp() });
  } catch (err) {
    console.error("logWorkoutCompletion error:", err);
  }
}

export async function getWorkoutHistory(limitN = 30): Promise<WorkoutHistoryEntry[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = query(
      collection(db, "users", user.uid, "workoutHistory"),
      orderBy("completedAt", "desc"),
      limit(limitN)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WorkoutHistoryEntry);
  } catch (err) {
    console.error("getWorkoutHistory error:", err);
    return [];
  }
}

// ─── Sync local storage → Firestore ─────────────────────────────────────────

/**
 * Merges local state into Firestore. Call on login and on save events.
 */
export async function syncLocalToFirestore(localData: Partial<UserProfile>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const existing = await getUserProfile();
    // Only sync if local XP is higher (prevents regression on multi-device)
    if (!existing || (localData.xp ?? 0) >= (existing.xp ?? 0)) {
      await saveUserProfile(localData);
    }
  } catch (err) {
    console.error("syncLocalToFirestore error:", err);
  }
}

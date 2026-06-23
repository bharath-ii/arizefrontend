/**
 * Arize API client — connects to the Go backend
 * Falls back gracefully to localStorage when backend is unavailable
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://arizebackend.vercel.app";

// ─── Token Management ─────────────────────────────────────────────────────────

import { auth } from "./firebase";

async function getToken(): Promise<string | null> {
  if (typeof window === "undefined" || !auth.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken();
  } catch (err) {
    return null;
  }
}

export function isLoggedIn(): boolean {
  return !!auth.currentUser;
}

// ─── HTTP Helpers ─────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    throw new Error("Session expired. Please login again.");
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Network error" }));
    throw new Error(err.error || "Request failed");
  }

  return response.json();
}

// Firebase handles auth and register directly. These functions can be removed
// or just return the current user if needed, but the actual auth happens in Firebase SDK.

// ─── Progress API ─────────────────────────────────────────────────────────────

export interface ProgressPayload {
  start_date: string;
  current_day: number;
  completed_days: Record<string, boolean>;
  missed_days: Record<string, boolean>;
  streak_current: number;
  streak_best: number;
  total_xp: number;
}

export async function getProgress(): Promise<ProgressPayload | null> {
  if (!isLoggedIn()) return null;
  return request<ProgressPayload>("/api/v1/user/progress");
}

export async function saveProgress(progress: ProgressPayload): Promise<void> {
  if (!isLoggedIn()) return;
  await request("/api/v1/user/progress", {
    method: "POST",
    body: JSON.stringify(progress),
  });
}

export async function completeDay(
  globalDay: number,
  level: number,
  rank: string,
  isRest: boolean,
  xpGained: number
): Promise<void> {
  if (!isLoggedIn()) return;
  await request("/api/v1/workout/complete", {
    method: "POST",
    body: JSON.stringify({ global_day: globalDay, level, rank, is_rest: isRest, xp_gained: xpGained }),
  });
}

// ─── Leaderboard API ──────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  rank: number;
  username: string;
  total_xp: number;
  current_level: number;
  current_rank: string;
  best_streak: number;
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!isLoggedIn()) return [];
  const data = await request<{ leaderboard: LeaderboardEntry[] }>("/api/v1/leaderboard");
  return data.leaderboard;
}

export async function getMyRank(): Promise<{ rank: number; total_xp: number } | null> {
  if (!isLoggedIn()) return null;
  return request("/api/v1/leaderboard/me");
}

// ─── Health check ─────────────────────────────────────────────────────────────

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/api/v1/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

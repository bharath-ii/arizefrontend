"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getUserProfile, saveUserProfile } from "@/lib/firestore";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const STORAGE_KEY = "arise_hunter_v2";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser && pathname !== "/login") {
        router.push("/login");
      } else if (currentUser && pathname === "/login") {
        router.push("/calories");
      }

      // On login, merge Firestore profile with local state
      if (currentUser) {
        try {
          const firestoreProfile = await getUserProfile();
          const localRaw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
          const local = localRaw ? JSON.parse(localRaw) : null;

          if (firestoreProfile) {
            // If Firestore has higher XP than local, sync Firestore → local
            if (!local || (firestoreProfile.xp ?? 0) > (local.totalXP ?? 0)) {
              const merged = {
                ...local,
                totalXP: firestoreProfile.xp,
                currentLevel: firestoreProfile.level,
                currentDay: firestoreProfile.currentDay,
                streak: firestoreProfile.streak,
                bestStreak: firestoreProfile.bestStreak,
                completedDays: firestoreProfile.completedDays || {},
                missedDays: firestoreProfile.missedDays || {},
                startDate: firestoreProfile.startDate,
              };
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } else if (local && (local.totalXP ?? 0) > (firestoreProfile.xp ?? 0)) {
              // Local is ahead — push local → Firestore
              await saveUserProfile({
                xp: local.totalXP || 0,
                level: local.currentLevel || 1,
                currentDay: local.currentDay || 1,
                streak: local.streak || 0,
                bestStreak: local.bestStreak || 0,
                completedDays: local.completedDays || {},
                missedDays: local.missedDays || {},
                startDate: local.startDate || new Date().toISOString(),
              });
            }
          } else if (local) {
            // First login — push local state to Firestore
            await saveUserProfile({
              username: currentUser.displayName || "Hunter",
              email: currentUser.email || "",
              xp: local.totalXP || 0,
              level: local.currentLevel || 1,
              currentDay: local.currentDay || 1,
              streak: local.streak || 0,
              bestStreak: local.bestStreak || 0,
              completedDays: local.completedDays || {},
              missedDays: local.missedDays || {},
              startDate: local.startDate || new Date().toISOString(),
            });
          }
        } catch (err) {
          console.error("Firestore sync error:", err);
        }
      }
    });

    return () => unsubscribe();
  }, [pathname, router]);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 16,
      }}>
        <div style={{
          width: 40, height: 40,
          border: "2px solid var(--border2)",
          borderTop: "2px solid var(--solo-blue)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }} />
        <div style={{ color: "var(--text-dim)", fontSize: 12, letterSpacing: 3, fontFamily: "var(--font-display)" }}>
          INITIALIZING SYSTEM...
        </div>
      </div>
    );
  }

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        {children}
      </div>
    </div>
  );
}

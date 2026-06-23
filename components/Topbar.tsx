"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { getRank, getDayEntry } from "@/lib/workout-plan";
import { Menu, Sun, Moon, Flame, User } from "lucide-react";
import { auth } from "@/lib/firebase";

const STORAGE_KEY = "arise_hunter_v2";

export default function Topbar() {
  const [state, setState] = useState<{ currentDay: number; streakCurrent: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState({ currentDay: parsed.currentDay || 1, streakCurrent: parsed.streakCurrent || 0 });
      } else {
        setState({ currentDay: 1, streakCurrent: 0 });
      }
    } catch {
      setState({ currentDay: 1, streakCurrent: 0 });
    }
  }, []);

  const dayEntry = state ? getDayEntry(state.currentDay) : null;
  const rankInfo = dayEntry ? getRank(dayEntry.level) : getRank(1);

  return (
    <header className="topbar">
      {/* Mobile menu toggle */}
      <button
        style={{ display: "none", background: "none", border: "none", color: "var(--text)" }}
        id="sidebar-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Menu size={20} />
      </button>

      {/* Page info */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          Day <span style={{ color: rankInfo.color }}>{state?.currentDay ?? "—"}</span> / 365
        </span>
      </div>

      {/* Right side */}
      <div className="topbar-right" style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            style={{
              background: "none", border: "none", color: "var(--text-muted)",
              fontSize: 20, cursor: "pointer", display: "flex", alignItems: "center"
            }}
            title="Toggle Light/Dark Mode"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        )}

        <div className="streak-badge">
          <Flame size={16} style={{ color: "var(--monarch-gold)" }} /> <span style={{ color: rankInfo.color, fontFamily: "var(--font-mono)" }}>
            {state?.streakCurrent ?? 0}
          </span>
        </div>
        <div className="rank-badge" style={{ borderColor: rankInfo.color, color: rankInfo.color, background: rankInfo.color + "18" }}>
          {rankInfo.rank}-RANK
        </div>
        <button onClick={() => auth.signOut()} style={{
          width: 34, height: 34, borderRadius: "50%",
          background: `linear-gradient(135deg, ${rankInfo.color}22, ${rankInfo.color}44)`,
          border: `2px solid ${rankInfo.color}66`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, cursor: "pointer", padding: 0, color: "inherit"
        }} title="Sign Out">
          <User size={18} />
        </button>
      </div>
    </header>
  );
}

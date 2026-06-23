"use client";
import { useState, useEffect } from "react";
import AdBanner from "@/components/AdBanner";
import { RANKS, getRank, getDayEntry, FULL_PLAN } from "@/lib/workout-plan";

const STORAGE_KEY = "arise_hunter_v2";

interface AppState {
  startDate: string;
  currentDay: number;
  completedDays: Record<string, boolean>;
  missedDays: Record<string, boolean>;
  streakCurrent: number;
  streakBest: number;
  totalXP: number;
}

function loadState(): AppState | null {
  try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch {}
  return null;
}

export default function HistoryPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); setState(loadState()); }, []);

  if (!mounted || !state) return null;

  const { completedDays, missedDays, currentDay } = state;

  const hovered = hoveredDay ? getDayEntry(hoveredDay) : null;
  const hoveredRank = hovered ? getRank(hovered.level) : null;

  const weeks: number[][] = [];
  for (let w = 0; w < 53; w++) {
    const week: number[] = [];
    for (let d = 0; d < 7; d++) {
      const day = w * 7 + d + 1;
      if (day <= 365) week.push(day);
    }
    if (week.length) weeks.push(week);
  }

  function getDayColor(day: number) {
    const entry = getDayEntry(day);
    if (!entry) return "var(--border)";
    const r = getRank(entry.level);
    if (completedDays[day]) return r.color;
    if (missedDays[day]) return "#ef444466";
    if (day === currentDay) return r.color + "55";
    if (day < currentDay) return "#1a1a2e";
    return "var(--bg3)";
  }

  const totalCompleted = Object.keys(completedDays).length;
  const totalMissed = Object.keys(missedDays).length;

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">TRAINING CALENDAR</h1>
      <p className="page-subtitle">Your 365-day journey, visualized.</p>

      {/* Stats row */}
      <div className="card-grid card-grid-4" style={{ marginBottom: 24 }}>
        {[
          { icon: "✓",  label: "Completed",  value: totalCompleted, color: "#4ade80" },
          { icon: "✗",  label: "Missed",     value: totalMissed,    color: totalMissed > 0 ? "#ef4444" : "var(--text-dim)" },
          { icon: "◈",  label: "Remaining",  value: 365 - currentDay + 1, color: "#38bdf8" },
          { icon: "🔥", label: "Day",         value: currentDay,     color: "#facc15" },
        ].map(s => (
          <div key={s.label} className="stat-box">
            <div className="stat-box-icon">{s.icon}</div>
            <div className="stat-box-value" style={{ color: s.color, fontSize: 28 }}>{s.value}</div>
            <div className="stat-box-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        {/* Legend */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
          {[
            { color: "#4ade80", label: "Completed" },
            { color: "#4ade8055", label: "Today" },
            { color: "#ef444466", label: "Missed" },
            { color: "#1a1a2e", label: "Past" },
            { color: "var(--bg3)", label: "Future" },
          ].map(l => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--text-muted)" }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>

        {/* Hover detail */}
        {hovered && (
          <div style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 14px", marginBottom: 16, border: `1px solid ${hoveredRank?.color}44` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 2 }}>DAY {hovered.globalDay} · LVL {hovered.level} · </span>
                <span style={{ fontSize: 11, color: hoveredRank?.color, letterSpacing: 2 }}>{hoveredRank?.rank}-RANK</span>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 3, fontStyle: "italic" }}>{hovered.title}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: completedDays[hoveredDay!] ? "#4ade80" : missedDays[hoveredDay!] ? "#ef4444" : "var(--text-muted)" }}>
                {completedDays[hoveredDay!] ? "✓ DONE" : missedDays[hoveredDay!] ? "✗ MISSED" : hoveredDay === currentDay ? "TODAY" : hoveredDay! < currentDay ? "SKIPPED" : "UPCOMING"}
              </div>
            </div>
            {hovered.isRest && <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>🌑 Rest Day</div>}
            {!hovered.isRest && hovered.workout[0] && (
              <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>
                {hovered.workout.slice(0, 3).map(e => `${e.name} ×${e.amount}${e.unit}`).join(" · ")}
              </div>
            )}
          </div>
        )}

        {/* Calendar grid */}
        <div style={{ overflowX: "auto" }}>
          {/* Month labels */}
          <div style={{ display: "flex", gap: 2, marginBottom: 6, paddingLeft: 20 }}>
            {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m) => (
              <div key={m} style={{ fontSize: 9, color: "var(--text-dim)", width: 26, flexShrink: 0 }}>{m}</div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            {/* Day labels */}
            <div style={{ display: "flex", flexDirection: "column", gap: 2, marginRight: 4 }}>
              {["S","M","T","W","T","F","S"].map((d, i) => (
                <div key={i} style={{ fontSize: 8, color: "var(--text-dim)", height: 12, lineHeight: "12px", width: 12, textAlign: "center" }}>{d}</div>
              ))}
            </div>
            {/* Weeks */}
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {week.map(day => (
                  <div key={day} className="heatmap-cell"
                    style={{ background: getDayColor(day) }}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rank legend */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="section-label">RANK COLORS</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {RANKS.map(r => (
            <div key={r.rank} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: r.color }}>
              <div style={{ width: 12, height: 12, borderRadius: 2, background: r.color, boxShadow: `0 0 6px ${r.color}` }} />
              {r.rank} (Lv.{r.min}–{r.max})
            </div>
          ))}
        </div>
      </div>

      {/* Missed days */}
      {Object.keys(missedDays).length > 0 && (
        <div className="card" style={{ borderColor: "#ef444433" }}>
          <div className="section-label" style={{ color: "#ef4444" }}>✗ MISSED DAYS</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {Object.keys(missedDays).sort((a,b)=>+a-+b).map(d => {
              const e = getDayEntry(+d);
              return (
                <span key={d} style={{ padding: "3px 10px", border: "1px solid #ef444433", borderRadius: 4, fontSize: 11, color: "#ef4444" }}>
                  Day {d} · Lv.{e?.level}
                </span>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-dim)" }}>Missed days don't stop you. Every day forward counts.</div>
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <AdBanner format="leaderboard" />
      </div>
    </main>
  );
}

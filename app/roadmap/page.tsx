"use client";
import { useState, useEffect } from "react";
import AdBanner from "@/components/AdBanner";
import { RANKS, getRank, getDayEntry, FULL_PLAN } from "@/lib/workout-plan";

const STORAGE_KEY = "arise_hunter_v2";

export default function RoadmapPage() {
  const [state, setState] = useState<any>(null);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
  }, []);

  if (!mounted) return null;

  const currentDay = state?.currentDay || 1;
  const completedDays = state?.completedDays || {};
  const currentEntry = getDayEntry(currentDay);
  const currentLevel = currentEntry?.level || 1;
  const selRank = getRank(selectedLevel);

  function getLevelStatus(lvl: number) {
    const days = FULL_PLAN.filter(d => d.level === lvl);
    const done = days.filter(d => completedDays[d.globalDay]).length;
    if (done === days.length) return "complete";
    if (lvl === currentLevel) return "active";
    if (lvl < currentLevel) return "partial";
    return "future";
  }

  const levelDays = FULL_PLAN.filter(d => d.level === selectedLevel);
  const levelRank = getRank(selectedLevel);

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">ROADMAP — 100 LEVELS</h1>
      <p className="page-subtitle">Your path from E-Rank to Shadow Monarch.</p>

      {/* 10×10 level grid */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="section-label">ALL LEVELS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6 }}>
          {Array.from({ length: 100 }, (_, i) => i + 1).map(lvl => {
            const r = getRank(lvl);
            const status = getLevelStatus(lvl);
            return (
              <button key={lvl} onClick={() => setSelectedLevel(lvl)} style={{
                aspectRatio: "1",
                border: `1px solid`,
                borderColor: status === "complete" ? r.color + "99" : status === "active" ? r.color : status === "partial" ? r.color + "55" : "var(--border)",
                background: status === "active" ? r.color + "22" : status === "complete" ? r.color + "14" : "transparent",
                borderRadius: 6,
                fontSize: 10,
                fontWeight: 900,
                fontFamily: "var(--font-mono)",
                color: status === "active" ? r.color : status === "complete" ? r.color + "cc" : status === "partial" ? r.color + "66" : "var(--text-dim)",
                cursor: "pointer",
                transition: "all 0.12s",
                boxShadow: status === "active" ? `0 0 10px ${r.glow}66` : selectedLevel === lvl ? `0 0 6px ${r.glow}44` : "none",
                transform: selectedLevel === lvl ? "scale(1.18)" : "scale(1)",
              }}>
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rank legend */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        {RANKS.map(r => (
          <div key={r.rank} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: r.color }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: r.color, boxShadow: `0 0 6px ${r.color}` }} />
            {r.rank} Lv.{r.min}–{r.max}
          </div>
        ))}
      </div>

      {/* Selected level detail */}
      <div className="card card-glow" style={{ borderColor: levelRank.color + "44" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div className="section-label">SELECTED LEVEL</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 52, fontWeight: 900, color: levelRank.color, lineHeight: 1, textShadow: `0 0 40px ${levelRank.glow}88` }}>
              {selectedLevel}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 14, color: levelRank.color, letterSpacing: 3, marginTop: 4 }}>
              {levelRank.rank}-RANK · {levelRank.label}
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4, fontStyle: "italic" }}>
              {FULL_PLAN.find(d => d.level === selectedLevel)?.title}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 4 }}>DAYS IN LEVEL</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 28, color: levelRank.color }}>{levelDays.length}</div>
            <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 8 }}>DAYS {levelDays[0]?.globalDay}–{levelDays[levelDays.length-1]?.globalDay}</div>
          </div>
        </div>

        {/* Workout for this level */}
        <div className="section-label">TRAINING EXERCISES</div>
        {levelDays[0] && !levelDays[0].isRest && levelDays[0].workout.map((ex, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 600 }}>{ex.name}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: levelRank.color, fontWeight: 700 }}>
              {ex.amount}<span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: 3 }}>{ex.unit}</span>
            </span>
          </div>
        ))}

        {/* Day list */}
        <div className="section-label" style={{ marginTop: 16 }}>DAYS</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {levelDays.map(d => (
            <div key={d.globalDay} style={{
              width: 32, height: 32, borderRadius: 6, border: `1px solid`,
              borderColor: completedDays[d.globalDay] ? levelRank.color : d.isRest ? levelRank.color + "33" : "var(--border2)",
              background: completedDays[d.globalDay] ? levelRank.color + "22" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700, fontFamily: "var(--font-mono)",
              color: completedDays[d.globalDay] ? levelRank.color : "var(--text-dim)",
            }}>
              {d.isRest ? "🌑" : d.globalDay}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <AdBanner format="leaderboard" />
      </div>
    </main>
  );
}

"use client";
import { useState } from "react";
import AIRepCounter from "@/components/AIRepCounter";
import AIChat from "@/components/AIChat";
import { RANKS, getRank } from "@/lib/workout-plan";
import { Bot, Zap, Camera, Bone, Target, Check, Star, Dumbbell, Lightbulb } from "lucide-react";

const STORAGE_KEY = "arise_hunter_v2";

function getCurrentRankColor(): string {
  if (typeof window === "undefined") return "#7b5cff";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const state = JSON.parse(raw);
      const day = Math.min(state.currentDay || 1, 365);
      const level = Math.ceil((day / 365) * 100);
      return getRank(level).color;
    }
  } catch {}
  return "#7b5cff";
}

interface SessionStats {
  exercise: string;
  reps: number;
  formScore: number;
  timestamp: Date;
}

export default function AITrainerPage() {
  const rankColor = getCurrentRankColor();
  const [sessions, setSessions] = useState<SessionStats[]>([]);
  const [currentSession, setCurrentSession] = useState<{ reps: number; formScore: number } | null>(null);

  function handleRepCounted(count: number, formScore: number) {
    setCurrentSession({ reps: count, formScore });
  }

  function logSession(exercise: string) {
    if (!currentSession) return;
    setSessions(prev => [{
      exercise,
      reps: currentSession.reps,
      formScore: currentSession.formScore,
      timestamp: new Date(),
    }, ...prev.slice(0, 9)]);
    setCurrentSession(null);
  }

  return (
    <main className="page-container">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <span style={{ color: "var(--text)" }}><Bot size={28} /></span>
          <h1 className="page-title" style={{ color: rankColor, marginBottom: 0 }}>AI TRAINER</h1>
        </div>
        <p className="page-subtitle">Real-time rep counting & form analysis — MediaPipe Pose AI</p>
      </div>

      {/* Info banner */}
      <div style={{ padding: "12px 16px", borderRadius: 8, background: rankColor + "0a", border: `1px solid ${rankColor}33`, marginBottom: 24, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ color: "var(--text)" }}><Zap size={16} /></span>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
          AI runs entirely on your device — no video is sent to any server. 
          Position yourself sideways to camera for best results.
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>
        {/* Main counter */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-glow" style={{ borderColor: rankColor + "44" }}>
            <div className="section-label" style={{ marginBottom: 16 }}>REP COUNTER — AI POWERED</div>
            <AIRepCounter rankColor={rankColor} onRepCounted={handleRepCounted} />
          </div>

          {/* How it works */}
          <div className="card">
            <div className="section-label">HOW IT WORKS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { icon: <Camera size={14} />, text: "Camera captures your movement" },
                { icon: <Bone size={14} />, text: "AI detects 33 body landmarks" },
                { icon: <Target size={14} />, text: "Joint angles measured per frame" },
                { icon: <Check size={14} />,  text: "Down→Up = +1 rep counted" },
                { icon: <Star size={14} />, text: "Form scored 0–100 per rep" },
              ].map(({ icon, text }, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Session history */}
          {sessions.length > 0 && (
            <div className="card">
              <div className="section-label">RECENT SESSIONS</div>
              {sessions.map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < sessions.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <div style={{ fontSize: 12, fontFamily: "var(--font-sub)", fontWeight: 600, color: "var(--text)" }}>
                      <Dumbbell size={12} style={{ display: "inline", marginBottom: -2, marginRight: 4 }} />
                      {s.exercise === "pushup" ? "Push-ups" : "Squats"}
                    </div>
                    <div style={{ fontSize: 10, color: "var(--text-dim)" }}>
                      {s.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 18, color: rankColor }}>{s.reps}</div>
                    <div style={{ fontSize: 10, color: "var(--text-dim)" }}>reps · {s.formScore}% form</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* XP note */}
          <div style={{ padding: "12px 14px", borderRadius: 8, background: "#c9a22712", border: "1px solid #c9a22733", fontSize: 12, color: "#c9a227" }}>
            <Lightbulb size={12} style={{ display: "inline", marginBottom: -2, marginRight: 4 }} /> Complete rep sessions to earn bonus XP. S-rank form (90%+) = 2x multiplier!
          </div>
        </div>

        {/* Right panel — AI Chat */}
        <div>
          <AIChat rankColor={rankColor} />
        </div>
      </div>
    </main>
  );
}

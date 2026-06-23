"use client";
import { useState, useEffect } from "react";
import AdBanner from "@/components/AdBanner";
import { RANKS, getRank, getDayEntry } from "@/lib/workout-plan";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  Flame, Zap, CheckCircle2, XCircle, Target, CalendarDays,
  Scale, Dumbbell, Expand, Activity, Shield, Ruler
} from "lucide-react";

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

interface Measurements {
  chest: number; shoulders: number; arms: number; waist: number; hips: number; thighs: number; calves: number;
  weight: number; date: string;
}

export default function ProfilePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [hunterName, setHunterName] = useState("Hunter");
  const [user, setUser] = useState<User | null>(null);
  const [measurements, setMeasurements] = useState<Measurements>({ chest: 0, shoulders: 0, arms: 0, waist: 0, hips: 0, thighs: 0, calves: 0, weight: 0, date: new Date().toISOString().slice(0, 10) });
  const [editMeas, setEditMeas] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
      const meas = localStorage.getItem("arize_measurements");
      if (meas) setMeasurements(JSON.parse(meas));
    } catch {}

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser?.displayName) {
        setHunterName(currentUser.displayName);
      } else {
        const name = localStorage.getItem("arize_hunter_name");
        if (name) setHunterName(name);
      }
    });

    return () => unsubscribe();
  }, []);

  if (!mounted || !state) return null;

  const { currentDay, completedDays, missedDays, streakCurrent, streakBest, totalXP } = state;
  const dayEntry = getDayEntry(currentDay);
  const rankInfo = dayEntry ? getRank(dayEntry.level) : RANKS[0];
  const totalCompleted = Object.keys(completedDays).length;
  const totalMissed = Object.keys(missedDays).length;
  const overallPct = Math.round((totalCompleted / 365) * 100);
  const completionRate = currentDay > 1 ? Math.round((totalCompleted / (currentDay - 1)) * 100) : 100;

  function saveName(name: string) {
    setHunterName(name);
    localStorage.setItem("arize_hunter_name", name);
  }

  function saveMeasurements() {
    localStorage.setItem("arize_measurements", JSON.stringify(measurements));
    setEditMeas(false);
  }

  function resetProgress() {
    const fresh: AppState = { startDate: new Date().toISOString().slice(0, 10), currentDay: 1, completedDays: {}, missedDays: {}, streakCurrent: 0, streakBest: 0, totalXP: 0 };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setShowReset(false);
  }

  const MEAS_FIELDS: { key: keyof Measurements; label: string; icon: React.ReactNode }[] = [
    { key: "weight",     label: "Weight (kg)",       icon: <Scale size={18} /> },
    { key: "chest",      label: "Chest (cm)",        icon: <Expand size={18} /> },
    { key: "shoulders",  label: "Shoulders (cm)",    icon: <Dumbbell size={18} /> },
    { key: "arms",       label: "Arms (cm)",         icon: <Activity size={18} /> },
    { key: "waist",      label: "Waist (cm)",        icon: <Ruler size={18} /> },
    { key: "hips",       label: "Hips (cm)",         icon: <Ruler size={18} /> },
    { key: "thighs",     label: "Thighs (cm)",       icon: <Activity size={18} /> },
    { key: "calves",     label: "Calves (cm)",       icon: <Activity size={18} /> },
  ];

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">HUNTER PROFILE</h1>
      <p className="page-subtitle">Your identity. Your journey. Your legacy.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Hunter card */}
          <div className="card card-glow" style={{ borderColor: rankInfo.color + "55", position: "relative", overflow: "hidden" }}>
            {/* Background rank watermark */}
            <div style={{ position: "absolute", right: -20, top: -20, fontSize: 150, opacity: 0.04, fontFamily: "var(--font-mono)", fontWeight: 900, color: rankInfo.color, userSelect: "none" }}>
              {rankInfo.rank}
            </div>

            <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20 }}>
              {/* Avatar */}
              <div style={{
                width: 72, height: 72,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${rankInfo.color}22, ${rankInfo.color}44)`,
                border: `3px solid ${rankInfo.color}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: `0 0 20px ${rankInfo.glow}66`,
                flexShrink: 0,
                overflow: "hidden"
              }}>
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Hunter Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <Shield size={32} color={rankInfo.color} />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: "var(--text-dim)", letterSpacing: 3, marginBottom: 4 }}>HUNTER NAME</div>
                <input
                  style={{ background: "transparent", border: "none", outline: "none", fontSize: 22, fontWeight: 700, fontFamily: "var(--font-display)", color: rankInfo.color, letterSpacing: 2, width: "100%" }}
                  value={hunterName}
                  onChange={(e) => saveName(e.target.value)}
                  placeholder="Enter name..."
                />
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{user?.email || "Unregistered Hunter"}</div>
              </div>
            </div>

            {/* Rank + Level */}
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, border: `2px solid ${rankInfo.color}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 900, color: rankInfo.color, boxShadow: `0 0 20px ${rankInfo.glow}66`, background: rankInfo.color + "18" }}>
                {rankInfo.rank}
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 28, fontWeight: 900, color: rankInfo.color, lineHeight: 1 }}>Lv.{dayEntry?.level}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{rankInfo.label}</div>
              </div>
              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--text-dim)" }}>TOTAL XP</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: "#facc15" }}>{totalXP.toLocaleString()}</div>
              </div>
            </div>

            {/* Overall bar */}
            <div style={{ marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 1 }}>365-DAY JOURNEY</span>
              <span style={{ fontSize: 11, color: rankInfo.color, fontFamily: "var(--font-mono)" }}>{overallPct}%</span>
            </div>
            <div className="bar-bg" style={{ height: 8 }}>
              <div className="bar-fill" style={{ width: `${overallPct}%`, background: `linear-gradient(90deg, ${RANKS[0].color}44, ${rankInfo.color})` }} />
            </div>

            {/* Title */}
            <div style={{ marginTop: 12, fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>
              "{dayEntry?.title}"
            </div>
          </div>

          {/* Stats */}
          <div className="card">
            <div className="section-label">BATTLE STATS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Current Streak",   value: `${streakCurrent} days`,   icon: <Flame size={20} />, color: "#fb923c" },
                { label: "Best Streak",      value: `${streakBest} days`,      icon: <Zap size={20} />, color: "#facc15" },
                { label: "Days Completed",   value: `${totalCompleted} / 365`, icon: <CheckCircle2 size={20} />,  color: "#4ade80" },
                { label: "Days Missed",      value: `${totalMissed}`,          icon: <XCircle size={20} />,  color: totalMissed > 0 ? "#ef4444" : "var(--text-dim)" },
                { label: "Completion Rate",  value: `${completionRate}%`,      icon: <Target size={20} />,  color: rankInfo.color },
                { label: "Days Remaining",   value: `${365 - currentDay + 1}`, icon: <CalendarDays size={20} />,  color: "#38bdf8" },
              ].map(s => (
                <div key={s.label} style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 14px" }}>
                  <div style={{ color: s.color, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 10, letterSpacing: 1, color: "var(--text-dim)", marginTop: 2 }}>{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Danger zone */}
          <div className="card" style={{ borderColor: "#ef444433" }}>
            <div className="section-label" style={{ color: "#ef4444" }}>DANGER ZONE</div>
            {!showReset ? (
              <button className="btn btn-ghost" style={{ borderColor: "#ef444444", color: "#ef4444" }} onClick={() => setShowReset(true)}>
                ⚠ Reset All Progress
              </button>
            ) : (
              <div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 12 }}>
                  This will erase all 365 days of progress. Are you sure?
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-danger" onClick={resetProgress}>✓ Yes, Reset Everything</button>
                  <button className="btn btn-ghost" onClick={() => setShowReset(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right — measurements */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="section-label" style={{ marginBottom: 0 }}>BODY MEASUREMENTS</div>
              <button className="btn btn-sm btn-ghost" onClick={() => setEditMeas(!editMeas)}>
                {editMeas ? "Cancel" : "✏ Edit"}
              </button>
            </div>

            {MEAS_FIELDS.map(f => (
              <div key={f.key} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: rankInfo.color }}>{f.icon}</span>
                <span style={{ flex: 1, fontSize: 13, color: "var(--text-muted)" }}>{f.label}</span>
                {editMeas ? (
                  <input type="number" className="input-field" value={measurements[f.key] as number} min={0} max={999}
                    onChange={(e) => setMeasurements(m => ({ ...m, [f.key]: +e.target.value }))}
                    style={{ width: 90, textAlign: "right" }} />
                ) : (
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: rankInfo.color }}>
                    {(measurements[f.key] as number) || "—"}
                  </span>
                )}
              </div>
            ))}

            {editMeas && (
              <button className="btn btn-primary btn-full" style={{ marginTop: 14, borderColor: "#4ade80", color: "#4ade80", background: "#4ade8022" }}
                onClick={saveMeasurements}>
                ✓ Save Measurements
              </button>
            )}
          </div>

          {/* Rank milestones */}
          <div className="card">
            <div className="section-label">RANK MILESTONES</div>
            {RANKS.map(r => {
              const isCurrent = r.rank === rankInfo.rank;
              const isPast = (dayEntry?.level || 1) > r.max;
              const progress = isPast ? 100 : isCurrent ? Math.round(((dayEntry?.level || 1) - r.min) / (r.max - r.min) * 100) : 0;
              return (
                <div key={r.rank} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ width: 24, height: 24, border: `1px solid ${r.color}`, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: r.color, background: isCurrent ? r.color + "22" : "transparent" }}>
                        {r.rank}
                      </div>
                      <span style={{ fontSize: 12, color: isCurrent ? r.color : "var(--text-muted)", fontWeight: isCurrent ? 700 : 400 }}>{r.label}</span>
                    </div>
                    <span style={{ fontSize: 11, color: r.color, fontFamily: "var(--font-mono)" }}>{progress}%</span>
                  </div>
                  <div className="bar-bg" style={{ height: 4 }}>
                    <div className="bar-fill" style={{ width: `${progress}%`, background: r.color, boxShadow: `0 0 6px ${r.glow}` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <AdBanner format="rectangle" />
        </div>
      </div>
    </main>
  );
}

"use client";
import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import AdBanner from "@/components/AdBanner";
import { RANKS, getRank, getDayEntry, FULL_PLAN, generateFullPlan, type DayEntry } from "@/lib/workout-plan";
import { Target, Flame, Zap, Check, X, Moon, Map } from "lucide-react";

// R3F components — dynamically imported to avoid SSR issues
const HeroScene       = lazy(() => import("@/components/three/HeroScene"));
const LevelUpExplosion = lazy(() => import("@/components/three/LevelUpExplosion"));

const STORAGE_KEY = "arise_hunter_v2";

function loadState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}
function saveState(state: AppState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

interface AppState {
  startDate: string;
  currentDay: number;
  completedDays: Record<string, boolean>;
  missedDays: Record<string, boolean>;
  streakCurrent: number;
  streakBest: number;
  totalXP: number;
}

function initState(): AppState {
  const saved = loadState();
  if (saved) return saved;
  return {
    startDate: new Date().toISOString().slice(0, 10),
    currentDay: 1,
    completedDays: {},
    missedDays: {},
    streakCurrent: 0,
    streakBest: 0,
    totalXP: 0,
  };
}

export default function DashboardPage() {
  const [state, setState] = useState<AppState>(initState);
  const [checkedEx, setCheckedEx] = useState<Record<number, boolean>>({});
  const [levelUpAnim, setLevelUpAnim] = useState<{ rankInfo: typeof RANKS[0]; level: number; isRankUp: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (mounted) saveState(state); }, [state, mounted]);

  const { currentDay, completedDays, missedDays, streakCurrent, streakBest, totalXP } = state;
  const dayEntry = getDayEntry(currentDay);
  const rankInfo = dayEntry ? getRank(dayEntry.level) : RANKS[0];
  const allChecked = dayEntry && !dayEntry.isRest && dayEntry.workout.every((_, i) => checkedEx[i]);
  const totalCompleted = Object.keys(completedDays).length;
  const totalMissed = Object.keys(missedDays).length;
  const overallPct = Math.round((totalCompleted / 365) * 100);
  const levelPct = dayEntry ? Math.round(((dayEntry.dayInLevel - 1) / dayEntry.totalDaysInLevel) * 100) : 0;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function toggleEx(i: number) {
    if (completedDays[currentDay]) return;
    setCheckedEx(p => ({ ...p, [i]: !p[i] }));
  }

  function completeDay() {
    if (completedDays[currentDay] || !dayEntry) return;
    const xpGain = dayEntry.isRest ? 50 : 100 + dayEntry.level * 5;
    const newStreak = streakCurrent + 1;
    const nextDay = currentDay + 1;
    const nextEntry = getDayEntry(nextDay);
    const levelUp = nextEntry && nextEntry.level > dayEntry.level;

    setState(s => ({
      ...s,
      completedDays: { ...s.completedDays, [currentDay]: true },
      currentDay: Math.min(nextDay, 365),
      streakCurrent: newStreak,
      streakBest: Math.max(newStreak, s.streakBest),
      totalXP: s.totalXP + xpGain,
    }));
    setCheckedEx({});

    if (levelUp && nextEntry) {
      const nextRank = getRank(nextEntry.level);
      const prevRank = getRank(dayEntry.level);
      setLevelUpAnim({ rankInfo: nextRank, level: nextEntry.level, isRankUp: nextRank.rank !== prevRank.rank });
      setTimeout(() => setLevelUpAnim(null), 2200);
    } else {
      showToast(dayEntry.isRest ? "✦ Rest day logged. Recovery is power." : `+${xpGain} XP — Day ${currentDay} conquered.`);
    }
  }

  if (!mounted) return null;

  const completionRate = currentDay > 1 ? Math.round((totalCompleted / (currentDay - 1)) * 100) : 100;

  return (
    <main className="page-container">
      {/* 3D Hero Canvas - full-bleed behind hero */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", opacity: 0.6 }}>
        <Suspense fallback={null}>
          <HeroScene rankColor={rankInfo.color} />
        </Suspense>
      </div>

      {/* Level-up overlay with 3D explosion */}
      {levelUpAnim && (
        <div className="overlay" style={{ position: "fixed" }}>
          <Suspense fallback={null}>
            <LevelUpExplosion rankColor={levelUpAnim.rankInfo.color} visible />
          </Suspense>
          <div style={{ animation: "levelFlash 2.2s ease forwards", textAlign: "center", position: "relative", zIndex: 10 }}>
            {levelUpAnim.isRankUp && (
              <div style={{ fontSize: 11, letterSpacing: 6, color: levelUpAnim.rankInfo.color, marginBottom: 8, animation: "pulse 0.4s infinite" }}>
                ◈ RANK UP ◈
              </div>
            )}
            <div style={{ fontSize: 11, letterSpacing: 5, color: "var(--text-dim)", marginBottom: 4 }}>
              {levelUpAnim.isRankUp ? "NEW RANK ACHIEVED" : "LEVEL UP"}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 100, fontWeight: 900, color: levelUpAnim.rankInfo.color, textShadow: `0 0 80px ${levelUpAnim.rankInfo.glow}`, lineHeight: 1 }}>
              {levelUpAnim.level}
            </div>
            {levelUpAnim.isRankUp && (
              <div style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 900, border: `2px solid ${levelUpAnim.rankInfo.color}`, color: levelUpAnim.rankInfo.color, letterSpacing: 6, padding: "10px 28px", display: "inline-block", marginTop: 16, boxShadow: `0 0 60px ${levelUpAnim.rankInfo.glow}` }}>
                {levelUpAnim.rankInfo.rank}-RANK
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Top Ad */}
      <div style={{ marginBottom: 24 }}>
        <AdBanner format="leaderboard" />
      </div>

      {/* Hero stats */}
      <div style={{ marginBottom: 8 }}>
        <h1 className="page-title" style={{ color: rankInfo.color }}>ARISE — HUNTER DASHBOARD</h1>
        <p className="page-subtitle">{dayEntry?.title} · {rankInfo.label} · {rankInfo.desc}</p>
      </div>

      {/* Rank glow overlay */}
      <div className="rank-glow-bg" style={{ background: `radial-gradient(ellipse 80% 40% at 50% 0%, ${rankInfo.color}22 0%, transparent 70%)`, zIndex: 1 }} />

      {/* Stats grid */}
      <div className="card-grid card-grid-4" style={{ marginBottom: 20 }}>
        {[
          { icon: <Target size={18} />, label: "Level",      value: `Lv.${dayEntry?.level ?? 1}`, color: rankInfo.color },
          { icon: <Flame size={18} />, label: "Streak",     value: `${streakCurrent}d`,          color: "#fb923c" },
          { icon: <Zap size={18} />, label: "Total XP",   value: totalXP.toLocaleString(),      color: "#facc15" },
          { icon: <Check size={18} />,  label: "Completion", value: `${overallPct}%`,             color: "#4ade80" },
        ].map((s) => (
          <div key={s.label} className="stat-box">
            <div className="stat-box-icon">{s.icon}</div>
            <div className="stat-box-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-box-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>
        {/* Today's Quest */}
        <div>
          <div className="card card-glow" style={{ borderColor: rankInfo.color + "44", marginBottom: 16 }}>
            {/* Level header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div className="section-label">CURRENT LEVEL</div>
                <div className="level-number" style={{ color: rankInfo.color, textShadow: `0 0 60px ${rankInfo.glow}88` }}>
                  {dayEntry?.level}
                </div>
                <div className="rank-label">{rankInfo.rank}-RANK · {rankInfo.label}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="section-label">TODAY'S QUEST</div>
                <div style={{ fontSize: 15, color: "var(--text-muted)", fontStyle: "italic", maxWidth: 180, textAlign: "right", marginTop: 6, lineHeight: 1.5 }}>
                  {dayEntry?.title}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 8 }}>
                  Day {dayEntry?.dayInLevel}/{dayEntry?.totalDaysInLevel} in level
                </div>
              </div>
            </div>

            {/* Level progress bar */}
            <div style={{ marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 1 }}>LEVEL PROGRESS</span>
              <span style={{ fontSize: 11, color: rankInfo.color, fontFamily: "var(--font-mono)" }}>{levelPct}%</span>
            </div>
            <div className="bar-bg">
              <div className="bar-fill" style={{ width: `${levelPct}%`, background: `linear-gradient(90deg, ${rankInfo.color}66, ${rankInfo.color})` }} />
            </div>
          </div>

          {/* Exercise list or Rest */}
          {dayEntry?.isRest ? (
            <div className="card" style={{ textAlign: "center", padding: "36px 24px" }}>
              <div style={{ opacity: 0.5, marginBottom: 16, display: "flex", justifyContent: "center" }}><Moon size={50} /></div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 20, letterSpacing: 4, color: rankInfo.color, fontWeight: 700, marginBottom: 12 }}>REST & RECOVER</div>
              <div style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.8, marginBottom: 8 }}>
                The Shadow Monarch does not rush.<br />Recovery is where power is forged.
              </div>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 24 }}>
                💧 Hydrate · 😴 Sleep 8hrs · 🧘 Light stretching
              </div>
              {!completedDays[currentDay] ? (
                <button className="btn btn-primary btn-lg" onClick={completeDay}
                  style={{ borderColor: rankInfo.color, color: rankInfo.color, background: rankInfo.color + "18" }}>
                  ✓ LOG REST DAY
                </button>
              ) : (
                <div style={{ fontSize: 14, letterSpacing: 4, color: rankInfo.color }}>✦ REST LOGGED ✦</div>
              )}
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
                <div className="section-label" style={{ marginBottom: 0 }}>DAILY TRAINING QUEST</div>
              </div>
              {dayEntry?.workout.map((ex, i) => (
                <div key={i} className={`ex-row ${checkedEx[i] ? "checked" : ""}`}
                  style={{ borderColor: checkedEx[i] ? rankInfo.color + "44" : undefined }}
                  onClick={() => toggleEx(i)}>
                  <div className={`ex-checkbox ${checkedEx[i] ? "checked" : ""}`}
                    style={{ borderColor: checkedEx[i] ? rankInfo.color : undefined, background: checkedEx[i] ? rankInfo.color : undefined }}>
                    {checkedEx[i] && <span style={{ color: "#000", fontSize: 12, fontWeight: 900 }}>✓</span>}
                  </div>
                  <div className="ex-name" style={{ color: checkedEx[i] ? "var(--text)" : "var(--text-muted)" }}>{ex.name}</div>
                  <div className="ex-amount" style={{ color: checkedEx[i] ? rankInfo.color : "var(--text-dim)", textShadow: checkedEx[i] ? `0 0 12px ${rankInfo.glow}` : "none" }}>
                    {ex.amount}<span className="ex-unit">{ex.unit}</span>
                  </div>
                </div>
              ))}
              <div style={{ padding: "16px 18px" }}>
                {/* Dot progress */}
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 16 }}>
                  {dayEntry?.workout.map((_, i) => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: checkedEx[i] ? rankInfo.color : "var(--border2)", boxShadow: checkedEx[i] ? `0 0 8px ${rankInfo.glow}` : "none", transition: "all 0.2s" }} />
                  ))}
                </div>
                {!completedDays[currentDay] ? (
                  <button
                    className={`btn btn-primary btn-full btn-lg`}
                    disabled={!allChecked}
                    onClick={allChecked ? completeDay : undefined}
                    style={{ borderColor: allChecked ? rankInfo.color : "var(--border2)", color: allChecked ? rankInfo.color : "var(--text-dim)", background: allChecked ? rankInfo.color + "18" : "transparent", boxShadow: allChecked ? `0 0 30px ${rankInfo.glow}44` : "none" }}>
                    {allChecked ? "⚡ COMPLETE TRAINING" : `${Object.values(checkedEx).filter(Boolean).length} / ${dayEntry?.workout.length ?? 0} done`}
                  </button>
                ) : (
                  <div style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: 4, color: rankInfo.color, padding: 12 }}>
                    ✦ QUEST COMPLETE — DAY {currentDay} ✦
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Journey progress */}
          <div className="card">
            <div className="section-label">365-DAY JOURNEY</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Day {currentDay} of 365</span>
              <span style={{ fontSize: 13, color: rankInfo.color, fontFamily: "var(--font-mono)" }}>{overallPct}%</span>
            </div>
            <div className="bar-bg" style={{ height: 8 }}>
              <div className="bar-fill" style={{ width: `${overallPct}%`, background: `linear-gradient(90deg, ${RANKS[0].color}44, ${rankInfo.color})` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, color: "var(--text-dim)" }}>
              <span>E</span><span style={{ color: "#e879f9" }}>SS</span>
            </div>
          </div>

          {/* Quick stats */}
          <div className="card">
            <div className="section-label">HUNTER STATS</div>
            {[
              { label: "Best Streak",     value: `${streakBest}d`,                icon: <Zap size={14} />, color: "#facc15" },
              { label: "Days Done",       value: `${totalCompleted} / 365`,        icon: <Check size={14} />,  color: "#4ade80" },
              { label: "Days Missed",     value: `${totalMissed}`,                  icon: <X size={14} />,  color: totalMissed > 0 ? "#ef4444" : "var(--text-dim)" },
              { label: "Completion Rate", value: `${completionRate}%`,             icon: <Map size={14} />,  color: rankInfo.color },
            ].map((s) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 14 }}>{s.icon}</span>
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{s.label}</span>
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Rank progression */}
          <div className="card">
            <div className="section-label">RANK ROAD</div>
            {RANKS.map((r) => {
              const isCurrent = r.rank === rankInfo.rank;
              const isPast = (dayEntry?.level ?? 1) > r.max;
              return (
                <div key={r.rank} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid var(--border)", opacity: isPast ? 0.4 : 1 }}>
                  <div style={{ width: 30, height: 30, border: `2px solid ${r.color}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: r.color, fontFamily: "var(--font-mono)", boxShadow: isCurrent ? `0 0 14px ${r.glow}88` : "none", background: isCurrent ? r.color + "22" : "transparent", flexShrink: 0 }}>
                    {r.rank}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: isCurrent ? r.color : "var(--text-muted)" }}>{r.label}</div>
                    <div style={{ fontSize: 10, color: "var(--text-dim)" }}>Lv.{r.min}–{r.max}</div>
                  </div>
                  {isPast && <span style={{ color: r.color, display: 'flex', alignItems: 'center' }}><Check size={12} /></span>}
                  {isCurrent && <span style={{ fontSize: 9, color: r.color, letterSpacing: 2, animation: "pulse 1.5s infinite" }}>NOW</span>}
                </div>
              );
            })}
          </div>

          {/* Rectangle ad */}
          <AdBanner format="rectangle" />
        </div>
      </div>
    </main>
  );
}

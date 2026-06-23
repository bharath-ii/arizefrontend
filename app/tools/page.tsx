"use client";
import { useState, useEffect, useRef } from "react";
import AdBanner from "@/components/AdBanner";
import { calc1RM, get1RMTable, calcPlates, calcMacros, calcTDEE } from "@/lib/calculations";

// ─── REST TIMER ───────────────────────────────────────────────────────────────
function RestTimer() {
  const [duration, setDuration] = useState(90);
  const [timeLeft, setTimeLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { setRunning(false); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, timeLeft]);

  function start() { setTimeLeft(duration); setRunning(true); }
  function pause() { setRunning(false); }
  function reset() { setRunning(false); setTimeLeft(duration); }

  const pct = timeLeft / duration;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference * (1 - pct);
  const color = pct > 0.5 ? "#4ade80" : pct > 0.25 ? "#facc15" : "#fb923c";
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <div className="card" style={{ textAlign: "center" }}>
      <div className="section-label">REST TIMER</div>
      {/* SVG ring */}
      <div style={{ position: "relative", width: 220, height: 220, margin: "0 auto 20px" }}>
        <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="110" cy="110" r="90" fill="none" stroke="var(--border2)" strokeWidth="10" />
          <circle cx="110" cy="110" r="90" fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 52, fontWeight: 900, color, lineHeight: 1 }}>
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          {timeLeft === 0 && <div style={{ fontSize: 12, letterSpacing: 3, color: "#4ade80", marginTop: 4 }}>REST DONE!</div>}
        </div>
      </div>

      {/* Preset buttons */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}>
        {[30, 60, 90, 120, 180, 300].map(s => (
          <button key={s} className={`btn btn-sm ${duration === s ? "btn-primary" : "btn-ghost"}`}
            style={duration === s ? { borderColor: color, color, background: color + "22" } : {}}
            onClick={() => { setDuration(s); setTimeLeft(s); setRunning(false); }}>
            {s < 60 ? `${s}s` : `${s / 60}m`}
          </button>
        ))}
      </div>

      {/* Custom duration */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}>
        <input type="number" className="input-field" value={duration} min={5} max={600}
          onChange={(e) => { setDuration(+e.target.value); setTimeLeft(+e.target.value); setRunning(false); }}
          style={{ width: 100, textAlign: "center" }} />
        <span style={{ fontSize: 13, color: "var(--text-muted)", alignSelf: "center" }}>seconds</span>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        {!running
          ? <button className="btn btn-primary btn-lg" onClick={start} style={{ borderColor: color, color, background: color + "22" }}>▶ START</button>
          : <button className="btn btn-primary btn-lg" onClick={pause} style={{ borderColor: "#facc15", color: "#facc15", background: "#facc1522" }}>⏸ PAUSE</button>
        }
        <button className="btn btn-ghost" onClick={reset}>↺ RESET</button>
      </div>
    </div>
  );
}

// ─── 1RM CALCULATOR ───────────────────────────────────────────────────────────
function OneRMCalc() {
  const [weight, setWeight] = useState(100);
  const [reps, setReps] = useState(5);
  const oneRM = calc1RM(weight, reps);
  const table = get1RMTable(oneRM);

  return (
    <div className="card">
      <div className="section-label">1 REP MAX CALCULATOR</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div className="input-group">
          <label className="input-label">Weight (kg)</label>
          <input type="number" className="input-field" value={weight} min={1} max={1000} onChange={(e) => setWeight(+e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Reps</label>
          <input type="number" className="input-field" value={reps} min={1} max={30} onChange={(e) => setReps(+e.target.value)} />
        </div>
      </div>
      <div style={{ textAlign: "center", marginBottom: 16, padding: "14px", background: "var(--surface2)", borderRadius: 8, border: "1px solid #a78bfa44" }}>
        <div style={{ fontSize: 11, letterSpacing: 3, color: "var(--text-dim)", marginBottom: 4 }}>ESTIMATED 1RM</div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 48, fontWeight: 900, color: "#a78bfa", lineHeight: 1 }}>
          {oneRM} <span style={{ fontSize: 18 }}>kg</span>
        </div>
      </div>
      {/* Percentage table */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
        {table.map(row => (
          <div key={row.pct} style={{ background: "var(--bg3)", borderRadius: 6, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 2 }}>{row.pct}%</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: "#a78bfa" }}>{row.weight}kg</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>×{row.reps}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PLATE CALCULATOR ─────────────────────────────────────────────────────────
function PlateCalc() {
  const [target, setTarget] = useState(100);
  const [bar, setBar] = useState(20);
  const PLATE_COLORS: Record<number, string> = {
    25: "#ef4444", 20: "#3b82f6", 15: "#facc15", 10: "#22c55e",
    5: "#fff", 2.5: "#a78bfa", 1.25: "#94a3b8"
  };
  const result = calcPlates(target, bar);

  return (
    <div className="card">
      <div className="section-label">PLATE CALCULATOR</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div className="input-group">
          <label className="input-label">Target (kg)</label>
          <input type="number" className="input-field" value={target} min={bar} max={1000} step={2.5} onChange={(e) => setTarget(+e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Bar (kg)</label>
          <select className="select-field" value={bar} onChange={(e) => setBar(+e.target.value)}>
            <option value={20}>Olympic 20kg</option>
            <option value={15}>15kg</option>
            <option value={10}>10kg</option>
            <option value={7.5}>EZ 7.5kg</option>
          </select>
        </div>
      </div>
      {result.valid ? (
        <div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>
            Each side needs: <span style={{ color: "#4ade80", fontWeight: 700 }}>{result.perSide}kg</span>
          </div>
          {/* Visual barbell */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, marginBottom: 16 }}>
            {/* Plates left (reversed) */}
            {[...result.plates].reverse().map((p, i) => (
              <div key={i} style={{
                height: p >= 20 ? 60 : p >= 10 ? 50 : p >= 5 ? 40 : 30,
                width: p >= 20 ? 18 : p >= 5 ? 14 : 10,
                background: PLATE_COLORS[p] || "#888",
                borderRadius: 3,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 8, fontWeight: 700, color: "#000",
                writingMode: "vertical-lr",
                boxShadow: `0 0 8px ${PLATE_COLORS[p]}66`,
              }}>{p}</div>
            ))}
            {/* Bar */}
            <div style={{ width: 60, height: 12, background: "#4a5568", borderRadius: 3 }} />
            {/* Plates right */}
            {result.plates.map((p, i) => (
              <div key={i} style={{
                height: p >= 20 ? 60 : p >= 10 ? 50 : p >= 5 ? 40 : 30,
                width: p >= 20 ? 18 : p >= 5 ? 14 : 10,
                background: PLATE_COLORS[p] || "#888",
                borderRadius: 3,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 8, fontWeight: 700, color: "#000",
                writingMode: "vertical-lr",
                boxShadow: `0 0 8px ${PLATE_COLORS[p]}66`,
              }}>{p}</div>
            ))}
          </div>
          {/* Plate list */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {result.plates.map((p, i) => (
              <span key={i} style={{ padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 700, background: PLATE_COLORS[p] + "33", color: PLATE_COLORS[p], border: `1px solid ${PLATE_COLORS[p]}66` }}>
                {p}kg
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ color: "#ef4444", fontSize: 13 }}>Target must be greater than bar weight</div>
      )}
    </div>
  );
}

// ─── MACRO CALCULATOR ─────────────────────────────────────────────────────────
function MacroCalc() {
  const [gender, setGender] = useState<"male"|"female">("male");
  const [weight, setWeight] = useState(80);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [activity, setActivity] = useState<"sedentary"|"light"|"moderate"|"active"|"very_active">("moderate");
  const [goal, setGoal] = useState<"cut"|"maintain"|"bulk">("maintain");

  const { bmr, tdee } = calcTDEE(gender, weight, height, age, activity);
  const macros = calcMacros(tdee, goal, weight);
  const GOAL_COLOR = { cut: "#38bdf8", maintain: "#4ade80", bulk: "#facc15" };

  return (
    <div className="card">
      <div className="section-label">MACRO CALCULATOR</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <div className="input-group">
          <label className="input-label">Gender</label>
          <select className="select-field" value={gender} onChange={(e) => setGender(e.target.value as "male"|"female")}>
            <option value="male">♂ Male</option>
            <option value="female">♀ Female</option>
          </select>
        </div>
        <div className="input-group">
          <label className="input-label">Age</label>
          <input type="number" className="input-field" value={age} min={10} max={100} onChange={(e) => setAge(+e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Weight (kg)</label>
          <input type="number" className="input-field" value={weight} min={30} max={300} onChange={(e) => setWeight(+e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Height (cm)</label>
          <input type="number" className="input-field" value={height} min={100} max={250} onChange={(e) => setHeight(+e.target.value)} />
        </div>
        <div className="input-group" style={{ gridColumn: "1/-1" }}>
          <label className="input-label">Activity Level</label>
          <select className="select-field" value={activity} onChange={(e) => setActivity(e.target.value as typeof activity)}>
            <option value="sedentary">Sedentary</option>
            <option value="light">Light (1-3x/week)</option>
            <option value="moderate">Moderate (3-5x/week)</option>
            <option value="active">Active (6-7x/week)</option>
            <option value="very_active">Very Active (2x/day)</option>
          </select>
        </div>
      </div>

      {/* Goal selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["cut", "maintain", "bulk"] as const).map(g => (
          <button key={g} className={`btn ${goal === g ? "btn-primary" : "btn-ghost"}`} style={{ flex: 1, ...(goal === g ? { borderColor: GOAL_COLOR[g], color: GOAL_COLOR[g], background: GOAL_COLOR[g] + "22" } : {}) }}
            onClick={() => setGoal(g)}>
            {g === "cut" ? "✂ CUT" : g === "maintain" ? "⚖ MAINTAIN" : "📈 BULK"}
          </button>
        ))}
      </div>

      {/* Results */}
      <div style={{ background: "var(--surface2)", borderRadius: 10, padding: "16px", border: `1px solid ${GOAL_COLOR[goal]}44` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>BMR: <span style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>{bmr} kcal</span></div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>TDEE: <span style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>{tdee} kcal</span></div>
        </div>
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 42, fontWeight: 900, color: GOAL_COLOR[goal], lineHeight: 1 }}>{macros.calories}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>kcal/day target</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[
            { label: "Protein", value: macros.protein, color: "#e879f9", kcal: macros.protein * 4 },
            { label: "Carbs",   value: macros.carbs,   color: "#facc15", kcal: macros.carbs * 4 },
            { label: "Fat",     value: macros.fat,     color: "#fb923c", kcal: macros.fat * 9 },
          ].map(m => (
            <div key={m.label} style={{ textAlign: "center", padding: "8px 6px", background: "var(--bg3)", borderRadius: 8 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: m.color }}>{m.value}g</div>
              <div style={{ fontSize: 10, color: "var(--text-dim)" }}>{m.label}</div>
              <div style={{ fontSize: 9, color: "var(--text-dim)" }}>{m.kcal} kcal</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PR TRACKER ───────────────────────────────────────────────────────────────
const LIFT_NAMES = ["Bench Press", "Squat", "Deadlift", "Overhead Press", "Barbell Row", "Pull-ups", "Dips"];

function PRTracker() {
  const [prs, setPRs] = useState<Record<string, number>>({});
  const [edit, setEdit] = useState<string | null>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    try { setPRs(JSON.parse(localStorage.getItem("arize_prs") || "{}")); } catch {}
  }, []);

  function savePR() {
    if (!edit) return;
    const updated = { ...prs, [edit]: val };
    setPRs(updated);
    localStorage.setItem("arize_prs", JSON.stringify(updated));
    setEdit(null);
  }

  return (
    <div className="card">
      <div className="section-label">PERSONAL RECORDS 🏆</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {LIFT_NAMES.map(lift => (
          <div key={lift} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
            <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{lift}</div>
            {edit === lift ? (
              <div style={{ display: "flex", gap: 6 }}>
                <input type="number" className="input-field" value={val} min={0} max={1000} onChange={(e) => setVal(+e.target.value)} style={{ width: 80 }} />
                <button className="btn btn-primary btn-sm" onClick={savePR} style={{ borderColor: "#4ade80", color: "#4ade80", background: "#4ade8022" }}>✓</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>✕</button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 700, color: "#facc15" }}>
                  {prs[lift] ? `${prs[lift]}kg` : "—"}
                </span>
                <button className="btn btn-sm btn-ghost" onClick={() => { setEdit(lift); setVal(prs[lift] || 0); }}>✏</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState("timer");

  const TABS = [
    { id: "timer",  label: "⏱ Rest Timer" },
    { id: "1rm",    label: "💪 1RM Calc" },
    { id: "plates", label: "🏋 Plates" },
    { id: "macros", label: "📊 Macros" },
    { id: "prs",    label: "🏆 My PRs" },
  ];

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">GYM TOOLS</h1>
      <p className="page-subtitle">Every tool a gym rat needs. All in one place.</p>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t.id} className={`btn ${activeTab === t.id ? "btn-primary" : "btn-ghost"}`}
            style={activeTab === t.id ? { borderColor: "#a78bfa", color: "#a78bfa", background: "#a78bfa22" } : {}}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        {activeTab === "timer"  && <RestTimer />}
        {activeTab === "1rm"    && <OneRMCalc />}
        {activeTab === "plates" && <PlateCalc />}
        {activeTab === "macros" && <MacroCalc />}
        {activeTab === "prs"    && <PRTracker />}
      </div>

      <div style={{ marginTop: 24 }}>
        <AdBanner format="leaderboard" />
      </div>
    </main>
  );
}

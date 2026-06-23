"use client";
import { useState } from "react";
import AdBanner from "@/components/AdBanner";
import { calcBMI, calcBodyFat, calcTDEE, calcWater, calcMacros, cmToFtIn, ftInToCm, lbsToKg, kgToLbs } from "@/lib/calculations";
import { getRank } from "@/lib/workout-plan";

const RANK_COLORS = ["#94a3b8", "#4ade80", "#38bdf8", "#a78bfa", "#fb923c", "#facc15", "#e879f9"];

export default function BMIPage() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [weightKg, setWeightKg] = useState(75);
  const [heightCm, setHeightCm] = useState(175);
  const [age, setAge] = useState(25);
  const [waistCm, setWaistCm] = useState(85);
  const [neckCm, setNeckCm] = useState(38);
  const [hipCm, setHipCm] = useState(95);
  const [activity, setActivity] = useState<"sedentary"|"light"|"moderate"|"active"|"very_active">("moderate");
  const [weightLbs, setWeightLbs] = useState(165);
  const [heightFt, setHeightFt] = useState(5);
  const [heightIn, setHeightIn] = useState(9);

  const realWeight = unit === "metric" ? weightKg : lbsToKg(weightLbs);
  const realHeight = unit === "metric" ? heightCm : ftInToCm(heightFt, heightIn);

  const bmiResult = calcBMI(realWeight, realHeight);
  const bfResult  = calcBodyFat(gender, realWeight, realHeight, waistCm, neckCm, gender === "female" ? hipCm : undefined);
  const tdeeResult = calcTDEE(gender, realWeight, realHeight, age, activity);
  const waterMl   = calcWater(realWeight, "moderate");

  const bmiGaugeAngle = Math.min(180, Math.max(0, ((bmiResult.bmi - 10) / 30) * 180));

  const catColor: Record<string, string> = {
    Underweight: "#38bdf8",
    Normal:      "#4ade80",
    Overweight:  "#facc15",
    Obese:       "#fb923c",
  };

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">BMI & BODY ANALYSIS</h1>
      <p className="page-subtitle">Know your body. Master your form. Ascend to the next rank.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
        {/* Input panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Unit toggle */}
          <div className="card">
            <div className="section-label">UNIT SYSTEM</div>
            <div style={{ display: "flex", gap: 8 }}>
              {(["metric", "imperial"] as const).map((u) => (
                <button key={u} className={`btn ${unit === u ? "btn-primary" : "btn-ghost"}`}
                  style={unit === u ? { borderColor: "#a78bfa", color: "#a78bfa", background: "#a78bfa22" } : {}}
                  onClick={() => setUnit(u)}>
                  {u === "metric" ? "📏 Metric (kg/cm)" : "📐 Imperial (lbs/ft)"}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="section-label">YOUR DETAILS</div>
            <div style={{ display: "grid", gap: 14 }}>
              {/* Gender */}
              <div className="input-group">
                <label className="input-label">Gender</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {(["male", "female"] as const).map((g) => (
                    <button key={g} className={`btn ${gender === g ? "btn-primary" : "btn-ghost"}`}
                      style={gender === g ? { borderColor: "#a78bfa", color: "#a78bfa", background: "#a78bfa22", flex: 1 } : { flex: 1 }}
                      onClick={() => setGender(g)}>
                      {g === "male" ? "♂ Male" : "♀ Female"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div className="input-group">
                <label className="input-label">Age</label>
                <input type="number" className="input-field" value={age} min={10} max={100}
                  onChange={(e) => setAge(+e.target.value)} />
              </div>

              {/* Weight */}
              <div className="input-group">
                <label className="input-label">Weight ({unit === "metric" ? "kg" : "lbs"})</label>
                {unit === "metric"
                  ? <input type="number" className="input-field" value={weightKg} min={30} max={300} onChange={(e) => setWeightKg(+e.target.value)} />
                  : <input type="number" className="input-field" value={weightLbs} min={66} max={660} onChange={(e) => setWeightLbs(+e.target.value)} />
                }
              </div>

              {/* Height */}
              <div className="input-group">
                <label className="input-label">Height ({unit === "metric" ? "cm" : "ft / in"})</label>
                {unit === "metric"
                  ? <input type="number" className="input-field" value={heightCm} min={100} max={250} onChange={(e) => setHeightCm(+e.target.value)} />
                  : <div style={{ display: "flex", gap: 8 }}>
                      <input type="number" className="input-field" value={heightFt} min={3} max={8} onChange={(e) => setHeightFt(+e.target.value)} placeholder="ft" />
                      <input type="number" className="input-field" value={heightIn} min={0} max={11} onChange={(e) => setHeightIn(+e.target.value)} placeholder="in" />
                    </div>
                }
              </div>

              {/* Waist, Neck (for body fat) */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="input-group">
                  <label className="input-label">Waist (cm)</label>
                  <input type="number" className="input-field" value={waistCm} min={50} max={200} onChange={(e) => setWaistCm(+e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Neck (cm)</label>
                  <input type="number" className="input-field" value={neckCm} min={25} max={80} onChange={(e) => setNeckCm(+e.target.value)} />
                </div>
              </div>
              {gender === "female" && (
                <div className="input-group">
                  <label className="input-label">Hip (cm)</label>
                  <input type="number" className="input-field" value={hipCm} min={60} max={200} onChange={(e) => setHipCm(+e.target.value)} />
                </div>
              )}

              {/* Activity */}
              <div className="input-group">
                <label className="input-label">Activity Level</label>
                <select className="select-field" value={activity} onChange={(e) => setActivity(e.target.value as typeof activity)}>
                  <option value="sedentary">🪑 Sedentary (desk job, no exercise)</option>
                  <option value="light">🚶 Light (1-3x/week)</option>
                  <option value="moderate">🏃 Moderate (3-5x/week)</option>
                  <option value="active">💪 Active (6-7x/week)</option>
                  <option value="very_active">🔥 Very Active (2x/day)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* BMI Gauge */}
          <div className="card card-glow" style={{ borderColor: catColor[bmiResult.category] + "55", textAlign: "center" }}>
            <div className="section-label">BMI INDEX</div>
            {/* Simple visual gauge */}
            <div style={{ position: "relative", width: 200, height: 110, margin: "0 auto 16px" }}>
              <svg width="200" height="110" viewBox="0 0 200 110">
                {/* Background arc */}
                <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--border2)" strokeWidth="16" strokeLinecap="round" />
                {/* Color zones */}
                {[
                  { start: 0, end: 0.28, color: "#38bdf8" }, // Underweight
                  { start: 0.28, end: 0.56, color: "#4ade80" }, // Normal
                  { start: 0.56, end: 0.78, color: "#facc15" }, // Overweight
                  { start: 0.78, end: 1,    color: "#fb923c" }, // Obese
                ].map(({ start, end, color }, i) => {
                  const r = 80;
                  const cx = 100, cy = 100;
                  const toRad = (p: number) => Math.PI * (1 - p);
                  const x1 = cx + r * Math.cos(toRad(start));
                  const y1 = cy - r * Math.sin(toRad(start));
                  const x2 = cx + r * Math.cos(toRad(end));
                  const y2 = cy - r * Math.sin(toRad(end));
                  return <path key={i} d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="16" strokeLinecap="butt" opacity="0.6" />;
                })}
                {/* Needle */}
                {(() => {
                  const pct = Math.min(1, Math.max(0, (bmiResult.bmi - 10) / 30));
                  const angle = Math.PI * (1 - pct);
                  const nx = 100 + 72 * Math.cos(angle);
                  const ny = 100 - 72 * Math.sin(angle);
                  return <line x1="100" y1="100" x2={nx} y2={ny} stroke={catColor[bmiResult.category]} strokeWidth="3" strokeLinecap="round" />;
                })()}
                <circle cx="100" cy="100" r="5" fill={catColor[bmiResult.category]} />
              </svg>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 52, fontWeight: 900, color: catColor[bmiResult.category], lineHeight: 1, textShadow: `0 0 40px ${catColor[bmiResult.category]}88` }}>
              {bmiResult.bmi}
            </div>
            <div style={{ fontSize: 14, letterSpacing: 3, color: catColor[bmiResult.category], fontWeight: 700, marginTop: 6 }}>
              {bmiResult.category.toUpperCase()}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
              Ideal weight: {bmiResult.idealMin} – {bmiResult.idealMax} kg
            </div>
          </div>

          {/* Body fat */}
          <div className="card">
            <div className="section-label">BODY FAT % (US NAVY)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 44, fontWeight: 900, color: "#a78bfa", lineHeight: 1 }}>
                {bfResult.bf}%
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#a78bfa", letterSpacing: 2 }}>{bfResult.category.toUpperCase()}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>US Navy Method</div>
              </div>
            </div>
            {/* BF bar */}
            <div className="bar-bg" style={{ marginTop: 12, height: 8 }}>
              <div className="bar-fill" style={{ width: `${Math.min(100, (bfResult.bf / 40) * 100)}%`, background: "#a78bfa" }} />
            </div>
          </div>

          {/* TDEE */}
          <div className="card">
            <div className="section-label">DAILY CALORIES (TDEE)</div>
            <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 10, letterSpacing: 2, color: "var(--text-dim)", marginBottom: 2 }}>BMR</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 700, color: "var(--text-muted)" }}>{tdeeResult.bmr}</div>
              </div>
              <div style={{ fontSize: 24, color: "var(--text-dim)" }}>→</div>
              <div>
                <div style={{ fontSize: 10, letterSpacing: 2, color: "var(--text-dim)", marginBottom: 2 }}>TDEE</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 36, fontWeight: 900, color: "#fb923c" }}>{tdeeResult.tdee}</div>
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>kcal/day</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              {(["cut", "maintain", "bulk"] as const).map((goal) => {
                const m = calcMacros(tdeeResult.tdee, goal, realWeight);
                const colors = { cut: "#38bdf8", maintain: "#4ade80", bulk: "#facc15" };
                return (
                  <div key={goal} style={{ background: "var(--surface2)", borderRadius: 8, padding: "10px 12px", border: `1px solid ${colors[goal]}33` }}>
                    <div style={{ fontSize: 10, letterSpacing: 2, color: colors[goal], fontWeight: 700, marginBottom: 6 }}>{goal.toUpperCase()}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: colors[goal] }}>{m.calories}</div>
                    <div style={{ fontSize: 10, color: "var(--text-dim)", marginTop: 4, lineHeight: 1.6 }}>
                      P:{m.protein}g C:{m.carbs}g F:{m.fat}g
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Water intake */}
          <div className="card">
            <div className="section-label">DAILY WATER TARGET</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 36, fontWeight: 900, color: "#38bdf8" }}>
                {(waterMl / 1000).toFixed(1)}L
              </div>
              <div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{waterMl}ml per day</div>
                <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>Based on your weight</div>
              </div>
              <div style={{ fontSize: 30, marginLeft: "auto" }}>💧</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <AdBanner format="leaderboard" />
      </div>
    </main>
  );
}

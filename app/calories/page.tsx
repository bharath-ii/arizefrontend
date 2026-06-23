"use client";
import { useState, useEffect } from "react";
import { Sunrise, Sun, Moon, Apple, Drumstick, Wheat, Droplet, Search, X, Check } from "lucide-react";
import AdBanner from "@/components/AdBanner";

interface FoodItem {
  fdcId: number;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize?: number;
  servingUnit?: string;
}

interface MealLog {
  id: string;
  food: FoodItem;
  grams: number;
  meal: "breakfast" | "lunch" | "dinner" | "snacks";
  time: string;
}

const MEAL_ICONS: Record<string, React.ReactNode> = {
  breakfast: <Sunrise size={18} />,
  lunch:     <Sun size={18} />,
  dinner:    <Moon size={18} />,
  snacks:    <Apple size={18} />,
};

const MEAL_COLORS: Record<string, string> = {
  breakfast: "#fb923c",
  lunch:     "#facc15",
  dinner:    "#a78bfa",
  snacks:    "#4ade80",
};

const STORAGE_KEY_CAL = "arize_calories_v1";

function loadLogs(): MealLog[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY_CAL) || "[]"); } catch { return []; }
}
function saveLogs(logs: MealLog[]) {
  try { localStorage.setItem(STORAGE_KEY_CAL, JSON.stringify(logs)); } catch {}
}

async function searchFood(query: string): Promise<FoodItem[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=10&api_key=DEMO_KEY`
    );
    const data = await res.json();
    return (data.foods || []).map((f: any) => {
      const nutrients = f.foodNutrients || [];
      const get = (name: string) => nutrients.find((n: any) => n.nutrientName?.toLowerCase().includes(name))?.value || 0;
      return {
        fdcId: f.fdcId,
        description: f.description,
        calories: Math.round(get("energy")),
        protein:  +(get("protein")).toFixed(1),
        carbs:    +(get("carbohydrate")).toFixed(1),
        fat:      +(get("total lipid")).toFixed(1),
      };
    });
  } catch { return []; }
}

export default function CaloriesPage() {
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState(100);
  const [meal, setMeal] = useState<"breakfast"|"lunch"|"dinner"|"snacks">("lunch");
  const [calorieGoal, setCalorieGoal] = useState(2200);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); setLogs(loadLogs()); }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayLogs = logs.filter(l => l.time.startsWith(today));

  const totals = todayLogs.reduce((acc, l) => {
    const factor = l.grams / 100;
    acc.calories += Math.round(l.food.calories * factor);
    acc.protein  += +(l.food.protein * factor).toFixed(1);
    acc.carbs    += +(l.food.carbs * factor).toFixed(1);
    acc.fat      += +(l.food.fat * factor).toFixed(1);
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const calPct = Math.min(100, Math.round((totals.calories / calorieGoal) * 100));
  const calColor = calPct < 70 ? "#38bdf8" : calPct < 95 ? "#4ade80" : calPct < 110 ? "#facc15" : "#fb923c";

  async function handleSearch() {
    setLoading(true);
    setResults(await searchFood(search));
    setLoading(false);
  }

  function addFood() {
    if (!selectedFood) return;
    const log: MealLog = {
      id: Date.now().toString(),
      food: selectedFood,
      grams,
      meal,
      time: new Date().toISOString(),
    };
    const newLogs = [...logs, log];
    setLogs(newLogs);
    if (mounted) saveLogs(newLogs);
    setSelectedFood(null);
    setSearch("");
    setResults([]);
    setGrams(100);
  }

  function removeLog(id: string) {
    const newLogs = logs.filter(l => l.id !== id);
    setLogs(newLogs);
    if (mounted) saveLogs(newLogs);
  }

  if (!mounted) return null;

  const mealGroups = (["breakfast", "lunch", "dinner", "snacks"] as const).map(m => ({
    meal: m,
    items: todayLogs.filter(l => l.meal === m),
  }));

  return (
    <main className="page-container">
      <AdBanner format="leaderboard" style={{ marginBottom: 24 }} />

      <h1 className="page-title">CALORIE TRACKER</h1>
      <p className="page-subtitle">Fuel the hunter. Every macro counts.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20, alignItems: "start" }}>
        {/* Left — food log */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Daily summary */}
          <div className="card card-glow" style={{ borderColor: calColor + "55" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
              <div>
                <div className="section-label">TODAY'S CALORIES</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 48, fontWeight: 900, color: calColor, lineHeight: 1 }}>
                    {totals.calories}
                  </span>
                  <span style={{ fontSize: 16, color: "var(--text-muted)" }}>/ {calorieGoal} kcal</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="number"
                  className="input-field"
                  value={calorieGoal}
                  min={1000} max={6000}
                  onChange={(e) => setCalorieGoal(+e.target.value)}
                  style={{ width: 110, textAlign: "center" }}
                />
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>goal</span>
              </div>
            </div>
            <div className="bar-bg" style={{ height: 10, marginBottom: 16 }}>
              <div className="bar-fill" style={{ width: `${calPct}%`, background: `linear-gradient(90deg, ${calColor}66, ${calColor})` }} />
            </div>
            {/* Macros */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {[
                { label: "Protein", value: totals.protein, unit: "g", color: "#e879f9", icon: <Drumstick size={18} /> },
                { label: "Carbs",   value: totals.carbs,   unit: "g", color: "#facc15", icon: <Wheat size={18} /> },
                { label: "Fat",     value: totals.fat,     unit: "g", color: "#fb923c", icon: <Droplet size={18} /> },
              ].map((m) => (
                <div key={m.label} style={{ background: "var(--surface2)", borderRadius: 8, padding: "10px 12px", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 4, color: m.color }}>{m.icon}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: m.color }}>{m.value}g</div>
                  <div style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 1 }}>{m.label.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Meal groups */}
          {mealGroups.map(({ meal: m, items }) => {
            const mealCals = items.reduce((a, l) => a + Math.round(l.food.calories * l.grams / 100), 0);
            return (
              <div key={m} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", color: MEAL_COLORS[m] }}>
                    {MEAL_ICONS[m]}
                    <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "var(--text)" }}>{m}</span>
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: MEAL_COLORS[m] }}>{mealCals} kcal</span>
                </div>
                {items.length === 0
                  ? <div style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-dim)", fontStyle: "italic" }}>No foods logged yet</div>
                  : items.map((log) => {
                      const factor = log.grams / 100;
                      const cals = Math.round(log.food.calories * factor);
                      return (
                        <div key={log.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{log.food.description.slice(0, 50)}</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                              {log.grams}g · P:{(log.food.protein*factor).toFixed(1)}g C:{(log.food.carbs*factor).toFixed(1)}g F:{(log.food.fat*factor).toFixed(1)}g
                            </div>
                          </div>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: MEAL_COLORS[m] }}>{cals}</span>
                          <button className="btn btn-sm" style={{ color: "#ef4444", borderColor: "#ef444433", padding: "6px" }}
                            onClick={() => removeLog(log.id)}><X size={14} /></button>
                        </div>
                      );
                    })
                }
              </div>
            );
          })}
        </div>

        {/* Right — food search */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="card">
            <div className="section-label">ADD FOOD</div>

            {/* Meal selector */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 12 }}>
              {(["breakfast", "lunch", "dinner", "snacks"] as const).map((m) => (
                <button key={m} className={`btn btn-sm ${meal === m ? "btn-primary" : "btn-ghost"}`}
                  style={meal === m ? { borderColor: MEAL_COLORS[m], color: MEAL_COLORS[m], background: MEAL_COLORS[m] + "18" } : {}}
                  onClick={() => setMeal(m)}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>{MEAL_ICONS[m]} <span style={{ textTransform: "capitalize" }}>{m}</span></span>
                </button>
              ))}
            </div>

            {/* Search */}
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <input
                className="input-field"
                placeholder="Search foods... (e.g. chicken breast)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                style={{ flex: 1 }}
              />
              <button className="btn btn-primary" onClick={handleSearch} disabled={loading} style={{ padding: "10px" }}>
                {loading ? "…" : <Search size={16} />}
              </button>
            </div>

            {/* Results */}
            {results.length > 0 && !selectedFood && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 280, overflowY: "auto" }}>
                {results.map((f) => (
                  <div key={f.fdcId}
                    style={{ padding: "10px 12px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border2)", cursor: "pointer", transition: "border-color 0.15s" }}
                    onClick={() => setSelectedFood(f)}
                    onMouseOver={(e) => (e.currentTarget.style.borderColor = "#a78bfa88")}
                    onMouseOut={(e)  => (e.currentTarget.style.borderColor = "var(--border2)")}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{f.description.slice(0, 60)}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {f.calories} kcal · P:{f.protein}g C:{f.carbs}g F:{f.fat}g (per 100g)
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected food */}
            {selectedFood && (
              <div style={{ marginTop: 8 }}>
                <div style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 14px", border: "1px solid #a78bfa44", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, marginBottom: 6, color: "#a78bfa" }}><Check size={14} /> {selectedFood.description.slice(0, 60)}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    Per 100g: {selectedFood.calories} kcal · P:{selectedFood.protein}g · C:{selectedFood.carbs}g · F:{selectedFood.fat}g
                  </div>
                </div>
                <div className="input-group" style={{ marginBottom: 12 }}>
                  <label className="input-label">Serving Size (grams)</label>
                  <input type="number" className="input-field" value={grams} min={1} max={2000}
                    onChange={(e) => setGrams(+e.target.value)} />
                </div>
                <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "10px 12px", marginBottom: 12, fontSize: 13, color: "var(--text-muted)" }}>
                  = <span style={{ color: "#a78bfa", fontWeight: 700 }}>{Math.round(selectedFood.calories * grams / 100)}</span> kcal ·{" "}
                  P:<span style={{ color: "#e879f9" }}>{(selectedFood.protein * grams / 100).toFixed(1)}g</span> ·{" "}
                  C:<span style={{ color: "#facc15" }}>{(selectedFood.carbs * grams / 100).toFixed(1)}g</span> ·{" "}
                  F:<span style={{ color: "#fb923c" }}>{(selectedFood.fat * grams / 100).toFixed(1)}g</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-primary btn-full" onClick={addFood}
                    style={{ borderColor: "#a78bfa", color: "#a78bfa", background: "#a78bfa22" }}>
                    ＋ Add to {meal}
                  </button>
                  <button className="btn btn-ghost" onClick={() => setSelectedFood(null)} style={{ padding: "10px" }}><X size={16} /></button>
                </div>
              </div>
            )}
          </div>

          <AdBanner format="rectangle" />
        </div>
      </div>
    </main>
  );
}

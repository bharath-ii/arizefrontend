// ============================================================
// ARIZE — Fitness Calculations Library
// BMI, TDEE, 1RM, Macros, Body Fat, Water intake
// ============================================================

// ─── BMI ────────────────────────────────────────────────────
export function calcBMI(weightKg: number, heightCm: number) {
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  let category = "";
  let color = "";
  if      (bmi < 18.5) { category = "Underweight"; color = "#38bdf8"; }
  else if (bmi < 25)   { category = "Normal";       color = "#4ade80"; }
  else if (bmi < 30)   { category = "Overweight";   color = "#facc15"; }
  else                 { category = "Obese";         color = "#fb923c"; }
  const idealMin = 18.5 * h * h;
  const idealMax = 24.9 * h * h;
  return { bmi: +bmi.toFixed(1), category, color, idealMin: +idealMin.toFixed(1), idealMax: +idealMax.toFixed(1) };
}

// ─── Body Fat % (US Navy Method) ───────────────────────────
export function calcBodyFat(
  gender: "male" | "female",
  weightKg: number,
  heightCm: number,
  waistCm: number,
  neckCm: number,
  hipCm?: number
) {
  let bf = 0;
  if (gender === "male") {
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  } else {
    const hip = hipCm || waistCm * 0.9;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hip - neckCm) + 0.22100 * Math.log10(heightCm)) - 450;
  }
  bf = Math.max(3, Math.min(60, +bf.toFixed(1)));
  let category = "";
  if (gender === "male") {
    if      (bf < 6)  category = "Essential";
    else if (bf < 14) category = "Athletic";
    else if (bf < 18) category = "Fit";
    else if (bf < 25) category = "Average";
    else              category = "Obese";
  } else {
    if      (bf < 14) category = "Essential";
    else if (bf < 21) category = "Athletic";
    else if (bf < 25) category = "Fit";
    else if (bf < 32) category = "Average";
    else              category = "Obese";
  }
  return { bf, category };
}

// ─── BMR + TDEE ─────────────────────────────────────────────
export function calcTDEE(
  gender: "male" | "female",
  weightKg: number,
  heightCm: number,
  age: number,
  activity: "sedentary" | "light" | "moderate" | "active" | "very_active"
) {
  // Mifflin-St Jeor
  const bmr = gender === "male"
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const multiplier = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  }[activity];

  const tdee = Math.round(bmr * multiplier);
  return { bmr: Math.round(bmr), tdee };
}

// ─── Macros ──────────────────────────────────────────────────
export function calcMacros(
  tdee: number,
  goal: "cut" | "maintain" | "bulk",
  weightKg: number
) {
  const targets = {
    cut:      { calories: tdee - 500, proteinPerKg: 2.4, fatPct: 0.25 },
    maintain: { calories: tdee,       proteinPerKg: 2.0, fatPct: 0.25 },
    bulk:     { calories: tdee + 300, proteinPerKg: 1.8, fatPct: 0.25 },
  }[goal];

  const protein = Math.round(weightKg * targets.proteinPerKg);  // g
  const fat     = Math.round((targets.calories * targets.fatPct) / 9);  // g
  const carbs   = Math.round((targets.calories - protein * 4 - fat * 9) / 4);  // g
  return { calories: targets.calories, protein, fat, carbs };
}

// ─── 1 Rep Max ───────────────────────────────────────────────
export function calc1RM(weight: number, reps: number) {
  if (reps === 1) return weight;
  // Brzycki
  const brzycki = weight * (36 / (37 - reps));
  // Epley
  const epley   = weight * (1 + reps / 30);
  // Average
  return Math.round((brzycki + epley) / 2);
}

// Percentage table for 1RM
export function get1RMTable(oneRM: number) {
  const pcts = [100, 95, 90, 85, 80, 75, 70, 65, 60];
  const repMap: Record<number, number> = {
    100: 1, 95: 2, 90: 3, 85: 5, 80: 6, 75: 8, 70: 10, 65: 13, 60: 16,
  };
  return pcts.map((pct) => ({
    pct,
    weight: Math.round((oneRM * pct) / 100),
    reps: repMap[pct],
  }));
}

// ─── Plate Calculator ────────────────────────────────────────
export function calcPlates(targetKg: number, barKg = 20, availablePlates = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  const perSide = (targetKg - barKg) / 2;
  if (perSide < 0) return { valid: false, plates: [], perSide: 0 };

  let remaining = perSide;
  const plates: number[] = [];
  for (const plate of availablePlates) {
    while (remaining >= plate - 0.001) {
      plates.push(plate);
      remaining = +(remaining - plate).toFixed(3);
    }
  }
  return { valid: true, plates, perSide: +perSide.toFixed(2) };
}

// ─── Water intake recommendation ────────────────────────────
export function calcWater(weightKg: number, activityLevel: "low" | "moderate" | "high") {
  const base = weightKg * 35; // ml
  const extra = { low: 0, moderate: 350, high: 700 }[activityLevel];
  return Math.round((base + extra) / 100) * 100; // ml, rounded to 100
}

// ─── Unit Conversions ────────────────────────────────────────
export const lbsToKg  = (lbs: number)  => +(lbs  * 0.453592).toFixed(1);
export const kgToLbs  = (kg: number)   => +(kg   * 2.20462).toFixed(1);
export const cmToFtIn = (cm: number)   => ({ ft: Math.floor(cm / 30.48), in: Math.round((cm % 30.48) / 2.54) });
export const ftInToCm = (ft: number, inc: number) => +(ft * 30.48 + inc * 2.54).toFixed(1);

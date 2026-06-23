// ============================================================
// ARIZE — Workout Plan Engine (shared between web + mobile)
// 365 days, 100 levels, E→SS rank system
// ============================================================

export const RANKS = [
  { min: 1,  max: 10,  rank: "E",  color: "#94a3b8", glow: "#94a3b8", bg: "#0f172a", label: "E-Rank Hunter",  desc: "Newly Awakened" },
  { min: 11, max: 20,  rank: "D",  color: "#4ade80", glow: "#4ade80", bg: "#052e16", label: "D-Rank Hunter",  desc: "Dungeon Crawler" },
  { min: 21, max: 35,  rank: "C",  color: "#38bdf8", glow: "#38bdf8", bg: "#0c1a2e", label: "C-Rank Hunter",  desc: "Gate Breaker" },
  { min: 36, max: 55,  rank: "B",  color: "#a78bfa", glow: "#a78bfa", bg: "#1a0a2e", label: "B-Rank Hunter",  desc: "Shadow Walker" },
  { min: 56, max: 75,  rank: "A",  color: "#fb923c", glow: "#fb923c", bg: "#1c0a00", label: "A-Rank Hunter",  desc: "Raid Leader" },
  { min: 76, max: 95,  rank: "S",  color: "#facc15", glow: "#facc15", bg: "#1a1500", label: "S-Rank Hunter",  desc: "National-Level" },
  { min: 96, max: 100, rank: "SS", color: "#e879f9", glow: "#e879f9", bg: "#1a002e", label: "Shadow Monarch", desc: "I Alone Level Up" },
];

export const getRank = (lvl: number) =>
  RANKS.find((r) => lvl >= r.min && lvl <= r.max) || RANKS[0];

const EXERCISES_BY_RANK: Record<string, { name: string; unit: string; base: number; scale: number }[]> = {
  E: [
    { name: "Push-ups",       unit: "reps", base: 10, scale: 0.8 },
    { name: "Sit-ups",        unit: "reps", base: 15, scale: 1.0 },
    { name: "Squats",         unit: "reps", base: 20, scale: 1.2 },
    { name: "Plank",          unit: "sec",  base: 30, scale: 2.0 },
    { name: "Jumping Jacks",  unit: "reps", base: 30, scale: 1.5 },
  ],
  D: [
    { name: "Push-ups",          unit: "reps", base: 20, scale: 0.8 },
    { name: "Sit-ups",           unit: "reps", base: 25, scale: 1.0 },
    { name: "Squats",            unit: "reps", base: 30, scale: 1.2 },
    { name: "Burpees",           unit: "reps", base: 8,  scale: 0.5 },
    { name: "Plank Hold",        unit: "sec",  base: 45, scale: 2.0 },
    { name: "Mountain Climbers", unit: "reps", base: 20, scale: 1.0 },
  ],
  C: [
    { name: "Diamond Push-ups", unit: "reps", base: 15, scale: 0.7 },
    { name: "V-Ups",            unit: "reps", base: 20, scale: 0.8 },
    { name: "Jump Squats",      unit: "reps", base: 20, scale: 1.0 },
    { name: "Burpees",          unit: "reps", base: 12, scale: 0.6 },
    { name: "Hollow Body Hold", unit: "sec",  base: 30, scale: 1.5 },
    { name: "Pike Push-ups",    unit: "reps", base: 12, scale: 0.6 },
    { name: "Sprint 100m",      unit: "reps", base: 3,  scale: 0.2 },
  ],
  B: [
    { name: "Archer Push-ups",     unit: "reps", base: 10, scale: 0.5 },
    { name: "Dragon Flags",        unit: "reps", base: 6,  scale: 0.4 },
    { name: "Pistol Squat Assist", unit: "reps", base: 8,  scale: 0.5 },
    { name: "Explosive Burpees",   unit: "reps", base: 10, scale: 0.5 },
    { name: "L-Sit Hold",          unit: "sec",  base: 15, scale: 1.0 },
    { name: "Handstand Hold",      unit: "sec",  base: 20, scale: 1.2 },
    { name: "Sprint 200m",         unit: "reps", base: 3,  scale: 0.15 },
  ],
  A: [
    { name: "One-Arm Push-up Neg", unit: "reps", base: 5,  scale: 0.3 },
    { name: "Full Dragon Flag",    unit: "reps", base: 5,  scale: 0.3 },
    { name: "Pistol Squats",       unit: "reps", base: 8,  scale: 0.4 },
    { name: "Muscle-up Negatives", unit: "reps", base: 5,  scale: 0.3 },
    { name: "Handstand Push-ups",  unit: "reps", base: 5,  scale: 0.3 },
    { name: "Front Lever Hold",    unit: "sec",  base: 10, scale: 0.8 },
    { name: "Sprint 400m",         unit: "reps", base: 2,  scale: 0.1 },
  ],
  S: [
    { name: "One-Arm Push-ups", unit: "reps", base: 5,  scale: 0.25 },
    { name: "Front Lever Rows", unit: "reps", base: 5,  scale: 0.25 },
    { name: "Shrimp Squats",    unit: "reps", base: 8,  scale: 0.35 },
    { name: "Muscle-ups",       unit: "reps", base: 5,  scale: 0.25 },
    { name: "HSPU (strict)",    unit: "reps", base: 5,  scale: 0.25 },
    { name: "Human Flag Hold",  unit: "sec",  base: 5,  scale: 0.5  },
    { name: "Sprint 800m",      unit: "reps", base: 1,  scale: 0.05 },
  ],
  SS: [
    { name: "Planche Push-ups", unit: "reps", base: 3,  scale: 0.15 },
    { name: "Full Front Lever", unit: "sec",  base: 10, scale: 0.5  },
    { name: "360 Pistol Squats",unit: "reps", base: 5,  scale: 0.2  },
    { name: "Iron Cross Hold",  unit: "sec",  base: 5,  scale: 0.3  },
    { name: "Back Lever",       unit: "sec",  base: 10, scale: 0.5  },
    { name: "1-Arm Muscle-up",  unit: "reps", base: 2,  scale: 0.1  },
    { name: "Shadow Run 1km",   unit: "reps", base: 1,  scale: 0.03 },
  ],
};

export const LEVEL_TITLES: Record<number, string> = {
  1:"Awakening",2:"First Steps",3:"Weak No More",4:"Into Darkness",5:"First Quest",
  6:"Hidden Strength",7:"Push the Limit",8:"Shadows Stir",9:"The Chosen",10:"E→D Threshold",
  11:"Dungeon Born",12:"Crawling Up",13:"Iron Resolve",14:"Shadow Step",15:"Gate Cleared",
  16:"Rising Hunter",17:"Unbending Will",18:"The Grind",19:"Almost There",20:"D→C Threshold",
  21:"Gate Breaker",22:"Shadow Army",23:"Forged in Pain",24:"No Days Off",25:"Halfway to S",
  26:"Dark Emergence",27:"Chain Reaction",28:"Absolute Grind",29:"Hunter's Path",30:"Storm Rising",
  31:"Dungeon Master",32:"Shadow Monarch's Eye",33:"Unbroken",34:"The Siege",35:"C→B Threshold",
  36:"Shadow Walker",37:"Path of Thorns",38:"Iron King",39:"Aura Unlocked",40:"Gate of Power",
  41:"Hunter Elite",42:"Solo Run",43:"No Retreat",44:"Dark Rising",45:"A-Rank Eve",
  46:"Shadow March",47:"Ruler's Eye",48:"Beyond Limits",49:"Threshold King",50:"HALFWAY — Arise",
  51:"Monarch's Path",52:"Shadow Soldier",53:"Unyielding",54:"Dark Dominion",55:"B→A Threshold",
  56:"Raid Leader",57:"Gate of Shadows",58:"Elite Force",59:"Shadow Blade",60:"Absolute Power",
  61:"Dungeon Tyrant",62:"Shadow Realm",63:"No One Stops",64:"Ruler's Domain",65:"Iron Throne",
  66:"Shadow Command",67:"Dark Monarch",68:"Limitless",69:"Gate of Kings",70:"A→S Threshold",
  71:"S-Rank Trial",72:"Sovereign",73:"Shadow Expansion",74:"Eternal Hunt",75:"Shadow Army II",
  76:"National Level",77:"Ruler Awakened",78:"The Long Path",79:"Shadow World",80:"Peak Human",
  81:"Beyond S-Rank",82:"Shadow Genesis",83:"Absolute King",84:"Unmatched",85:"Arise II",
  86:"Invincible",87:"Shadow Full Power",88:"Darkness Absolute",89:"No Equal",90:"Final Gate",
  91:"Monarch's Trial",92:"Beyond All",93:"Shadow Complete",94:"True Power",95:"S→SS Threshold",
  96:"Shadow Monarch",97:"Ruler of All",98:"Final Form",99:"One More",100:"I ALONE LEVEL UP",
};

export interface WorkoutExercise { name: string; unit: string; amount: number; }
export interface DayEntry {
  globalDay: number;
  level: number;
  dayInLevel: number;
  totalDaysInLevel: number;
  isRest: boolean;
  workout: WorkoutExercise[];
  rankKey: string;
  title: string;
}

export function generateFullPlan(): DayEntry[] {
  const raw = Array.from({ length: 100 }, (_, i) => 2 + (4 / 99) * i);
  const sum0 = raw.reduce((a, b) => a + b, 0);
  const scale = 365 / sum0;
  const perLevel = raw.map((d) => Math.max(2, Math.round(d * scale)));
  let total = perLevel.reduce((a, b) => a + b, 0);
  let idx = 50;
  while (total < 365) { perLevel[idx++ % 100]++; total++; }
  while (total > 365) { perLevel[idx-- % 100] = Math.max(2, perLevel[idx % 100] - 1); total--; }

  const allDays: DayEntry[] = [];
  let globalDay = 0;
  let trainingStreak = 0;

  for (let lvl = 0; lvl < 100; lvl++) {
    const days = perLevel[lvl];
    const rankKey = getRank(lvl + 1).rank;
    const exList = EXERCISES_BY_RANK[rankKey];

    for (let d = 0; d < days; d++) {
      globalDay++;
      trainingStreak++;
      const isRest = trainingStreak % 7 === 0;
      if (isRest) trainingStreak = 0;

      const workout: WorkoutExercise[] = isRest
        ? []
        : exList.map((ex) => ({
            name: ex.name,
            unit: ex.unit,
            amount: Math.max(ex.unit === "sec" ? 10 : 2, Math.round(ex.base + ex.scale * lvl)),
          }));

      allDays.push({
        globalDay,
        level: lvl + 1,
        dayInLevel: d + 1,
        totalDaysInLevel: days,
        isRest,
        workout,
        rankKey,
        title: LEVEL_TITLES[lvl + 1] || `Level ${lvl + 1}`,
      });
    }
  }
  return allDays;
}

export const FULL_PLAN = generateFullPlan();
export const getDayEntry = (n: number): DayEntry | null => FULL_PLAN[n - 1] || null;

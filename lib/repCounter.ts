/**
 * RepCounter — MediaPipe Pose-powered rep counting system
 * Tracks: pushups (elbow angle) and squats (knee angle)
 * Draws skeleton overlay on canvas
 */

export type Exercise = "pushup" | "squat";

export interface RepCounterState {
  repCount: number;
  formScore: number;
  lastAngle: number;
  phase: "up" | "down" | "idle";
  feedback: string;
}

// MediaPipe pose landmark indices
const POSE = {
  NOSE: 0,
  LEFT_SHOULDER: 11, RIGHT_SHOULDER: 12,
  LEFT_ELBOW:    13, RIGHT_ELBOW:    14,
  LEFT_WRIST:    15, RIGHT_WRIST:    16,
  LEFT_HIP:      23, RIGHT_HIP:      24,
  LEFT_KNEE:     25, RIGHT_KNEE:     26,
  LEFT_ANKLE:    27, RIGHT_ANKLE:    28,
};

// Skeleton connection pairs for drawing
const SKELETON_CONNECTIONS: [number, number][] = [
  [POSE.LEFT_SHOULDER,  POSE.RIGHT_SHOULDER],
  [POSE.LEFT_SHOULDER,  POSE.LEFT_ELBOW],
  [POSE.LEFT_ELBOW,     POSE.LEFT_WRIST],
  [POSE.RIGHT_SHOULDER, POSE.RIGHT_ELBOW],
  [POSE.RIGHT_ELBOW,    POSE.RIGHT_WRIST],
  [POSE.LEFT_SHOULDER,  POSE.LEFT_HIP],
  [POSE.RIGHT_SHOULDER, POSE.RIGHT_HIP],
  [POSE.LEFT_HIP,       POSE.RIGHT_HIP],
  [POSE.LEFT_HIP,       POSE.LEFT_KNEE],
  [POSE.LEFT_KNEE,      POSE.LEFT_ANKLE],
  [POSE.RIGHT_HIP,      POSE.RIGHT_KNEE],
  [POSE.RIGHT_KNEE,     POSE.RIGHT_ANKLE],
];

// Joint highlights per exercise
const HIGHLIGHT_JOINTS: Record<Exercise, number[]> = {
  pushup: [POSE.LEFT_SHOULDER, POSE.LEFT_ELBOW, POSE.LEFT_WRIST,
           POSE.RIGHT_SHOULDER, POSE.RIGHT_ELBOW, POSE.RIGHT_WRIST],
  squat:  [POSE.LEFT_HIP, POSE.LEFT_KNEE, POSE.LEFT_ANKLE,
           POSE.RIGHT_HIP, POSE.RIGHT_KNEE, POSE.RIGHT_ANKLE],
};

// ─── Angle calculation ────────────────────────────────────────────────────────

export function calculateAngle(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number }
): number {
  const bax = a.x - b.x, bay = a.y - b.y;
  const bcx = c.x - b.x, bcy = c.y - b.y;
  const dot = bax * bcx + bay * bcy;
  const magBA = Math.sqrt(bax * bax + bay * bay);
  const magBC = Math.sqrt(bcx * bcx + bcy * bcy);
  if (magBA * magBC < 1e-9) return 90;
  const cos = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return (Math.acos(cos) * 180) / Math.PI;
}

function getAngleForExercise(
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>,
  exercise: Exercise
): number {
  if (landmarks.length < 33) return -1;
  
  if (exercise === "pushup") {
    const leftVis = (landmarks[POSE.LEFT_SHOULDER]?.visibility ?? 0) + 
                    (landmarks[POSE.LEFT_ELBOW]?.visibility ?? 0) + 
                    (landmarks[POSE.LEFT_WRIST]?.visibility ?? 0);
    const rightVis = (landmarks[POSE.RIGHT_SHOULDER]?.visibility ?? 0) + 
                     (landmarks[POSE.RIGHT_ELBOW]?.visibility ?? 0) + 
                     (landmarks[POSE.RIGHT_WRIST]?.visibility ?? 0);
    
    if (rightVis > leftVis) {
      return calculateAngle(
        landmarks[POSE.RIGHT_SHOULDER],
        landmarks[POSE.RIGHT_ELBOW],
        landmarks[POSE.RIGHT_WRIST]
      );
    } else {
      return calculateAngle(
        landmarks[POSE.LEFT_SHOULDER],
        landmarks[POSE.LEFT_ELBOW],
        landmarks[POSE.LEFT_WRIST]
      );
    }
  } else if (exercise === "squat") {
    const leftVis = (landmarks[POSE.LEFT_HIP]?.visibility ?? 0) + 
                    (landmarks[POSE.LEFT_KNEE]?.visibility ?? 0) + 
                    (landmarks[POSE.LEFT_ANKLE]?.visibility ?? 0);
    const rightVis = (landmarks[POSE.RIGHT_HIP]?.visibility ?? 0) + 
                     (landmarks[POSE.RIGHT_KNEE]?.visibility ?? 0) + 
                     (landmarks[POSE.RIGHT_ANKLE]?.visibility ?? 0);
                     
    if (rightVis > leftVis) {
      return calculateAngle(
        landmarks[POSE.RIGHT_HIP],
        landmarks[POSE.RIGHT_KNEE],
        landmarks[POSE.RIGHT_ANKLE]
      );
    } else {
      return calculateAngle(
        landmarks[POSE.LEFT_HIP],
        landmarks[POSE.LEFT_KNEE],
        landmarks[POSE.LEFT_ANKLE]
      );
    }
  }
  return -1;
}

// ─── Form scoring ─────────────────────────────────────────────────────────────

function scoreForm(exercise: Exercise, angle: number): { score: number; feedback: string } {
  switch (exercise) {
    case "pushup":
      if (angle < 65)  return { score: 100, feedback: "🔥 Full depth! Shadow Monarch form!" };
      if (angle < 85)  return { score: 92,  feedback: "⚡ Excellent! Deep push-up." };
      if (angle < 100) return { score: 78,  feedback: "✓ Good rep. Try going deeper." };
      if (angle < 120) return { score: 62,  feedback: "↓ Bend elbows more — aim for 90°" };
      return { score: 45, feedback: "⚠ Increase depth for full activation." };
    case "squat":
      if (angle < 80)  return { score: 100, feedback: "🔥 Deep squat! Perfect form!" };
      if (angle < 100) return { score: 92,  feedback: "⚡ Great depth, Hunter." };
      if (angle < 120) return { score: 75,  feedback: "✓ Good. Squat a bit deeper." };
      if (angle < 140) return { score: 60,  feedback: "↓ Go lower — break parallel." };
      return { score: 45, feedback: "⚠ Deeper squat needed." };
    default:
      return { score: 70, feedback: "Keep going!" };
  }
}

// ─── Rep State Machine ────────────────────────────────────────────────────────

// DOWN  = deep position (arm/knee bent)   UP = fully extended / standing
// Thresholds tuned so a person STANDING doesn't falsely trigger UP
const DOWN_THRESHOLD: Record<Exercise, number> = { pushup: 80,  squat: 100 };
const UP_THRESHOLD:   Record<Exercise, number> = { pushup: 160, squat: 165 };

// Minimum angle range that must be traversed for a rep to count
const MIN_REP_RANGE: Record<Exercise, number> = { pushup: 70, squat: 55 };

// Minimum visibility required for key joints
const MIN_VISIBILITY = 0.65;

function validateBodyPosition(
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>,
  exercise: Exercise
): { valid: boolean; reason: string } {
  if (landmarks.length < 29) return { valid: false, reason: "⚠ Move fully into frame." };

  if (exercise === "pushup") {
    const lShoulder = landmarks[POSE.LEFT_SHOULDER];
    const rShoulder = landmarks[POSE.RIGHT_SHOULDER];
    const lHip      = landmarks[POSE.LEFT_HIP];
    const rHip      = landmarks[POSE.RIGHT_HIP];
    const lElbow    = landmarks[POSE.LEFT_ELBOW];
    const rElbow    = landmarks[POSE.RIGHT_ELBOW];

    // Check visibility of key joints
    const jointVis = [lShoulder, lElbow, landmarks[POSE.LEFT_WRIST], rShoulder, rElbow, landmarks[POSE.RIGHT_WRIST]];
    const avgVis = jointVis.reduce((s, j) => s + (j?.visibility ?? 0), 0) / jointVis.length;
    if (avgVis < MIN_VISIBILITY) return { valid: false, reason: "⚠ Ensure arms are fully visible to camera." };

    // Body must be roughly horizontal: shoulder Y ≈ hip Y (within ~25% of frame height)
    // In normalized coords, Y increases downward. Sitting upright: shoulders much HIGHER (smaller Y) than hips
    const shoulderY = (lShoulder.y + rShoulder.y) / 2;
    const hipY      = (lHip.y + rHip.y) / 2;
    const verticalDiff = Math.abs(shoulderY - hipY);

    // If shoulder is significantly above hip (sitting upright), reject
    // Push-up position: shoulders and hips at similar heights (diff < 0.25)
    if (verticalDiff > 0.25) {
      return { valid: false, reason: "📐 Get into push-up position (body horizontal). Sitting detected." };
    }

    return { valid: true, reason: "" };
  }

  if (exercise === "squat") {
    const lHip   = landmarks[POSE.LEFT_HIP];
    const lKnee  = landmarks[POSE.LEFT_KNEE];
    const lAnkle = landmarks[POSE.LEFT_ANKLE];
    const rHip   = landmarks[POSE.RIGHT_HIP];
    const rKnee  = landmarks[POSE.RIGHT_KNEE];
    const rAnkle = landmarks[POSE.RIGHT_ANKLE];

    const jointVis = [lHip, lKnee, lAnkle, rHip, rKnee, rAnkle];
    const avgVis = jointVis.reduce((s, j) => s + (j?.visibility ?? 0), 0) / jointVis.length;
    if (avgVis < MIN_VISIBILITY) return { valid: false, reason: "⚠ Full legs must be visible. Step back from camera." };

    return { valid: true, reason: "" };
  }

  return { valid: true, reason: "" };
}

export class RepCounter {
  private state: RepCounterState = {
    repCount:  0,
    formScore: 0,
    lastAngle: 180,
    phase:     "idle",
    feedback:  "Get in position, Hunter.",
  };

  private formHistory: number[] = [];
  private minAngleSeen = 180;  // Track lowest angle during current rep attempt
  private maxAngleSeen = 0;    // Track highest angle
  private downFrames   = 0;    // Require consecutive frames before switching phase
  private upFrames     = 0;

  process(
    landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>,
    exercise: Exercise
  ): { state: RepCounterState; isRep: boolean } {

    // 1. Validate body position and visibility
    const validation = validateBodyPosition(landmarks, exercise);
    if (!validation.valid) {
      return {
        state: { ...this.state, feedback: validation.reason, phase: "idle" },
        isRep: false,
      };
    }

    const angle = getAngleForExercise(landmarks, exercise);
    if (angle < 0) {
      return { state: { ...this.state, feedback: "⚠ Move fully into frame." }, isRep: false };
    }

    this.state.lastAngle = angle;
    const { score, feedback } = scoreForm(exercise, angle);

    // Track form during rep
    this.formHistory.push(score);
    if (this.formHistory.length > 30) this.formHistory.shift();

    // Track angle range for range validation
    this.minAngleSeen = Math.min(this.minAngleSeen, angle);
    this.maxAngleSeen = Math.max(this.maxAngleSeen, angle);

    let isRep = false;

    if (angle < DOWN_THRESHOLD[exercise]) {
      this.downFrames++;
      this.upFrames = 0;
      // Require 3 consecutive frames in DOWN before committing
      if (this.downFrames >= 3 && this.state.phase !== "down") {
        this.state.phase = "down";
        this.minAngleSeen = angle; // reset range tracking from bottom
        this.state.feedback = feedback;
      }
    } else if (angle > UP_THRESHOLD[exercise]) {
      this.upFrames++;
      this.downFrames = 0;

      if (this.upFrames >= 3) {
        if (this.state.phase === "down") {
          // 2. Range guard: angle must have traveled enough to count as a real rep
          const range = this.maxAngleSeen - this.minAngleSeen;
          if (range >= MIN_REP_RANGE[exercise]) {
            // Valid rep!
            this.state.phase = "up";
            this.state.repCount++;
            isRep = true;
            const avg = this.formHistory.reduce((a, b) => a + b, 0) / this.formHistory.length;
            this.state.formScore = Math.round(avg);
            this.formHistory = [];
            this.state.feedback = `✓ Rep ${this.state.repCount} complete! ${feedback}`;
          } else {
            // Not enough range — probably just a twitch
            this.state.phase = "idle";
            this.state.feedback = exercise === "pushup"
              ? "Go all the way down — chest near the floor!"
              : "Squat all the way down — thighs parallel!";
          }
          // Reset range trackers for next rep
          this.minAngleSeen = 180;
          this.maxAngleSeen = 0;
        } else {
          // Already UP or IDLE — show guidance
          this.state.phase = "idle";
          this.state.feedback = exercise === "pushup"
            ? "Get into push-up position and go down."
            : "Stand tall, then squat down.";
          this.minAngleSeen = 180;
          this.maxAngleSeen = 0;
        }
      }
    } else {
      // Mid-movement
      this.downFrames = 0;
      this.upFrames = 0;
      this.state.feedback = feedback;
    }

    return { state: { ...this.state }, isRep };
  }

  reset() {
    this.state = {
      repCount: 0, formScore: 0, lastAngle: 180, phase: "idle",
      feedback: "Get in position, Hunter.",
    };
    this.formHistory = [];
    this.minAngleSeen = 180;
    this.maxAngleSeen = 0;
    this.downFrames = 0;
    this.upFrames = 0;
  }

  getState(): RepCounterState { return { ...this.state }; }
}

// ─── Skeleton Drawing ─────────────────────────────────────────────────────────

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>,
  exercise: Exercise,
  rankColor: string,
  canvasWidth: number,
  canvasHeight: number
) {
  if (!landmarks || landmarks.length < 33) return;

  // NOTE: Do NOT clearRect here — the camera frame is already drawn by the caller.
  // The canvas elements are mirrored horizontally by the browser via scaleX(-1) in CSS,
  // so we can draw landmarks using standard unmirrored coordinates.
  const mx = (x: number) => x * canvasWidth;
  const my = (y: number) => y * canvasHeight;

  const highlightSet = new Set(HIGHLIGHT_JOINTS[exercise]);

  // Draw connections
  for (const [a, b] of SKELETON_CONNECTIONS) {
    const ptA = landmarks[a];
    const ptB = landmarks[b];
    if (!ptA || !ptB) continue;
    const visA = ptA.visibility ?? 1;
    const visB = ptB.visibility ?? 1;
    if (visA < 0.35 || visB < 0.35) continue;

    const isHighlighted = highlightSet.has(a) || highlightSet.has(b);

    ctx.beginPath();
    ctx.moveTo(mx(ptA.x), my(ptA.y));
    ctx.lineTo(mx(ptB.x), my(ptB.y));
    ctx.strokeStyle = isHighlighted ? rankColor : "rgba(100,150,255,0.7)";
    ctx.lineWidth = isHighlighted ? 3.5 : 2;
    ctx.globalAlpha = isHighlighted ? 0.95 : 0.6;
    ctx.stroke();
  }

  // Draw joints
  for (let i = 0; i < Math.min(landmarks.length, 33); i++) {
    const lm = landmarks[i];
    if (!lm) continue;
    const vis = lm.visibility ?? 1;
    if (vis < 0.35) continue;

    const x = mx(lm.x);
    const y = my(lm.y);
    const isHighlighted = highlightSet.has(i);

    // Outer glow ring for highlighted joints
    if (isHighlighted) {
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.strokeStyle = rankColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.35;
      ctx.stroke();
    }

    // Joint fill
    ctx.beginPath();
    ctx.arc(x, y, isHighlighted ? 8 : 4, 0, Math.PI * 2);
    ctx.fillStyle = isHighlighted ? rankColor : "#60a5fa";
    ctx.globalAlpha = isHighlighted ? 1 : 0.75;
    ctx.fill();

    // White center dot
    ctx.beginPath();
    ctx.arc(x, y, isHighlighted ? 3 : 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.9;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ─── MediaPipe Loader ─────────────────────────────────────────────────────────

export type OnResultsCallback = (
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>
) => void;

export async function loadMediaPipe(): Promise<any> {
  // Dynamically import to avoid SSR issues
  // @ts-ignore
  const { Pose, POSE_CONNECTIONS } = await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/pose.js");
  return { Pose, POSE_CONNECTIONS };
}

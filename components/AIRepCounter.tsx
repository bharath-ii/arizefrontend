"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Camera as CameraIcon, Play, Square, RotateCcw, AlertTriangle } from "lucide-react";
import { RepCounter, drawSkeleton, type Exercise, type RepCounterState } from "@/lib/repCounter";

interface AIRepCounterProps {
  rankColor?: string;
  onRepCounted?: (count: number, formScore: number) => void;
}

export default function AIRepCounter({ rankColor = "#7b5cff", onRepCounted }: AIRepCounterProps) {
  const videoRef       = useRef<HTMLVideoElement>(null);
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const poseRef        = useRef<any>(null);
  const counterRef     = useRef<RepCounter>(new RepCounter());
  const streamRef      = useRef<MediaStream | null>(null);
  const repPopRef      = useRef<HTMLDivElement>(null);

  const [exercise, setExercise]   = useState<Exercise>("pushup");
  const [status, setStatus]       = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [state, setState]         = useState<RepCounterState>({
    repCount: 0, formScore: 0, lastAngle: 180, phase: "idle",
    feedback: "Select exercise and start camera.",
  });
  const [isActive, setIsActive]   = useState(false);
  const [errorMsg, setErrorMsg]   = useState("");

  // Trigger rep pop animation
  const prevRepCount = useRef(0);
  useEffect(() => {
    if (state.repCount > prevRepCount.current) {
      prevRepCount.current = state.repCount;
      if (repPopRef.current) {
        repPopRef.current.style.animation = "none";
        void repPopRef.current.offsetWidth;
        repPopRef.current.style.animation = "repPop 0.35s ease";
      }
      onRepCounted?.(state.repCount, state.formScore);
    }
  }, [state.repCount]);

  // Dynamically inject MediaPipe scripts and read from window globals
  const loadMediaPipeScript = (src: string): Promise<void> =>
    new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
      const s = document.createElement("script");
      s.src = src;
      s.crossOrigin = "anonymous";
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });

  // Load MediaPipe
  const initPose = useCallback(async (videoEl: HTMLVideoElement) => {
    setStatus("loading");
    try {
      const BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404";
      const CAM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466862";

      await loadMediaPipeScript(`${BASE}/pose.js`);
      await loadMediaPipeScript(`${CAM_BASE}/camera_utils.js`);

      const w = window as any;
      if (!w.Pose || !w.Camera) throw new Error("MediaPipe globals not found after script load");

      const pose = new w.Pose({
        locateFile: (file: string) => `${BASE}/${file}`,
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });

      pose.onResults((results: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Set canvas internal resolution to match raw video frame
        const width = results.image.width;
        const height = results.image.height;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }

        // 1. Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 2. Draw camera frame directly (mirroring handled by CSS scaleX(-1))
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

        // 3. Draw skeleton on top (mx uses raw coordinates, mirrored by CSS)
        if (results.poseLandmarks) {
          drawSkeleton(ctx, results.poseLandmarks, exercise, rankColor, canvas.width, canvas.height);
          const { state: newState } = counterRef.current.process(results.poseLandmarks, exercise);
          setState(newState);
        }
      });

      poseRef.current = pose;

      const camera = new w.Camera(videoEl, {
        onFrame: async () => {
          if (poseRef.current) await poseRef.current.send({ image: videoEl });
        },
        width: 640,
        height: 480,
      });

      await camera.start();
      setStatus("ready");
    } catch (err: any) {
      console.error("MediaPipe load error:", err);
      setStatus("error");
      setErrorMsg("Failed to load AI model. Check your internet connection.");
    }
  }, [exercise, rankColor]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        await initPose(videoRef.current);
        setIsActive(true);
      }
    } catch (err: any) {
      setStatus("error");
      setErrorMsg("Camera access denied. Please allow camera permission.");
    }
  }, [initPose]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setIsActive(false);
    setStatus("idle");
  }, []);

  const resetCounter = useCallback(() => {
    counterRef.current.reset();
    setState({
      repCount: 0, formScore: 0, lastAngle: 180, phase: "idle",
      feedback: "Ready when you are, Hunter.",
    });
    prevRepCount.current = 0;
  }, []);

  // Cleanup on unmount
  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  const formColor = state.formScore >= 90 ? "#00ff88"
    : state.formScore >= 70 ? rankColor
    : state.formScore >= 50 ? "#ff7730"
    : "#ff3040";

  const phaseColor = state.phase === "down" ? "#ff3040" : state.phase === "up" ? "#00ff88" : "#4a5568";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Exercise selector */}
      <div style={{ display: "flex", gap: 10 }}>
        {(["pushup", "squat"] as Exercise[]).map((ex) => (
          <button
            key={ex}
            className={`btn ${exercise === ex ? "btn-primary" : "btn-ghost"}`}
            style={exercise === ex ? { borderColor: rankColor, color: rankColor, background: rankColor + "1a" } : {}}
            onClick={() => {
              setExercise(ex);
              counterRef.current.reset();
              setState(s => ({ ...s, repCount: 0, feedback: `Switched to ${ex === "pushup" ? "Push-ups" : "Squats"}.` }));
            }}
          >
            {ex === "pushup" ? "PUSH-UPS" : "SQUATS"}
          </button>
        ))}
      </div>

      {/* Camera + overlay */}
      <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", background: "#06060e", border: `1px solid ${rankColor}44`, aspectRatio: "4/3", maxHeight: 400 }}>
        <video
          ref={videoRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)", opacity: isActive ? 0 : 0 }}
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }}
        />

        {/* Phase indicator */}
        {isActive && (
          <div style={{ position: "absolute", top: 12, left: 12, padding: "4px 12px", borderRadius: 4, background: phaseColor + "33", border: `1px solid ${phaseColor}`, fontSize: 11, fontFamily: "var(--font-display)", letterSpacing: 3, color: phaseColor }}>
            {state.phase.toUpperCase()}
          </div>
        )}

        {/* Angle readout */}
        {isActive && (
          <div style={{ position: "absolute", top: 12, right: 12, padding: "4px 12px", borderRadius: 4, background: "#06060ecc", border: `1px solid ${rankColor}44`, fontSize: 12, fontFamily: "var(--font-mono)", color: rankColor }}>
            {Math.round(state.lastAngle)}°
          </div>
        )}

        {/* Loading overlay */}
        {status === "loading" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#06060ecc", gap: 12 }}>
            <div style={{ width: 48, height: 48, border: `3px solid ${rankColor}33`, borderTop: `3px solid ${rankColor}`, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
            <div style={{ fontFamily: "var(--font-display)", fontSize: 11, letterSpacing: 4, color: rankColor }}>LOADING AI MODEL</div>
          </div>
        )}

        {/* Idle state */}
        {!isActive && status !== "loading" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "#06060e" }}>
            <div style={{ opacity: 0.3 }}><CameraIcon size={48} /></div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 11, letterSpacing: 4, color: "var(--text-dim)" }}>CAMERA INACTIVE</div>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div style={{ position: "absolute", bottom: 12, left: 12, right: 12, padding: "10px 14px", borderRadius: 6, background: "#ff304022", border: "1px solid #ff304055", fontSize: 12, color: "#ff3040" }}>
            <AlertTriangle size={14} style={{ display: "inline", marginBottom: -2, marginRight: 4 }} /> {errorMsg}
          </div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12 }}>
        {/* Rep count */}
        <div className="card" style={{ borderColor: rankColor + "44", textAlign: "center", padding: "24px 16px" }}>
          <div className="section-label">REPS</div>
          <div ref={repPopRef} className="rep-counter-display" style={{ color: rankColor, fontSize: 72, textShadow: `0 0 40px ${rankColor}aa` }}>
            {state.repCount}
          </div>
        </div>

        {/* Form score */}
        <div className="card" style={{ textAlign: "center", padding: "24px 12px" }}>
          <div className="section-label">FORM</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, color: formColor, textShadow: `0 0 20px ${formColor}88` }}>
            {state.formScore || "--"}
          </div>
          <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--font-heading)", letterSpacing: 2, marginTop: 4 }}>SCORE</div>
        </div>

        {/* Phase / status */}
        <div className="card" style={{ textAlign: "center", padding: "24px 12px" }}>
          <div className="section-label">PHASE</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: phaseColor, letterSpacing: 3, marginTop: 8 }}>
            {state.phase.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Feedback bar */}
      {isActive && (
        <div style={{ padding: "12px 16px", borderRadius: 8, background: rankColor + "0d", border: `1px solid ${rankColor}33`, fontFamily: "var(--font-sub)", fontSize: 14, color: rankColor, letterSpacing: 0.5 }}>
          {state.feedback}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: "flex", gap: 10 }}>
        {!isActive ? (
          <button className="btn btn-primary btn-lg" style={{ flex: 1, borderColor: rankColor, color: rankColor, background: rankColor + "1a" }} onClick={startCamera}>
            <Play size={16} /> START CAMERA
          </button>
        ) : (
          <button className="btn btn-ghost btn-lg" style={{ flex: 1 }} onClick={stopCamera}>
            <Square size={16} /> STOP
          </button>
        )}
        <button className="btn btn-ghost" onClick={resetCounter}>
          <RotateCcw size={16} /> RESET
        </button>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes repPop { 0% { transform: scale(1); } 30% { transform: scale(1.35); filter: brightness(1.5); } 100% { transform: scale(1); filter: brightness(1); } }
      `}</style>
    </div>
  );
}

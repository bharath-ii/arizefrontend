"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "../../lib/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { Swords, ArrowRight, Shield, Eye, EyeOff } from "lucide-react";

const googleProvider = new GoogleAuthProvider();

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        router.push("/calories");
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: username });
        await setDoc(doc(db, "users", user.uid), {
          username,
          email,
          xp: 0,
          level: 1,
          createdAt: new Date()
        });
        router.push("/calories");
      }
    } catch (err: any) {
      setError(err.message?.replace("Firebase: ", "") || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Create user doc if it doesn't exist yet (first Google login)
      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          username: user.displayName || user.email?.split("@")[0] || "Hunter",
          email: user.email || "",
          xp: 0,
          level: 1,
          createdAt: new Date()
        });
      }
      router.push("/calories");
    } catch (err: any) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message?.replace("Firebase: ", "") || "Google sign-in failed.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Top border glow */}
        <div style={s.cardTopLine} />

        {/* Logo */}
        <div style={s.logoWrap}>
          <div style={s.logoIcon}>
            <Shield size={28} strokeWidth={1.5} color="#a0b0ff" />
          </div>
          <div style={s.logoRunes}>▲ ◆ ▲</div>
        </div>

        {/* Title */}
        <h1 style={s.title}>ARIZE SYSTEM</h1>
        <p style={s.subtitle}>
          {isLogin ? "Welcome back, Player." : "Awaken your potential. Begin here."}
        </p>

        {/* Divider */}
        <div style={s.divider}>
          <span style={s.dividerLine} />
          <Swords size={14} color="var(--text-dim)" />
          <span style={s.dividerLine} />
        </div>

        {/* Error */}
        {error && <div style={s.errorBox}>{error}</div>}

        {/* Google Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          style={googleLoading ? { ...s.googleBtn, opacity: 0.6 } : s.googleBtn}
        >
          {googleLoading ? (
            <span style={{ letterSpacing: 1 }}>CONNECTING...</span>
          ) : (
            <>
              {/* Google SVG Icon */}
              <svg width="18" height="18" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                <path fill="none" d="M0 0h48v48H0z"/>
              </svg>
              <span style={{ letterSpacing: 1 }}>CONTINUE WITH GOOGLE</span>
            </>
          )}
        </button>

        {/* OR divider */}
        <div style={s.orDivider}>
          <span style={s.orLine} />
          <span style={s.orText}>OR</span>
          <span style={s.orLine} />
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {!isLogin && (
            <div>
              <label style={s.label}>Hunter Name</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required={!isLogin}
                placeholder="Sung Jinwoo"
                style={s.input}
                onFocus={e => Object.assign((e.target as HTMLInputElement).style, s.inputFocus)}
                onBlur={e => Object.assign((e.target as HTMLInputElement).style, { borderColor: "var(--border2)", boxShadow: "none" })}
              />
            </div>
          )}

          <div>
            <label style={s.label}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="hunter@system.org"
              style={s.input}
              onFocus={e => Object.assign((e.target as HTMLInputElement).style, s.inputFocus)}
              onBlur={e => Object.assign((e.target as HTMLInputElement).style, { borderColor: "var(--border2)", boxShadow: "none" })}
            />
          </div>

          <div>
            <label style={s.label}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={{ ...s.input, paddingRight: 48 }}
                onFocus={e => Object.assign((e.target as HTMLInputElement).style, s.inputFocus)}
                onBlur={e => Object.assign((e.target as HTMLInputElement).style, { borderColor: "var(--border2)", boxShadow: "none" })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={s.eyeBtn}
              >
                {showPassword ? <EyeOff size={16} color="var(--text-dim)" /> : <Eye size={16} color="var(--text-dim)" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            style={loading ? { ...s.submitBtn, opacity: 0.5, cursor: "not-allowed" } : s.submitBtn}
          >
            {loading ? (
              <span style={{ letterSpacing: 2 }}>PROCESSING...</span>
            ) : (
              <>
                <span style={{ letterSpacing: 3 }}>{isLogin ? "ENTER SYSTEM" : "AWAKEN"}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Switch mode */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <button
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            style={s.switchBtn}
            onMouseEnter={e => ((e.target as HTMLElement).style.color = "var(--text)")}
            onMouseLeave={e => ((e.target as HTMLElement).style.color = "var(--solo-blue)")}
          >
            {isLogin ? "New to the System? Awaken here." : "Already a Player? Enter the System."}
          </button>
        </div>
      </div>

      <p style={s.footer}>ARIZE HUNTER ASSOCIATION © 2025</p>
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "var(--bg)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    position: "relative",
    overflow: "hidden",
    fontFamily: "var(--font-body)",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    background: "var(--surface)",
    border: "1px solid var(--border2)",
    borderRadius: 16,
    padding: 36,
    position: "relative",
    zIndex: 10,
    boxShadow: "0 0 40px rgba(30,30,80,0.5), 0 0 80px rgba(20,20,60,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
  },
  cardTopLine: {
    position: "absolute",
    top: 0,
    left: "10%",
    width: "80%",
    height: 1,
    background: "linear-gradient(90deg, transparent, var(--solo-blue), var(--shadow-purple), transparent)",
    borderRadius: 1,
  },
  logoWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 20,
  },
  logoIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    background: "linear-gradient(135deg, #1a1a55, #0d0d33)",
    border: "1px solid rgba(100,120,255,0.4)",
    boxShadow: "0 0 20px rgba(60,60,200,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  logoRunes: {
    fontSize: 10,
    color: "var(--text-dim)",
    letterSpacing: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: 700,
    textAlign: "center",
    letterSpacing: 6,
    marginBottom: 6,
    color: "var(--text)",
    fontFamily: "var(--font-display)",
    background: "linear-gradient(135deg, #ffffff 0%, #a0b0ff 50%, #7060cc 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    color: "var(--text-dim)",
    marginBottom: 20,
    letterSpacing: 1,
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: "var(--border2)",
  },
  errorBox: {
    padding: "12px 16px",
    background: "rgba(200,50,50,0.1)",
    border: "1px solid rgba(200,50,50,0.3)",
    borderRadius: 10,
    color: "#f87171",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 16,
  },
  googleBtn: {
    width: "100%",
    background: "var(--bg2)",
    border: "1px solid var(--border2)",
    borderRadius: 10,
    padding: "13px 20px",
    color: "var(--text)",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: 1,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    transition: "all 0.2s",
    fontFamily: "var(--font-display)",
    marginBottom: 4,
  },
  orDivider: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    margin: "20px 0",
  },
  orLine: {
    flex: 1,
    height: 1,
    background: "var(--border2)",
  },
  orText: {
    fontSize: 10,
    color: "var(--text-dim)",
    letterSpacing: 2,
    fontFamily: "var(--font-display)",
  },
  label: {
    display: "block",
    fontSize: 10,
    fontWeight: 600,
    color: "var(--text-dim)",
    textTransform: "uppercase" as const,
    letterSpacing: 2,
    marginBottom: 8,
    fontFamily: "var(--font-display)",
  },
  input: {
    width: "100%",
    background: "var(--bg2)",
    border: "1px solid var(--border2)",
    borderRadius: 10,
    padding: "14px 16px",
    color: "var(--text)",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box" as const,
    fontFamily: "var(--font-body)",
  },
  inputFocus: {
    borderColor: "var(--solo-blue)",
    boxShadow: "0 0 12px rgba(60,80,220,0.25)",
  },
  eyeBtn: {
    position: "absolute" as const,
    right: 14,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 4,
    display: "flex",
    alignItems: "center",
  },
  submitBtn: {
    marginTop: 8,
    width: "100%",
    background: "linear-gradient(135deg, #2a2a99, #1a1a66)",
    border: "1px solid rgba(80,100,220,0.4)",
    borderRadius: 10,
    padding: "15px 20px",
    color: "#c8d4ff",
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: 2,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    transition: "all 0.2s",
    boxShadow: "0 0 20px rgba(40,40,150,0.3)",
    fontFamily: "var(--font-display)",
  },
  switchBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 12,
    color: "var(--solo-blue)",
    letterSpacing: 0.5,
    transition: "color 0.2s",
    fontFamily: "var(--font-body)",
  },
  footer: {
    marginTop: 32,
    fontSize: 10,
    letterSpacing: 3,
    color: "var(--text-dim)",
    textAlign: "center",
    fontFamily: "var(--font-display)",
    opacity: 0.5,
  },
};

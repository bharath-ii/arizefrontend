"use client";
import { useState, useRef, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { Bot, Send, Loader2, ShieldAlert } from "lucide-react";

interface Message {
  role: "system" | "user";
  text: string;
}

interface AIChatProps {
  rankColor: string;
}

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function AIChat({ rankColor }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "system", text: "System online. Awaiting orders, Player. Ask me anything about your training, nutrition, or performance data." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const msg = input.trim();
    if (!msg || loading) return;
    setInput("");
    setError(null);
    setMessages(prev => [...prev, { role: "user", text: msg }]);
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        setError("You must be signed in to use the AI System.");
        setLoading(false);
        return;
      }

      const token = await user.getIdToken();
      const res = await fetch(`${BACKEND}/api/v1/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ message: msg }),
      });

      if (!res.ok) {
        const err = await res.json();
        // The backend returns {error: "...", details: "..."}. We want to see the details!
        const errorMessage = err.details || err.error || "System offline";
        throw new Error(errorMessage);
      }

      const data = await res.json();
      setMessages(prev => [...prev, { role: "system", text: data.reply }]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setMessages(prev => [...prev, { role: "system", text: "⚠ System error. Connection unstable, Player. Try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: 480, background: "var(--surface)", borderRadius: 12, border: `1px solid ${rankColor}33`, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: `1px solid ${rankColor}22`, background: rankColor + "0a" }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 6px #4ade80" }} />
        <Bot size={16} color={rankColor} />
        <span style={{ fontSize: 11, letterSpacing: 3, color: rankColor, fontFamily: "var(--font-heading)", fontWeight: 700 }}>
          THE SYSTEM — AI TRAINER
        </span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "82%",
              padding: "10px 14px",
              borderRadius: m.role === "user" ? "12px 12px 2px 12px" : "2px 12px 12px 12px",
              background: m.role === "user" ? rankColor + "22" : "var(--surface2)",
              border: `1px solid ${m.role === "user" ? rankColor + "44" : "var(--border)"}`,
              fontSize: 13,
              lineHeight: 1.6,
              color: m.role === "user" ? "var(--text)" : "var(--text)",
              whiteSpace: "pre-wrap",
            }}>
              {m.role === "system" && (
                <div style={{ fontSize: 9, letterSpacing: 3, color: rankColor, marginBottom: 5, fontWeight: 700 }}>◈ SYSTEM</div>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--text-muted)", fontSize: 12 }}>
            <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} color={rankColor} />
            <span style={{ color: rankColor, letterSpacing: 2, fontSize: 11 }}>SYSTEM PROCESSING...</span>
          </div>
        )}
        {error && (
          <div style={{ display: "flex", gap: 6, alignItems: "center", color: "#ef4444", fontSize: 12, padding: "8px 12px", background: "#ef444411", border: "1px solid #ef444433", borderRadius: 8 }}>
            <ShieldAlert size={14} /> {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px", borderTop: `1px solid ${rankColor}22`, display: "flex", gap: 10 }}>
        <input
          style={{
            flex: 1, background: "var(--surface2)", border: `1px solid ${rankColor}33`, borderRadius: 8,
            padding: "10px 14px", fontSize: 13, color: "var(--text)", outline: "none",
            fontFamily: "var(--font-body)",
          }}
          placeholder="Ask the System..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{
            background: rankColor + "22", border: `1px solid ${rankColor}55`, borderRadius: 8,
            padding: "10px 14px", cursor: loading || !input.trim() ? "not-allowed" : "pointer",
            color: rankColor, display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.15s ease", opacity: loading || !input.trim() ? 0.4 : 1,
          }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

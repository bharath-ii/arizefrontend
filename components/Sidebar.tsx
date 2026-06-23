"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Activity, Swords, CalendarDays, Map, Bot, Flame, BarChart3, Dumbbell, User, Megaphone } from "lucide-react";

const NAV_ITEMS = [
  { href: "/",           icon: <Activity size={18} />,     label: "Dashboard"      },
  { href: "/workout",    icon: <Swords size={18} />,       label: "Daily Quest"     },
  { href: "/history",    icon: <CalendarDays size={18} />, label: "Calendar"       },
  { href: "/roadmap",    icon: <Map size={18} />,          label: "Roadmap"         },
  { href: "/ai-trainer", icon: <Bot size={18} />,          label: "AI Trainer"     },
  { href: "/calories",   icon: <Flame size={18} />,        label: "Calories"       },
  { href: "/bmi",        icon: <BarChart3 size={18} />,    label: "BMI & Body"     },
  { href: "/tools",      icon: <Dumbbell size={18} />,     label: "Gym Tools"      },
  { href: "/profile",    icon: <User size={18} />,         label: "Hunter Profile" },
];

const SECTION_BREAKS: Record<string, string> = {
  "/ai-trainer": "AI FEATURES",
  "/calories":   "HEALTH TOOLS",
  "/profile":    "HUNTER",
};

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <img src="/logo.png" alt="ARIZE Logo" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", boxShadow: "0 0 10px rgba(168,85,247,0.4)" }} />
        <span className="sidebar-logo-text" style={{ fontSize: 24, letterSpacing: 4, margin: 0 }}>ARIZE</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">TRAINING</div>
        {NAV_ITEMS.map((item) => (
          <div key={item.href}>
            {SECTION_BREAKS[item.href] && (
              <div className="nav-section-label" style={{ marginTop: 8 }}>
                {SECTION_BREAKS[item.href]}
              </div>
            )}
            <Link href={item.href}>
              <div className={`nav-item ${pathname === item.href ? "active" : ""}`}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.href === "/ai-trainer" && (
                  <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: "var(--font-display)", letterSpacing: 1, color: "var(--solo-blue)", background: "var(--solo-blue)22", padding: "2px 6px", borderRadius: 3 }}>AI</span>
                )}
              </div>
            </Link>
          </div>
        ))}
      </nav>

      {/* Sidebar bottom */}
      <div style={{ padding: "12px", borderTop: "1px solid var(--border)" }}>
        <div className="ad-banner" style={{ minHeight: 120, fontSize: 10 }}>
          <Megaphone size={12} style={{ display: "inline", marginBottom: -2, marginRight: 4 }} /> AD SPACE<br />
          <span style={{ fontSize: 9, opacity: 0.5 }}>300×250 sidebar</span>
        </div>
      </div>

      <div style={{ padding: "10px 16px", fontSize: 10, color: "var(--text-dim)", letterSpacing: 2, fontFamily: "var(--font-mono)" }}>
        ARIZE v2.0 · SHADOW SYSTEM
      </div>
    </aside>
  );
}

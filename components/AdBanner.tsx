// AdBanner — wraps Google AdSense or shows a placeholder
// Replace the insideComment block with your real AdSense slot

"use client";
import { useEffect } from "react";

interface AdBannerProps {
  slot?: string;           // AdSense slot ID
  format?: "leaderboard" | "rectangle" | "sidebar";
  style?: React.CSSProperties;
}

const FORMAT_SIZES: Record<string, { w: string; h: string; label: string }> = {
  leaderboard: { w: "728px", h: "90px",  label: "728×90 Leaderboard" },
  rectangle:   { w: "300px", h: "250px", label: "300×250 Rectangle" },
  sidebar:     { w: "300px", h: "600px", label: "300×600 Sidebar" },
};

export default function AdBanner({ slot, format = "leaderboard", style }: AdBannerProps) {
  const size = FORMAT_SIZES[format];

  // Uncomment when you have a real AdSense publisher ID:
  // useEffect(() => {
  //   try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch {}
  // }, []);

  // Placeholder — remove this block and uncomment the ins tag below when live
  return (
    <div
      className={`ad-banner ad-banner-${format}`}
      style={{ minHeight: size.h, maxWidth: size.w, width: "100%", margin: "0 auto", ...style }}
    >
      📢 AD SPACE · {size.label}
    </div>
  );

  /*
  // Real AdSense (activate after adding your publisher ID to layout.tsx):
  return (
    <ins
      className="adsbygoogle"
      style={{ display: "block", minHeight: size.h, maxWidth: size.w, ...style }}
      data-ad-client="ca-pub-XXXXXXXXXXXX"
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
  */
}

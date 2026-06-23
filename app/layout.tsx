import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import LoadingOverlay from "@/components/LoadingOverlay";

export const metadata: Metadata = {
  title: "ARIZE — Solo Leveling Fitness System",
  description:
    "Level up your physique. 365 days. 100 levels. E to SS rank. AI-powered rep counting, 3D visualization, and real-time workout tracking. Arise, Hunter.",
  keywords: [
    "workout", "fitness", "AI trainer", "rep counter",
    "solo leveling", "arize", "gym", "calorie tracker",
  ],
  openGraph: {
    title: "ARIZE — Solo Leveling Fitness System",
    description: "AI-powered workout tracking. Arise, Hunter.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#030308",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google AdSense — replace ca-pub-XXXX with your publisher ID */}
        {/* <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXX" crossOrigin="anonymous" /> */}
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false}>
          {/* CRT scanline overlay */}
          <div className="crt-overlay" />
          <div className="crt-vignette" />
          {/* Grid background */}
          <div className="grid-bg" />
          <AuthProvider>
            <LoadingOverlay />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

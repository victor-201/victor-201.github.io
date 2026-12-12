"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import Particles from "@/components/Particles";

type CloudSpec = {
  top: string;
  left: string;
  width: number;
  opacity: number;
  duration: number;
  delay: number;
  depth: number;
};

// Many small clouds spread across the sky. `depth` controls how far each one
// shifts when the pointer moves (larger = closer to the viewer).
const CLOUDS: CloudSpec[] = [
  { top: "8%", left: "4%", width: 78, opacity: 0.9, duration: 84, delay: 0, depth: 34 },
  { top: "12%", left: "28%", width: 54, opacity: 0.72, duration: 66, delay: 8, depth: 22 },
  { top: "16%", left: "52%", width: 92, opacity: 0.86, duration: 98, delay: 3, depth: 40 },
  { top: "10%", left: "78%", width: 64, opacity: 0.8, duration: 76, delay: 14, depth: 28 },
  { top: "20%", left: "90%", width: 48, opacity: 0.68, duration: 62, delay: 21, depth: 18 },
  { top: "28%", left: "12%", width: 68, opacity: 0.78, duration: 88, delay: 5, depth: 28 },
  { top: "32%", left: "40%", width: 44, opacity: 0.58, duration: 58, delay: 17, depth: 16 },
  { top: "26%", left: "64%", width: 84, opacity: 0.82, duration: 104, delay: 9, depth: 38 },
  { top: "38%", left: "84%", width: 56, opacity: 0.7, duration: 72, delay: 2, depth: 24 },
  { top: "44%", left: "26%", width: 72, opacity: 0.76, duration: 94, delay: 12, depth: 32 },
  { top: "50%", left: "6%", width: 50, opacity: 0.64, duration: 64, delay: 25, depth: 20 },
  { top: "48%", left: "56%", width: 60, opacity: 0.72, duration: 80, delay: 7, depth: 26 },
  { top: "56%", left: "74%", width: 96, opacity: 0.82, duration: 110, delay: 18, depth: 42 },
  { top: "62%", left: "34%", width: 46, opacity: 0.6, duration: 60, delay: 1, depth: 16 },
  { top: "66%", left: "2%", width: 82, opacity: 0.76, duration: 102, delay: 11, depth: 34 },
  { top: "70%", left: "88%", width: 66, opacity: 0.7, duration: 86, delay: 27, depth: 28 },
  { top: "76%", left: "22%", width: 58, opacity: 0.7, duration: 70, delay: 6, depth: 22 },
  { top: "80%", left: "50%", width: 76, opacity: 0.74, duration: 90, delay: 20, depth: 32 },
  { top: "86%", left: "70%", width: 52, opacity: 0.62, duration: 68, delay: 4, depth: 20 },
  { top: "90%", left: "10%", width: 88, opacity: 0.74, duration: 106, delay: 16, depth: 34 },
];

function Cloud({ top, left, width, opacity, duration, delay, depth }: CloudSpec) {
  return (
    <div className="absolute" style={{ top, left }} aria-hidden="true">
      {/* Pointer parallax layer (mirrors the star attraction in dark mode) */}
      <div
        style={
          {
            "--cloud-depth": `${depth}px`,
            transform:
              "translate3d(calc(var(--cloud-mx, 0) * var(--cloud-depth)), calc(var(--cloud-my, 0) * var(--cloud-depth)), 0)",
            transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "transform",
          } as CSSProperties
        }
      >
        {/* Ambient drift layer */}
        <div
          style={{
            width,
            opacity,
            animation: `site-cloud-drift ${duration}s ease-in-out ${delay}s infinite alternate`,
            willChange: "transform",
          }}
        >
          <svg viewBox="0 0 160 100" className="h-auto w-full" fill="none">
            <ellipse cx="50" cy="65" rx="45" ry="30" fill="white" opacity="0.9" />
            <ellipse cx="85" cy="50" rx="40" ry="28" fill="white" opacity="0.95" />
            <ellipse cx="115" cy="60" rx="35" ry="25" fill="white" opacity="0.85" />
            <ellipse cx="72" cy="72" rx="56" ry="22" fill="white" opacity="0.8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * The single, site-wide background. Every page is transparent so this is the
 * only backdrop that paints behind the content:
 * - dark: starry night sky
 * - light: soft white-blue sky with small clouds
 */
export default function SiteBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";
  const cloudLayerRef = useRef<HTMLDivElement>(null);

  // Let the clouds follow the pointer, the same way the stars react in dark mode.
  useEffect(() => {
    if (isDark) return;
    const layer = cloudLayerRef.current;
    if (!layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      layer.style.setProperty("--cloud-mx", x.toFixed(3));
      layer.style.setProperty("--cloud-my", y.toFixed(3));
    };
    const reset = () => {
      layer.style.setProperty("--cloud-mx", "0");
      layer.style.setProperty("--cloud-my", "0");
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("mouseleave", reset);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("mouseleave", reset);
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-500",
        isDark
          ? "bg-[#04060f]"
          : "bg-[linear-gradient(180deg,#ffffff_0%,#f4faff_45%,#e0f2fe_100%)]"
      )}
    >
      {isDark ? (
        <>
          {/* Deep-space glow */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_-5%,rgba(59,89,166,0.32),transparent_62%)]" />
          <div className="absolute -left-[15%] top-[10%] h-[45vh] w-[45vh] rounded-full bg-indigo-900/20 blur-[120px]" />
          <div className="absolute -right-[10%] bottom-[5%] h-[50vh] w-[50vh] rounded-full bg-blue-950/25 blur-[140px]" />
          <Particles className="absolute inset-0" quantity={120} />
        </>
      ) : (
        <>
          {/* Pale blue daylight glow */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_-5%,rgba(125,211,252,0.5),transparent_62%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(180deg,transparent,rgba(186,230,253,0.55))]" />
          <div ref={cloudLayerRef} className="absolute inset-0">
            {CLOUDS.map((cloud, index) => (
              <Cloud key={index} {...cloud} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

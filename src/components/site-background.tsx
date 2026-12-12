"use client";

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
};

const CLOUDS: CloudSpec[] = [
  { top: "10%", left: "6%", width: 190, opacity: 0.95, duration: 80, delay: 0 },
  { top: "18%", left: "68%", width: 230, opacity: 0.9, duration: 95, delay: 6 },
  { top: "34%", left: "20%", width: 140, opacity: 0.75, duration: 70, delay: 12 },
  { top: "46%", left: "78%", width: 170, opacity: 0.8, duration: 88, delay: 3 },
  { top: "62%", left: "8%", width: 210, opacity: 0.85, duration: 100, delay: 9 },
  { top: "72%", left: "58%", width: 150, opacity: 0.7, duration: 75, delay: 15 },
  { top: "84%", left: "30%", width: 180, opacity: 0.6, duration: 92, delay: 5 },
];

function Cloud({ top, left, width, opacity, duration, delay }: CloudSpec) {
  return (
    <div
      className="absolute"
      style={{
        top,
        left,
        width,
        opacity,
        animation: `site-cloud-drift ${duration}s ease-in-out ${delay}s infinite alternate`,
        willChange: "transform",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 100" className="h-auto w-full" fill="none">
        <ellipse cx="50" cy="65" rx="45" ry="30" fill="white" opacity="0.9" />
        <ellipse cx="85" cy="50" rx="40" ry="28" fill="white" opacity="0.95" />
        <ellipse cx="115" cy="60" rx="35" ry="25" fill="white" opacity="0.85" />
        <ellipse cx="72" cy="72" rx="56" ry="22" fill="white" opacity="0.8" />
      </svg>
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
          <div className="absolute inset-0">
            {CLOUDS.map((cloud, index) => (
              <Cloud key={index} {...cloud} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

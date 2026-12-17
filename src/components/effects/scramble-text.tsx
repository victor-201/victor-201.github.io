import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import {
  playScrambleSound,
  stopScrambleSound,
  unlockScrambleAudio,
} from "./scramble-audio";

const SET = "/\\X<>+-=[]01";
const RUN_CLASS = "scramble-run";
const CELL_CLASS = "scramble-cell";
const STYLE_ID = "scramble-text-style";

function ensureStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
.${CELL_CLASS}{display:inline-block;text-align:center;white-space:pre}
.${RUN_CLASS}{text-shadow:-2px 0 #4fe0e8,2px 0 #f5cc55}
`;
  document.head.appendChild(style);
}

export interface ScrambleTextHandle {
  play: () => void;
}

interface ScrambleTextProps extends React.HTMLAttributes<HTMLElement> {
  text: string;
  className?: string;
  as?: "span" | "p";
}

const ScrambleText = forwardRef<ScrambleTextHandle, ScrambleTextProps>(
  ({ text, className, as = "span", onPointerEnter, onFocus, onClick, ...rest }, ref) => {
    const hostRef = useRef<HTMLElement | null>(null);
    const cellsRef = useRef<HTMLSpanElement[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const generationRef = useRef(0);

    // Keep a stable chars array so a parent re-render (hover state, locale toggle,
    // etc.) cannot tear down the running animation.
    const chars = useMemo(() => Array.from(text), [text]);

    const clearTimer = useCallback(() => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, []);

    const applyWidths = useCallback(() => {
      const host = hostRef.current;
      if (!host || typeof window === "undefined") return;
      const size = Number.parseFloat(window.getComputedStyle(host).fontSize);
      if (!Number.isFinite(size) || size <= 0) return;
      cellsRef.current.forEach((cell) => {
        const width = cell.getBoundingClientRect().width / size;
        if (Number.isFinite(width) && width > 0) cell.style.width = `${width}em`;
      });
    }, []);

    const show = useCallback(
      (done: number) => {
        cellsRef.current.forEach((cell, index) => {
          if (!cell) return;
          const char = chars[index];
          cell.textContent =
            index < done || char === " "
              ? char
              : SET[Math.floor(Math.random() * SET.length)];
        });
      },
      [chars],
    );

    const play = useCallback(() => {
      clearTimer();
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        show(chars.length);
        hostRef.current?.classList.remove(RUN_CLASS);
        stopScrambleSound();
        return;
      }

      const generation = generationRef.current;
      hostRef.current?.classList.add(RUN_CLASS);
      void unlockScrambleAudio()
        .then(playScrambleSound)
        .catch(() => {
          /* audio is optional; animation must still run */
        });

      const start = performance.now();
      timerRef.current = setInterval(() => {
        // Text changed (e.g. locale switch) -> abandon the old run cleanly.
        if (generationRef.current !== generation) {
          clearTimer();
          hostRef.current?.classList.remove(RUN_CLASS);
          stopScrambleSound();
          return;
        }

        const progress = (performance.now() - start) / 480;
        const done = Math.floor(
          (Math.max(0, progress - 0.25) / 0.75) * chars.length,
        );
        show(done);

        if (progress >= 1) {
          clearTimer();
          show(chars.length);
          hostRef.current?.classList.remove(RUN_CLASS);
          stopScrambleSound();
        }
      }, 45);
    }, [chars.length, clearTimer, show]);

    // Rebuild cells only when the actual text changes (not on every render).
    useEffect(() => {
      ensureStyles();
      const host = hostRef.current;
      if (!host) return;

      generationRef.current += 1;
      host.classList.remove(RUN_CLASS);
      stopScrambleSound();
      host.textContent = "";
      host.setAttribute("aria-label", text);
      cellsRef.current = chars.map((char) => {
        const cell = document.createElement("span");
        cell.textContent = char;
        cell.setAttribute("aria-hidden", "true");
        cell.className = CELL_CLASS;
        host.appendChild(cell);
        return cell;
      });
      applyWidths();
    }, [applyWidths, chars, text]);

    // Recalculate fixed widths once web fonts are ready, without rebuilding cells
    // (rebuilding mid-animation was resetting/breaking the effect).
    useEffect(() => {
      if (typeof document === "undefined" || !document.fonts?.ready) return;
      let cancelled = false;
      void document.fonts.ready.then(() => {
        if (!cancelled) applyWidths();
      });
      return () => {
        cancelled = true;
      };
    }, [applyWidths, text]);

    useEffect(() => {
      const unlock = () => {
        void unlockScrambleAudio().catch(() => {
          /* ignore */
        });
      };
      if (typeof window !== "undefined") {
        window.addEventListener("pointerdown", unlock, { capture: true });
        window.addEventListener("keydown", unlock, { capture: true });
      }
      return () => {
        if (typeof window !== "undefined") {
          window.removeEventListener("pointerdown", unlock, { capture: true });
          window.removeEventListener("keydown", unlock, { capture: true });
        }
      };
    }, []);

    useEffect(
      () => () => {
        clearTimer();
        stopScrambleSound();
      },
      [clearTimer],
    );

    useImperativeHandle(ref, () => ({ play }), [play]);

    const Tag = as;
    return (
      <Tag
        ref={hostRef as React.Ref<HTMLSpanElement & HTMLParagraphElement>}
        className={cn("inline-block whitespace-pre", className)}
        aria-label={text}
        onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
          play();
          onPointerEnter?.(event);
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => {
          play();
          onFocus?.(event);
        }}
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          play();
          onClick?.(event);
        }}
        {...rest}
      />
    );
  },
);

ScrambleText.displayName = "ScrambleText";

export function HoverScrambleText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  // ScrambleText already handles pointerenter/focus/click internally.
  return <ScrambleText text={text} className={className} />;
}

export default ScrambleText;

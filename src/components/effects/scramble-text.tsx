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
  // Same cyan/yellow fringe as the source, scaled by em so it stays proportional
  // at small label sizes instead of smearing into neighbouring characters.
  // Each cell reserves the original glyph's width (ghost) so swapping to random
  // glyphs during the scramble never changes layout size.
  style.textContent = `
.${CELL_CLASS}{position:relative;display:inline-block;text-align:center;white-space:pre;vertical-align:baseline}
.${CELL_CLASS} .scramble-live{position:absolute;inset:0;display:inline-block;text-align:center;white-space:pre;pointer-events:none}
.${CELL_CLASS} .scramble-ghost{visibility:hidden;white-space:pre}
.${RUN_CLASS}{text-shadow:-0.03em 0 #4fe0e8,0.03em 0 #f5cc55}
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

    const show = useCallback(
      (done: number) => {
        cellsRef.current.forEach((cell, index) => {
          if (!cell) return;
          const char = chars[index];
          const live = cell.firstElementChild as HTMLSpanElement | null;
          const next =
            index < done || char === " "
              ? char
              : SET[Math.floor(Math.random() * SET.length)];
          if (live) {
            if (live.textContent !== next) live.textContent = next;
          } else {
            cell.textContent = next;
          }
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
    // Cells are auto-width so at rest the text renders exactly like normal text.
    useEffect(() => {
      ensureStyles();
      const host = hostRef.current;
      if (!host) return;

      generationRef.current += 1;
      host.classList.remove(RUN_CLASS);
      stopScrambleSound();

      // Measure the natural (kerned) width first so the effect never changes layout.
      host.style.width = "";
      host.textContent = text;
      const naturalWidth = host.getBoundingClientRect().width;

      host.textContent = "";
      host.setAttribute("aria-label", text);
      if (naturalWidth > 0) {
        // Small buffer avoids wrap from kerning differences between split cells.
        host.style.width = `${Math.ceil(naturalWidth) + 1}px`;
      }

      cellsRef.current = chars.map((char) => {
        const cell = document.createElement("span");
        cell.setAttribute("aria-hidden", "true");
        cell.className = CELL_CLASS;

        // Ghost keeps the original glyph's width; live is absolutely positioned so
        // random glyph swaps during the scramble don't reflow neighbouring layout.
        const ghost = document.createElement("span");
        ghost.className = "scramble-ghost";
        ghost.textContent = char;

        const live = document.createElement("span");
        live.className = "scramble-live";
        live.textContent = char;

        cell.appendChild(ghost);
        cell.appendChild(live);
        host.appendChild(cell);
        return cell;
      });
    }, [chars, text]);

    // Trigger when hovering/focusing the whole interactive container (button/link),
    // not just the text span itself. This keeps the effect consistent for padded
    // controls where the pointer can be over the box but outside the text.
    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const trigger = host.closest<HTMLElement>(
        '[data-scramble-trigger], button, a[href], [role="button"], [role="menuitem"], [role="tab"]',
      );
      if (!trigger || trigger === host) return;

      const onEnter = () => play();
      const onFocusIn = () => play();
      trigger.addEventListener("pointerenter", onEnter);
      trigger.addEventListener("focusin", onFocusIn);
      return () => {
        trigger.removeEventListener("pointerenter", onEnter);
        trigger.removeEventListener("focusin", onFocusIn);
      };
    }, [play]);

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

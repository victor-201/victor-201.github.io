import React, { useCallback, useEffect, useImperativeHandle, useRef, forwardRef } from "react";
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
  const chars = Array.from(text);

  const show = useCallback(
    (done: number) => {
      cellsRef.current.forEach((cell, index) => {
        if (!cell) return;
        cell.textContent =
          index < done || chars[index] === " "
            ? chars[index]
            : SET[Math.floor(Math.random() * SET.length)];
      });
    },
    [chars],
  );

  const build = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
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

    const size = Number.parseFloat(getComputedStyle(host).fontSize);
    if (size) {
      cellsRef.current.forEach((cell) => {
        const width = cell.getBoundingClientRect().width / size;
        if (Number.isFinite(width) && width > 0) cell.style.width = `${width}em`;
      });
    }
  }, [chars, text]);

  const play = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      show(chars.length);
      return;
    }

    const host = hostRef.current;
    if (host) host.classList.add(RUN_CLASS);
    void unlockScrambleAudio().then(playScrambleSound);

    const start = performance.now();
    timerRef.current = setInterval(() => {
      const progress = (performance.now() - start) / 480;
      const done = Math.floor(
        (Math.max(0, progress - 0.25) / 0.75) * chars.length,
      );
      show(done);
      if (progress >= 1) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        show(chars.length);
        host?.classList.remove(RUN_CLASS);
        stopScrambleSound();
      }
    }, 45);
  }, [chars.length, show]);

  useEffect(() => {
    ensureStyles();
    build();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => build());
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopScrambleSound();
    };
  }, [build]);

  useEffect(() => {
    const unlock = () => {
      void unlockScrambleAudio();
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
  const ref = useRef<ScrambleTextHandle>(null);
  return (
    <ScrambleText
      ref={ref}
      text={text}
      className={className}
      onPointerEnter={() => ref.current?.play()}
      onFocus={() => ref.current?.play()}
      onClick={() => ref.current?.play()}
    />
  );
}

export default ScrambleText;

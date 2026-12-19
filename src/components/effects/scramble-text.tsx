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
const SIZER_CLASS = "scramble-sizer";
const LIVE_CLASS = "scramble-live";
const STYLE_ID = "scramble-text-style";

function ensureStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Same cyan/yellow fringe as the source, scaled by em so it stays proportional
  // at small label sizes instead of smearing into neighbouring characters.
  // Sizer keeps the original text in normal flow (real box size); live is
  // absolutely positioned on top so glyph swaps never affect layout.
  style.textContent = `
.${SIZER_CLASS}{visibility:hidden;white-space:pre}
.${LIVE_CLASS}{position:absolute;inset:0;white-space:pre;pointer-events:none}
.${RUN_CLASS} .${LIVE_CLASS}{text-shadow:-0.03em 0 #4fe0e8,0.03em 0 #f5cc55}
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
  /** auto = hover/focus/click; click = only on click; manual = only via ref.play() */
  trigger?: "auto" | "click" | "manual";
}

const ScrambleText = forwardRef<ScrambleTextHandle, ScrambleTextProps>(
  (
    {
      text,
      className,
      as = "span",
      trigger = "auto",
      onPointerEnter,
      onFocus,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const hostRef = useRef<HTMLElement | null>(null);
    const liveRef = useRef<HTMLSpanElement | null>(null);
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
        const live = liveRef.current;
        if (!live) return;
        live.textContent = chars
          .map((char, index) =>
            index < done || char === " "
              ? char
              : SET[Math.floor(Math.random() * SET.length)],
          )
          .join("");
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
      host.textContent = "";
      host.setAttribute("aria-label", text);

      // Sizer stays in normal flow and defines the box size (original text).
      // Live overlay renders the scramble animation on top without affecting layout.
      const sizer = document.createElement("span");
      sizer.className = SIZER_CLASS;
      sizer.textContent = text;
      sizer.setAttribute("aria-hidden", "true");

      const live = document.createElement("span");
      live.className = LIVE_CLASS;
      live.textContent = text;
      live.setAttribute("aria-hidden", "true");

      host.appendChild(sizer);
      host.appendChild(live);
      liveRef.current = live;
    }, [chars, text]);

    // Trigger when hovering/focusing the whole interactive container (button/link),
    // not just the text span itself. This keeps the effect consistent for padded
    // controls where the pointer can be over the box but outside the text.
    useEffect(() => {
      if (trigger !== "auto") return;
      const host = hostRef.current;
      if (!host) return;
      const triggerEl = host.closest<HTMLElement>(
        '[data-scramble-trigger], button, a[href], [role="button"], [role="menuitem"], [role="tab"]',
      );
      if (!triggerEl || triggerEl === host) return;

      const onEnter = () => play();
      const onFocusIn = () => play();
      triggerEl.addEventListener("pointerenter", onEnter);
      triggerEl.addEventListener("focusin", onFocusIn);
      return () => {
        triggerEl.removeEventListener("pointerenter", onEnter);
        triggerEl.removeEventListener("focusin", onFocusIn);
      };
    }, [play, trigger]);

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
        className={cn("relative inline-block whitespace-pre", className)}
        aria-label={text}
        onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
          if (trigger === "auto") play();
          onPointerEnter?.(event);
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => {
          if (trigger === "auto") play();
          onFocus?.(event);
        }}
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          if (trigger !== "manual") play();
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

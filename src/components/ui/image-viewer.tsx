"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from "lucide-react";
const clampNumber = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** The viewer keeps an 80% wide stage so the zoom controls frame the shot. */
const VIEWER_FIT_WIDTH = 0.8;
const VIEWER_FIT_HEIGHT = 0.88;

const ImageViewer = ({
  images,
  index,
  label,
  onClose,
  onNavigate,
  uniformHeight = false,
}: {
  images: string[];
  index: number;
  label: string;
  onClose: () => void;
  onNavigate: (delta: number) => void;
  uniformHeight?: boolean;
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const aspectsRef = useRef<number[]>([]);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [fitSize, setFitSize] = useState<{ width: number; height: number } | null>(null);
  const [displayedIndex, setDisplayedIndex] = useState(index);
  const [imageReady, setImageReady] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [outgoing, setOutgoing] = useState<{
    src: string;
    width: number;
    height: number;
    scale: number;
    offset: { x: number; y: number };
  } | null>(null);
  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const downOnStageRef = useRef(false);

  const applyView = useCallback((nextScale: number, nextOffset: { x: number; y: number }) => {
    scaleRef.current = nextScale;
    offsetRef.current = nextOffset;
    setScale(nextScale);
    setOffset(nextOffset);
  }, []);

  const limitsFor = useCallback((nextScale: number) => {
    const stage = stageRef.current;
    const image = imgRef.current;
    if (!stage || !image) return { x: 0, y: 0 };
    return {
      x: Math.max(0, (image.offsetWidth * nextScale - stage.clientWidth) / 2),
      y: Math.max(0, (image.offsetHeight * nextScale - stage.clientHeight) / 2),
    };
  }, []);

  const zoomAt = useCallback(
    (rawScale: number, clientX: number, clientY: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const nextScale = clampNumber(rawScale, 0.6, 5);
      const rect = stage.getBoundingClientRect();
      const mx = clientX - (rect.left + rect.width / 2);
      const my = clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / scaleRef.current;
      const limits = limitsFor(nextScale);
      applyView(nextScale, {
        x: clampNumber(mx + (offsetRef.current.x - mx) * ratio, -limits.x, limits.x),
        y: clampNumber(my + (offsetRef.current.y - my) * ratio, -limits.y, limits.y),
      });
    },
    [applyView, limitsFor],
  );

  const reset = useCallback(() => applyView(1, { x: 0, y: 0 }), [applyView]);

  // Keep the natural aspect ratio at every size. In uniformHeight mode all
  // images share one display height (only the width follows their ratio).
  const fitSizeFor = useCallback(
    (stage: HTMLDivElement, naturalWidth: number, naturalHeight: number) => {
      const aspect = naturalWidth / naturalHeight;
      const maxWidth = stage.clientWidth * VIEWER_FIT_WIDTH;
      const maxHeight = stage.clientHeight * VIEWER_FIT_HEIGHT;
      const height =
        uniformHeight && aspectsRef.current.length
          ? Math.min(maxHeight, maxWidth / Math.max(...aspectsRef.current))
          : Math.min(maxHeight, maxWidth / aspect);
      return { width: Math.round(height * aspect), height: Math.round(height) };
    },
    [uniformHeight],
  );

  // Scale every screenshot up to the same fitted size, so low-resolution
  // captures fill the stage just like high-resolution ones.
  const computeFit = useCallback(() => {
    const stage = stageRef.current;
    const image = imgRef.current;
    if (!stage || !image || !image.naturalWidth || !image.naturalHeight) return;
    setFitSize(fitSizeFor(stage, image.naturalWidth, image.naturalHeight));
  }, [fitSizeFor]);

  useEffect(() => {
    if (!uniformHeight) return;
    let cancelled = false;
    void Promise.all(
      images.map(
        (src) =>
          new Promise<number>((resolve) => {
            const preload = new Image();
            preload.onload = () => resolve(preload.naturalWidth / preload.naturalHeight);
            preload.onerror = () => resolve(0);
            preload.src = src;
          }),
      ),
    ).then((aspects) => {
      if (cancelled) return;
      aspectsRef.current = aspects.filter((aspect) => aspect > 0);
      computeFit();
    });
    return () => {
      cancelled = true;
    };
  }, [images, uniformHeight, computeFit]);

  useEffect(() => {
    const frame = requestAnimationFrame(computeFit);
    window.addEventListener("resize", computeFit);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", computeFit);
    };
  }, [computeFit]);

  // Crossfade to the next screenshot: keep the current frame visible until the
  // incoming image is decoded, then scale/blur it away behind the new one.
  useEffect(() => {
    if (index === displayedIndex) return;
    const nextSrc = images[index];
    const preload = new Image();
    let cancelled = false;
    let settled = false;

    const reveal = () => {
      if (cancelled || settled) return;
      settled = true;

      const current = imgRef.current;
      if (current) {
        setOutgoing({
          src: images[displayedIndex],
          width: current.offsetWidth,
          height: current.offsetHeight,
          scale: scaleRef.current,
          offset: offsetRef.current,
        });
      }

      const stage = stageRef.current;
      if (stage && preload.naturalWidth && preload.naturalHeight) {
        setFitSize(fitSizeFor(stage, preload.naturalWidth, preload.naturalHeight));
      }

      scaleRef.current = 1;
      offsetRef.current = { x: 0, y: 0 };
      setScale(1);
      setOffset({ x: 0, y: 0 });
      setDragging(false);
      setImageReady(false);
      setDisplayedIndex(index);
      setFrameKey((key) => key + 1);
    };

    preload.src = nextSrc;
    preload.onload = reveal;
    preload.onerror = reveal;
    // decode() avoids a blank frame appearing mid-transition on slower devices.
    if (typeof preload.decode === "function") {
      void preload.decode().then(reveal, reveal);
    }
    if (preload.complete) reveal();

    return () => {
      cancelled = true;
      preload.onload = null;
      preload.onerror = null;
    };
  }, [displayedIndex, fitSizeFor, images, index]);

  useEffect(() => {
    if (!outgoing || !imageReady) return;
    const timeout = window.setTimeout(() => setOutgoing(null), 340);
    return () => window.clearTimeout(timeout);
  }, [imageReady, outgoing]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      const factor = Math.exp(-event.deltaY * unit * 0.0015);
      const nextScale = clampNumber(scaleRef.current * factor, 0.6, 5);
      const rect = stage.getBoundingClientRect();
      const mx = event.clientX - (rect.left + rect.width / 2);
      const my = event.clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / scaleRef.current;
      const image = imgRef.current;
      const maxX = image
        ? Math.max(0, (image.offsetWidth * nextScale - stage.clientWidth) / 2)
        : 0;
      const maxY = image
        ? Math.max(0, (image.offsetHeight * nextScale - stage.clientHeight) / 2)
        : 0;
      const nextOffset = {
        x: clampNumber(mx + (offsetRef.current.x - mx) * ratio, -maxX, maxX),
        y: clampNumber(my + (offsetRef.current.y - my) * ratio, -maxY, maxY),
      };
      scaleRef.current = nextScale;
      offsetRef.current = nextOffset;
      setScale(nextScale);
      setOffset(nextOffset);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    downOnStageRef.current = event.target === event.currentTarget;
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offsetRef.current.x,
      originY: offsetRef.current.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    if (scaleRef.current <= 1.02) return;
    const limits = limitsFor(scaleRef.current);
    applyView(scaleRef.current, {
      x: clampNumber(drag.originX + dx, -limits.x, limits.x),
      y: clampNumber(drag.originY + dy, -limits.y, limits.y),
    });
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    if (!drag.moved && downOnStageRef.current) onClose();
  };

  const handleDoubleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (scaleRef.current > 1.05) reset();
    else zoomAt(2.5, event.clientX, event.clientY);
  };

  const zoomStep = (factor: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    zoomAt(scaleRef.current * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  const buttonClass =
    "flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} — ${index + 1}`}
      className="viewer-backdrop-in fixed inset-0 z-[95] select-none bg-black/40"
    >
      <div
        ref={stageRef}
        data-lenis-prevent
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`absolute inset-0 flex touch-none items-center justify-center overflow-hidden ${
          scale > 1.02 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
        }`}
      >
        {outgoing && (
          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
            <div className={imageReady ? "viewer-frame-out" : undefined}>
              <img
                src={outgoing.src}
                alt=""
                aria-hidden
                draggable={false}
                className="block object-contain"
                style={{
                  width: outgoing.width,
                  height: outgoing.height,
                  transform: `translate3d(${outgoing.offset.x}px, ${outgoing.offset.y}px, 0) scale(${outgoing.scale})`,
                }}
              />
            </div>
          </div>
        )}

        <div
          key={frameKey}
          className={`relative z-10 ${imageReady ? "viewer-frame-in" : ""}`}
          style={imageReady ? undefined : { opacity: 0 }}
        >
          <img
            ref={imgRef}
            src={images[displayedIndex]}
            alt={`${label} — ${displayedIndex + 1}`}
            draggable={false}
            onLoad={() => {
              computeFit();
              setImageReady(true);
            }}
            onError={() => setImageReady(true)}
            className="block h-auto max-h-[88vh] w-auto max-w-[80vw] object-contain will-change-transform"
            style={{
              width: fitSize?.width,
              height: fitSize?.height,
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              transition: dragging ? "none" : "transform 90ms ease-out",
            }}
          />
        </div>
      </div>

      <div className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-black/60 p-1 text-white shadow-xl backdrop-blur">
        <button
          type="button"
          onClick={() => zoomStep(1 / 1.35)}
          aria-label="Zoom out"
          className={buttonClass}
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Reset zoom"
          className="min-w-12 rounded-full px-1 py-1 text-xs font-semibold tabular-nums text-white transition hover:bg-white/15 active:scale-95"
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          onClick={() => zoomStep(1.35)}
          aria-label="Zoom in"
          className={buttonClass}
        >
          <Plus className="h-4 w-4" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-white/20" />
        <button
          type="button"
          onClick={reset}
          aria-label="Fit to screen"
          className={buttonClass}
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close" className={buttonClass}>
          <X className="h-4 w-4" />
        </button>
      </div>

      {images.length > 1 && (
        <>
          {/* Arrows sit in the gutters outside the 80vw image rail, never on top of it. */}
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous image"
            className="absolute left-0 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur transition hover:bg-black/70 active:scale-95 sm:left-[calc(10vw-3rem)] sm:h-10 sm:w-10"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next image"
            className="absolute right-0 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur transition hover:bg-black/70 active:scale-95 sm:right-[calc(10vw-3rem)] sm:h-10 sm:w-10"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </>
      )}

      <p className="pointer-events-none absolute inset-x-0 bottom-3 z-20 text-center text-xs font-medium text-white/80">
        {label} · {index + 1}/{images.length}
      </p>
    </div>
  );
};
export interface ImageOverlayProps {
  images: string[];
  label: string;
  onClose: () => void;
  initialIndex?: number;
  uniformHeight?: boolean;
}

/** Shared full-screen image viewer (same component used by projects and certificates). */
export const ImageOverlay = ({
  images,
  label,
  onClose,
  initialIndex = 0,
  uniformHeight = false,
}: ImageOverlayProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const imageCount = images.length;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => (current + 1) % imageCount);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => (current - 1 + imageCount) % imageCount);
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [onClose, imageCount]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const stopPropagation = (event: Event) => event.stopPropagation();
    node.addEventListener("mousedown", stopPropagation);
    node.addEventListener("touchstart", stopPropagation);
    return () => {
      node.removeEventListener("mousedown", stopPropagation);
      node.removeEventListener("touchstart", stopPropagation);
    };
  }, []);

  return createPortal(
    <div ref={rootRef} className="fixed inset-0 z-[1100]">
      <ImageViewer
        key={images.join("|")}
        images={images}
        index={index}
        label={label}
        onClose={onClose}
        onNavigate={(delta) =>
          setIndex((current) => (current + delta + imageCount) % imageCount)
        }
        uniformHeight={uniformHeight}
      />
    </div>,
    document.body,
  );
};

export default ImageOverlay;
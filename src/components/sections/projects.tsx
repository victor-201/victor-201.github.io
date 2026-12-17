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
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalTrigger,
} from "../ui/animated-modal";
import { FloatingDock } from "../ui/floating-dock";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

import projects, { Project } from "@/components/projects-data";
import type { ProjectScreenshotGallery } from "@/data/project-screenshots";
import { useLocale } from "@/locales/use-locale";
import { SectionHeader } from "./section-header";
import { HoverScrambleText } from "../effects/scramble-text";

import SectionWrapper from "../ui/section-wrapper";

const ProjectsSection = () => {
  const { t } = useLocale();
  return (
    <SectionWrapper id="projects">
      <SectionHeader id='projects' title={t("common", "nav.projects")} />
      <div className="grid grid-cols-1 md:grid-cols-3">
        {projects.slice(0, 6).map((project) => (
          <Modall key={project.src} project={project} />
        ))}
      </div>
    </SectionWrapper>
  );
};
function useProjectLocale(project: Project) {
  const { t } = useLocale();
  const items = t("projects", "items") || [];
  return Array.isArray(items) ? items.find((p: { id: string }) => p.id === project.id) : null;
}

const GalleryCover = ({
  gallery,
  label,
  projectTitle,
  onOpen,
}: {
  gallery: ProjectScreenshotGallery;
  label: string;
  projectTitle: string;
  onOpen: () => void;
}) => {
  const { t } = useLocale();
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 22, mass: 0.35 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 22, mass: 0.35 });
  const rotateX = useTransform(smoothY, [0, 100], reduceMotion ? [0, 0] : [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [0, 100], reduceMotion ? [0, 0] : [-5, 5]);
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${smoothX}% ${smoothY}%, rgba(255,255,255,0.36), transparent 68%)`;
  const rimLight = useMotionTemplate`radial-gradient(180px circle at ${smoothX}% ${smoothY}%, rgba(255,255,255,0.85), transparent 70%)`;

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 100);
  };

  const resetPointer = () => {
    pointerX.set(50);
    pointerY.set(50);
  };

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onBlur={resetPointer}
      data-no-cursor-hover
      aria-label={`${label} — ${gallery.images.length} ${t("projects", "screenshots") || "screenshots"}`}
      style={{ perspective: "900px" }}
      className="group relative aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-lg border border-black/10 bg-black/5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:border-white/10 dark:bg-white/5 dark:focus-visible:ring-white/50"
    >
      <motion.span
        aria-hidden
        style={{ rotateX, rotateY, scale: 1.03 }}
        className="pointer-events-none absolute inset-0 block will-change-transform"
      >
        <img
          src={gallery.cover}
          alt={`${projectTitle} — ${label}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </motion.span>

      <motion.span
        aria-hidden
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300 group-focus-visible:opacity-100 group-hover:opacity-100"
      />
      <motion.span
        aria-hidden
        style={{
          background: rimLight,
          padding: "1px",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
        className="pointer-events-none absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-focus-visible:opacity-100 group-hover:opacity-100"
      />

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-focus-visible:opacity-100 group-hover:opacity-100 max-lg:opacity-100 [@media(hover:none)]:opacity-100">
        <span className="flex items-center justify-center rounded-full border border-white/30 bg-black/35 px-4 py-1.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none">
          +{gallery.images.length}
        </span>
      </span>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/90 via-black/45 to-transparent p-3 pt-10 text-white">
        <span className="text-sm font-medium transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          {label}
        </span>
        <ArrowUpRight className="h-4 w-4 -translate-x-1 translate-y-1 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
      </span>
    </button>
  );
};

const Modall = ({ project }: { project: Project }) => {
  const projectLocale = useProjectLocale(project);
  return (
    <div className="flex items-center justify-center" data-no-cursor-hover>
      <Modal>
        <ModalTrigger className="bg-transparent flex justify-center group/modal-btn">
          <div
            className="relative w-100 h-auto rounded-lg overflow-hidden"
            style={{ aspectRatio: "3/2" }}
          >
            <img
              className="absolute w-full h-full top-0 left-0 hover:scale-[1.05] transition-all object-cover"
              src={project.src}
              alt={projectLocale?.title || ""}
              width={300}
              height={300}
            />
            <div className="pointer-events-none absolute bottom-0 left-0 h-1/2 w-full bg-linear-to-t from-white via-white/85 to-transparent dark:from-black dark:via-black/85">
              <div className="flex h-full flex-col items-start justify-end p-6">
                <div className="text-left text-lg text-foreground">{projectLocale?.title}</div>
                <div className="w-fit rounded-lg bg-foreground px-2 text-xs text-background">
                  {projectLocale?.category}
                </div>
              </div>
            </div>
          </div>
        </ModalTrigger>
        <ModalBody className="md:max-w-4xl">
          <ModalContent>
            <ProjectContents project={project} />
          </ModalContent>
        </ModalBody>
      </Modal>
    </div>
  );
};
export default ProjectsSection;

const ProjectContents = ({ project }: { project: Project }) => {
  const { t } = useLocale();
  const items = t("projects", "items") || [];
  const projectLocale = Array.isArray(items) ? items.find((p: { id: string }) => p.id === project.id) : null;
  const galleries = project.galleries?.filter((gallery) => gallery.images.length > 0) ?? [];
  const [activeGallery, setActiveGallery] = useState<ProjectScreenshotGallery | null>(null);
  const closeGallery = useCallback(() => setActiveGallery(null), []);

  return (
    <>
      <h4 className="text-lg md:text-2xl text-foreground dark:text-neutral-100 font-bold text-center mb-8">
        {projectLocale?.title}
      </h4>
      <div className="flex w-full min-w-0 flex-col md:flex-row md:justify-evenly max-w-screen overflow-hidden md:overflow-visible">
        <div className="flex flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
          <p className="text-sm mt-1 text-muted-foreground dark:text-neutral-500">
            {t("common", "section.frontend")}
          </p>
          {project.skills.frontend?.length > 0 && (
            <FloatingDock items={project.skills.frontend} />
          )}
        </div>
        {project.skills.backend?.length > 0 && (
          <div className="flex flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
            <p className="text-sm mt-1 text-muted-foreground dark:text-neutral-500">
              {t("common", "section.backend")}
            </p>
            <FloatingDock items={project.skills.backend} />
          </div>
        )}
      </div>
      <div>
        <p className="font-mono">
          {projectLocale?.description}
        </p>
        {galleries.length > 0 && (
          <div className="mt-6 mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {galleries.map((gallery) => {
              const label = t("projects", `gallery.${gallery.id}`) || gallery.id;
              return (
                <GalleryCover
                  key={gallery.id}
                  gallery={gallery}
                  label={label}
                  projectTitle={projectLocale?.title || project.id}
                  onOpen={() => setActiveGallery(gallery)}
                />
              );
            })}
          </div>
        )}
                <div className="flex flex-col md:flex-row items-center justify-start gap-3 my-3 mb-8 flex-wrap">
          {project.links ? project.links.map((link) => (
            <a
              key={link.url}
              className="font-mono underline flex gap-2"
              rel="noopener"
              target="_new"
              href={link.url}
            >
              <span className="px-2 py-1 bg-black text-white dark:bg-white dark:text-black text-sm rounded-md border border-black">
                <HoverScrambleText text={link.label} />
                <ArrowUpRight className="ml-3 w-5 h-5 inline" />
              </span>
            </a>
          )) : (
            <a
              className="font-mono underline flex gap-2"
              rel="noopener"
              target="_new"
              href={project.live}
            >
              <span className="px-2 py-1 bg-black text-white dark:bg-white dark:text-black text-sm rounded-md border border-black">
                <HoverScrambleText text={t("common", "buttons.visitWebsite") as string} />
                <ArrowUpRight className="ml-3 w-5 h-5 inline" />
              </span>
            </a>
          )}
          {project.github && (
            <a
              className="font-mono underline flex gap-2"
              rel="noopener"
              target="_new"
              href={project.github}
            >
              <span className="px-2 py-1 bg-black text-white dark:bg-white dark:text-black text-sm rounded-md border border-black">
                <HoverScrambleText text={t("common", "buttons.github") as string} />
                <ArrowUpRight className="ml-3 w-5 h-5 inline" />
              </span>
            </a>
          )}
          {project.apk && (
            <a
              className="font-mono underline flex gap-2"
              rel="noopener"
              target="_new"
              href={project.apk}
            >
              <span className="px-2 py-1 bg-green-700 text-white dark:bg-green-600 dark:text-white text-sm rounded-md border border-green-700">
                <HoverScrambleText text="Download APK" />
                <ArrowUpRight className="ml-3 w-5 h-5 inline" />
              </span>
            </a>
          )}
        </div>
{projectLocale?.techStack && (
          <>
            <h3 className="font-mono text-lg font-bold my-4 mt-8">{t("common", "section.techStack")}</h3>
            <p className="font-mono mb-2">{projectLocale?.techStack}</p>
          </>
        )}
      </div>
      {activeGallery && (
        <ScreenshotViewerOverlay
          key={activeGallery.id}
          gallery={activeGallery}
          projectTitle={projectLocale?.title || project.id}
          onClose={closeGallery}
        />
      )}
    </>
  );
};

const ScreenshotViewerOverlay = ({
  gallery,
  projectTitle,
  onClose,
}: {
  gallery: ProjectScreenshotGallery;
  projectTitle: string;
  onClose: () => void;
}) => {
  const { t } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const label = t("projects", `gallery.${gallery.id}`) || gallery.id;
  const imageCount = gallery.images.length;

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
    // Capture phase so the project modal's own Escape handler does not also close.
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [onClose, imageCount]);

  useEffect(() => {
    // Keep the parent modal open: its outside-click listener is on document.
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
      <ScreenshotViewer
        key={gallery.id}
        images={gallery.images}
        index={index}
        label={`${projectTitle} — ${label}`}
        onClose={onClose}
        onNavigate={(delta) => setIndex((current) => (current + delta + imageCount) % imageCount)}
      />
    </div>,
    document.body,
  );
};

const clampNumber = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** The viewer keeps an 80% wide stage so the zoom controls frame the shot. */
const VIEWER_FIT_WIDTH = 0.8;
const VIEWER_FIT_HEIGHT = 0.88;

const ScreenshotViewer = ({
  images,
  index,
  label,
  onClose,
  onNavigate,
}: {
  images: string[];
  index: number;
  label: string;
  onClose: () => void;
  onNavigate: (delta: number) => void;
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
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

  // Scale every screenshot up to the same fitted size, so low-resolution
  // captures fill the stage just like high-resolution ones.
  const computeFit = useCallback(() => {
    const stage = stageRef.current;
    const image = imgRef.current;
    if (!stage || !image || !image.naturalWidth || !image.naturalHeight) return;
    const factor = Math.min(
      (stage.clientWidth * VIEWER_FIT_WIDTH) / image.naturalWidth,
      (stage.clientHeight * VIEWER_FIT_HEIGHT) / image.naturalHeight,
    );
    setFitSize({
      width: Math.round(image.naturalWidth * factor),
      height: Math.round(image.naturalHeight * factor),
    });
  }, []);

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
        const factor = Math.min(
          (stage.clientWidth * VIEWER_FIT_WIDTH) / preload.naturalWidth,
          (stage.clientHeight * VIEWER_FIT_HEIGHT) / preload.naturalHeight,
        );
        setFitSize({
          width: Math.round(preload.naturalWidth * factor),
          height: Math.round(preload.naturalHeight * factor),
        });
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
  }, [displayedIndex, images, index]);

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

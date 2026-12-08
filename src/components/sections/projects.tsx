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
    <div className="flex items-center justify-center">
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
            <div className="absolute w-full h-1/2 bottom-0 left-0 bg-linear-to-t from-black via-black/85 to-transparent pointer-events-none">
              <div className="flex flex-col h-full items-start justify-end p-6">
                <div className="text-lg text-left">{projectLocale?.title}</div>
                <div className="text-xs bg-white text-black rounded-lg w-fit px-2">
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
      <h4 className="text-lg md:text-2xl text-neutral-600 dark:text-neutral-100 font-bold text-center mb-8">
        {projectLocale?.title}
      </h4>
      <div className="flex w-full min-w-0 flex-col md:flex-row md:justify-evenly max-w-screen overflow-hidden md:overflow-visible">
        <div className="flex flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
          <p className="text-sm mt-1 text-neutral-600 dark:text-neutral-500">
            {t("common", "section.frontend")}
          </p>
          {project.skills.frontend?.length > 0 && (
            <FloatingDock items={project.skills.frontend} />
          )}
        </div>
        {project.skills.backend?.length > 0 && (
          <div className="flex flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
            <p className="text-sm mt-1 text-neutral-600 dark:text-neutral-500">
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
                {link.label}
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
                {t("common", "buttons.visitWebsite")}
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
                {t("common", "buttons.github")}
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
                📱 Download APK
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
      <ScreenshotLightbox
        key={activeGallery?.id ?? "closed"}
        gallery={activeGallery}
        projectTitle={projectLocale?.title || project.id}
        onClose={closeGallery}
      />
    </>
  );
};

const ScreenshotLightbox = ({
  gallery,
  projectTitle,
  onClose,
}: {
  gallery: ProjectScreenshotGallery | null;
  projectTitle: string;
  onClose: () => void;
}) => {
  const { t } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const label = gallery ? t("projects", `gallery.${gallery.id}`) || gallery.id : "";

  const imageCount = gallery?.images.length ?? 0;

  useEffect(() => {
    if (!gallery) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (viewerIndex !== null) {
          setViewerIndex(null);
        } else {
          onClose();
        }
        return;
      }
      if (viewerIndex === null) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setViewerIndex((current) => (current === null ? null : (current + 1) % imageCount));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setViewerIndex((current) =>
          current === null ? null : (current - 1 + imageCount) % imageCount,
        );
      }
    };
    // Capture phase so the project modal's own Escape handler does not also close.
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [gallery, onClose, viewerIndex, imageCount]);

  useEffect(() => {
    if (!gallery) return;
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
  }, [gallery]);

  if (!gallery) return null;

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${projectTitle} — ${label}`}
      className={`fixed inset-0 flex items-center justify-center ${
        viewerIndex !== null ? "z-[1100]" : "z-[80]"
      }`}
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 h-full w-full cursor-default bg-transparent"
        onClick={onClose}
      />
      <div className="pointer-events-auto relative flex h-[80dvh] max-h-[90%] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-transparent bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="group absolute right-4 top-4 z-20 text-neutral-700 transition hover:text-black dark:text-neutral-300 dark:hover:text-white"
        >
          <X className="h-4 w-4 transition duration-200 group-hover:rotate-3 group-hover:scale-125" />
        </button>
        <div className="flex min-h-0 flex-1 flex-col p-3 md:p-10">
          <div className="mb-3 min-w-0 pr-10 md:mb-5">
            <p className="truncate text-[11px] uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
              {projectTitle}
            </p>
            <h3 className="truncate text-lg font-bold md:text-2xl">{label}</h3>
          </div>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md border border-black/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:border-white/10"
            data-lenis-prevent
          >
            <div className="flex w-full flex-col items-center gap-3 p-3 md:p-4">
              {gallery.images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setViewerIndex(index)}
                  aria-label={`${label} — ${index + 1} — ${t("projects", "screenshots") || "screenshots"}`}
                  className="group/image relative block w-full cursor-zoom-in rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:focus-visible:ring-white/50"
                >
                  <img
                    src={src}
                    alt={`${label} — ${index + 1}`}
                    loading="lazy"
                    className="block h-auto w-full rounded-lg border border-black/10 bg-black/5 object-contain transition group-hover/image:brightness-105 dark:border-white/10 dark:bg-white/5"
                  />
                  <span className="pointer-events-none absolute inset-0 rounded-lg bg-black/0 transition group-hover/image:bg-black/10" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {viewerIndex !== null && (
        <ScreenshotViewer
          key={`${gallery.id}-${viewerIndex}`}
          images={gallery.images}
          index={viewerIndex}
          label={label}
          onClose={() => setViewerIndex(null)}
          onNavigate={(delta) =>
            setViewerIndex((current) =>
              current === null ? null : (current + delta + imageCount) % imageCount,
            )
          }
        />
      )}
    </div>,
    document.body,
  );
};

const clampNumber = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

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
      className="fixed inset-0 z-[95] select-none bg-black/95"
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
        <img
          ref={imgRef}
          src={images[index]}
          alt={`${label} — ${index + 1}`}
          draggable={false}
          className="block h-auto max-h-[88vh] w-auto max-w-[92vw] object-contain will-change-transform"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? "none" : "transform 90ms ease-out",
          }}
        />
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
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur transition hover:bg-black/70 active:scale-95 md:left-4"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next image"
            className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur transition hover:bg-black/70 active:scale-95 md:right-4"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <p className="pointer-events-none absolute inset-x-0 bottom-3 z-20 text-center text-xs font-medium text-white/80">
        {label} · {index + 1}/{images.length}
      </p>
    </div>
  );
};

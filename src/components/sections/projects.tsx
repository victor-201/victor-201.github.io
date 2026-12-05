"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalTrigger,
} from "../ui/animated-modal";
import { FloatingDock } from "../ui/floating-dock";
import { ArrowUpRight, Plus, X } from "lucide-react";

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
                <button
                  key={gallery.id}
                  type="button"
                  onClick={() => setActiveGallery(gallery)}
                  aria-label={`${label} — ${gallery.images.length} ${t("projects", "screenshots") || "screenshots"}`}
                  className="group relative aspect-[3/2] w-full overflow-hidden rounded-lg border border-black/10 bg-black/5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:border-white/10 dark:bg-white/5 dark:focus-visible:ring-white/50"
                >
                  <img
                    src={gallery.cover}
                    alt={`${projectLocale?.title || project.id} — ${label}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity duration-200 group-focus-visible:opacity-100 group-hover:opacity-100 max-lg:opacity-100 [@media(hover:none)]:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-black shadow-lg">
                      <Plus className="h-5 w-5" />
                    </span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/90 via-black/45 to-transparent p-3 pt-10 text-white">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] leading-4">
                      {gallery.images.length}
                    </span>
                  </span>
                </button>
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
  const label = gallery ? t("projects", `gallery.${gallery.id}`) || gallery.id : "";

  useEffect(() => {
    if (!gallery) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    // Capture phase so the project modal's own Escape handler does not also close.
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [gallery, onClose]);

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
      className="fixed inset-0 z-[80] flex items-center justify-center"
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 h-full w-full cursor-default bg-black/50 backdrop-blur-[10px]"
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
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {gallery.images.length} {t("projects", "screenshots")}
            </p>
          </div>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-md border border-black/10 dark:border-white/10"
            data-lenis-prevent
          >
            <div className="mx-auto flex w-full flex-col items-center gap-3 p-3 md:p-4">
              {gallery.images.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt={`${label} — ${index + 1}`}
                  loading="lazy"
                  className="mx-auto block h-auto max-h-[calc(80dvh-14rem)] w-auto max-w-full rounded-lg border border-black/10 bg-black/5 object-contain dark:border-white/10 dark:bg-white/5"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

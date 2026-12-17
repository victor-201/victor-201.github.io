"use client";
import {
  useCallback,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalTrigger,
} from "../ui/animated-modal";
import { FloatingDock } from "../ui/floating-dock";
import { ArrowUpRight } from "lucide-react";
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
import { ImageOverlay } from "@/components/ui/image-viewer";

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
        <ImageOverlay
          key={activeGallery.id}
          images={activeGallery.images}
          label={`${projectLocale?.title || project.id} — ${
            t("projects", `gallery.${activeGallery.id}`) || activeGallery.id
          }`}
          onClose={closeGallery}
        />
      )}
    </>
  );
};

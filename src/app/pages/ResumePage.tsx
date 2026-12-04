import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Download } from "lucide-react";
import { useLocale } from "@/locales/use-locale";
import {
  personal,
  education,
  freelance,
  projects,
  skills,
  cvFile,
  sections,
} from "@/data/resume";

const PAPER_W = 794;
const FALL_DURATION = 2.8;

const projectLinks: Record<string, { label: string; href: string }[]> = {
  "ev-charging": [
    { label: "GitHub", href: "https://github.com/victor-201/ev-charging-orchestration-platform" },
    { label: "Admin Demo", href: "https://victor-ev-admin.pages.dev/" },
    { label: "Kiosk Demo", href: "https://victor-ev-kiosk.pages.dev/" },
  ],
  studyhub: [
    { label: "GitHub", href: "https://github.com/victor-201/studyhub-platform" },
    { label: "Demo", href: "https://victor-studyhub.pages.dev/" },
  ],
  victorfolio: [
    { label: "GitHub", href: "https://github.com/victor-201/victor-201.github.io" },
    { label: "Demo", href: "https://victorfolio.pages.dev/" },
  ],
};

export default function ResumePage() {
  const { t } = useLocale();
  const [footerOverlap, setFooterOverlap] = useState(0);
  const [landed, setLanded] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.title = t("common", "resume.pageTitle") || "Resume — Nguyen Van Thang";
  }, [t]);

  useEffect(() => {
    const handleScroll = () => {
      const footers = document.querySelectorAll("footer");
      const siteFooter = footers[footers.length - 1];
      setFooterOverlap(siteFooter ? Math.max(0, window.innerHeight - siteFooter.getBoundingClientRect().top) : 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const [spawn] = useState(() => {
    if (typeof window === "undefined") return { x: 320, y: -320 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxOffset = Math.max(0, (vw - PAPER_W) / 2);
    return {
      x: Math.min(Math.max(vw * 0.32, 160), Math.max(maxOffset, 220)),
      y: -(vh * 0.3) - 40,
    };
  });

  // One slow landing, followed by one slow and regular sway. No stacked cycles.
  const progress = useMotionValue(reduceMotion ? 1 : 0);
  const enterX = useTransform(progress, (p: number) => spawn.x * (1 - p));
  const enterY = useTransform(progress, (p: number) => spawn.y * (1 - p));
  const rot = useMotionValue(0);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const scale = useMotionValue(1);
  const sway = useMotionValue(0);
  const bend = useTransform(sway, (value: number) => value * 0.35);
  const skew = useTransform(sway, (value: number) => value * 0.15);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(1);
      return;
    }

    const animations = [
      animate(progress, 1, { duration: FALL_DURATION, ease: [0.22, 0.85, 0.3, 1], onComplete: () => setLanded(true) }),
      animate(rot, [0, 8, 3, -1, 0], { duration: FALL_DURATION, times: [0, 0.35, 0.6, 0.82, 1], ease: "easeInOut" }),
      animate(rotX, [0, -4, 2, -0.6, 0], { duration: FALL_DURATION, times: [0, 0.35, 0.6, 0.82, 1], ease: "easeInOut" }),
      animate(rotY, [0, -6, 2.5, -0.8, 0], { duration: FALL_DURATION, times: [0, 0.35, 0.6, 0.82, 1], ease: "easeInOut" }),
      animate(scale, [0.96, 1.02, 1], { duration: FALL_DURATION, times: [0, 0.55, 1], ease: "easeOut" }),
      animate(sway, [2.4, -1.6, 1, -0.6, 0], { duration: FALL_DURATION, times: [0, 0.3, 0.55, 0.8, 1], ease: "easeInOut" }),
    ];

    return () => animations.forEach((animation) => animation.stop());
  }, [reduceMotion, progress, rot, rotX, rotY, scale, sway]);

  useEffect(() => {
    if (!landed || reduceMotion) return;
    const animation = animate(sway, [-0.8, 0.6, -0.8], {
      duration: 12,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "loop",
    });
    return () => animation.stop();
  }, [landed, reduceMotion, sway]);

  const downloadResume = () => {
    const link = document.createElement("a");
    link.href = cvFile.path;
    link.download = cvFile.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="resume-page-wrapper relative min-h-screen bg-transparent px-3 pb-24 pt-[100px] sm:px-6 print:min-h-0 print:bg-white print:p-0">
      <style>{`
        @page { size: A4; margin: 0; }
        .resume-sheet {
          width: 210mm;
          min-height: 297mm;
          box-sizing: border-box;
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
          font-synthesis: none;
          font-weight: 400;
          font-size: 10pt;
          line-height: 1.25;
        }
        .resume-sheet h1,
        .resume-sheet h2,
        .resume-sheet h3,
        .resume-sheet strong { color: #171717; }
        .resume-sheet h2 { color: #24364b; font-size: 11pt; border-bottom: 1px solid #b8bec5; padding-bottom: 3px; margin: 0 0 4px; letter-spacing: .45px; }
        .resume-sheet h3 { font-size: 10.5pt; margin: 0; line-height: 1.25; }
        .resume-sheet p { margin: 3px 0; font-weight: 400; }
        .resume-sheet li { margin: 1px 0; font-weight: 400; }
        .resume-sheet a { color: #344b63; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; }
        .resume-sheet a:focus-visible { outline: 2px solid #24364b; outline-offset: 2px; }
        .resume-section { margin-top: 7px; }
        .resume-entry { margin-bottom: 5px; break-inside: avoid; }
        .resume-meta { font-size: 9pt; color: #444; }
        .resume-fall-path { perspective: 2200px; }
        @media screen and (max-width: 820px) {
          .resume-sheet { width: 100%; min-height: 0; padding: 20px; font-size: 10pt; }
          .resume-fall-path { width: 100%; }
        }
        @media screen and (max-width: 480px) {
          .resume-sheet { padding: 16px; font-size: 11pt; line-height: 1.42; }
          .resume-sheet h1 { font-size: 21pt; }
          .resume-sheet .resume-role { font-size: 11pt; }
          .resume-sheet .resume-meta { font-size: 10pt; }
          .resume-sheet h3 { font-size: 11pt; }
          .resume-sheet li { margin: 4px 0; }
          .resume-section { margin-top: 15px; }
          .resume-entry { margin-bottom: 12px; }
        }
        @media print {
          html, body { width: 210mm !important; margin: 0 !important; background: white !important; color: #171717 !important; }
          body > div:has(.resume-page-wrapper) > :not(.resume-page-wrapper),
          body > div:not(:has(.resume-page-wrapper)),
          #cursor-root { display: none !important; }
          .resume-page-wrapper { width: 210mm !important; padding: 0 !important; margin: 0 !important; min-height: 0 !important; }
          .resume-sheet { width: 210mm !important; min-height: 297mm !important; padding: 0 !important; box-shadow: none !important; }
          .resume-fall-path, .resume-sheet { transform: none !important; animation: none !important; filter: none !important; opacity: 1 !important; }
          .resume-section { break-inside: avoid; }
        }
        @media (prefers-reduced-motion: reduce) {
          .resume-fall-path, .resume-sheet { transform: none !important; animation: none !important; filter: none !important; opacity: 1 !important; }
        }
      `}</style>

      <div className="mx-auto flex max-w-[210mm] justify-center overflow-visible">
        <motion.div
          className="resume-fall-path my-5 shrink-0 print:m-0"
          style={{ x: enterX, y: enterY, rotate: rot, rotateX: rotX, rotateY: rotY, scale }}
        >
          <motion.main
            className="resume-sheet relative bg-white px-[13mm] py-[13mm] shadow-[0_2px_12px_rgba(0,0,0,0.13)] sm:rounded-sm print:shadow-none"
            style={{ transformOrigin: "50% 0%", transformPerspective: 2200, rotateX: bend, skewX: skew }}
          >
            <article>
              <header className="mb-1 text-center">
                <h1 className="m-0 text-[25pt] font-bold leading-[1.12] tracking-[0.3px]">{personal.fullName.toUpperCase()}</h1>
                <p className="resume-role m-0 text-[12pt] font-bold tracking-[1px] text-[#24364b]">{personal.role.toUpperCase()}</p>
                <p className="resume-meta m-0">
                  {personal.location}
                  <span className="mx-2 text-[#6b7280]">·</span>
                  <a href={personal.github.url} target="_blank" rel="noreferrer">github.com/victor-201</a>
                  <span className="mx-2 text-[#6b7280]">·</span>
                  <a href={personal.website.url} target="_blank" rel="noreferrer">{personal.website.label}</a>
                </p>
              </header>

              <section className="resume-section" aria-labelledby="resume-summary">
                <h2 id="resume-summary">PROFESSIONAL SUMMARY</h2>
                <p>{personal.bio}</p>
              </section>

              <section className="resume-section" aria-labelledby="resume-experience">
                <h2 id="resume-experience">{sections.freelance.toUpperCase()}</h2>
                <div className="resume-entry">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-bold">{freelance.title}</h3>
                    <time className="resume-meta whitespace-nowrap">{freelance.period}</time>
                  </div>
                  <p className="resume-meta">
                    {freelance.location} · Product:{" "}
                    <a href="https://chongscam.vn/" target="_blank" rel="noreferrer">chongscam.vn</a>
                  </p>
                  <ul className="list-disc pl-[17px]">
                    {freelance.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                </div>
              </section>

              <section className="resume-section" aria-labelledby="resume-projects">
                <h2 id="resume-projects">{sections.projects.toUpperCase()}</h2>
                {projects.map((project) => (
                  <div key={project.id} className="resume-entry">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3>{project.title}</h3>
                      <time className="resume-meta whitespace-nowrap">{project.period}</time>
                    </div>
                    <p className="resume-meta">
                      {project.type}
                      {projectLinks[project.id]?.map((link) => (
                        <span key={link.href}>
                          <span className="mx-2 text-[#6b7280]">·</span>
                          <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
                        </span>
                      ))}
                    </p>
                    <ul className="list-disc pl-[17px]">
                      {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  </div>
                ))}
              </section>

              <section className="resume-section" aria-labelledby="resume-skills">
                <h2 id="resume-skills">{sections.skills.toUpperCase()}</h2>
                <div>
                  {skills.map((group) => (
                    <p key={group.category} className="my-[2px]">
                      <strong>{group.category}:</strong> {group.items.join(", ")}
                    </p>
                  ))}
                </div>
              </section>

              <section className="resume-section" aria-labelledby="resume-education">
                <h2 id="resume-education">{sections.education.toUpperCase()}</h2>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3>{education.institution}</h3>
                  <time className="resume-meta whitespace-nowrap">{education.period}</time>
                </div>
                <p>{education.degree} · GPA: {education.gpa} · {education.graduationNote}</p>
              </section>
            </article>
          </motion.main>
        </motion.div>
      </div>

      <div className="fixed right-6 z-40 transition-[bottom] duration-150 print:hidden sm:right-8" style={{ bottom: `${24 + footerOverlap}px` }}>
        <button
          type="button"
          onClick={downloadResume}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-zinc-950/90 px-5 py-3 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all hover:border-[#24364b]/60 hover:bg-zinc-900 active:scale-95"
          title={t("common", "resume.downloadResume")}
        >
          <Download className="h-4 w-4" />
          {t("common", "resume.downloadResume")}
        </button>
      </div>
    </div>
  );
}

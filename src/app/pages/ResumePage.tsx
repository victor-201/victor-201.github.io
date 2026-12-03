import { useEffect, useState } from "react";
import {
  animate,
  motion,
  type Easing,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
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
const FALL_DURATION = 3.4;

const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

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

  // Keep the original falling-paper entrance and gentle floating motion.
  const progress = useMotionValue(reduceMotion ? 1 : 0);
  const enterX = useTransform(progress, (p: number) => spawn.x * (1 - easeOutCubic(smooth(p))));
  const enterY = useTransform(progress, (p: number) => spawn.y * (1 - easeOutQuart(smooth(p))));
  const rot = useMotionValue(0);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const scale = useMotionValue(1);
  const bend1 = useMotionValue(0);
  const bend2 = useMotionValue(0);
  const shear = useMotionValue(0);
  const bend1s = useSpring(bend1, { stiffness: 42, damping: 12, mass: 1.6 });
  const bend2s = useSpring(bend2, { stiffness: 60, damping: 15, mass: 1.3 });
  const shears = useSpring(shear, { stiffness: 30, damping: 12, mass: 2 });
  const bend = useTransform([bend1s, bend2s], ([a, b]: number[]) => a + 0.45 * b);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(1);
      return;
    }

    const ease: Easing[] = ["easeIn", "easeOut", "easeInOut", "easeInOut"];
    const animations = [
      animate(progress, 1, { duration: FALL_DURATION, ease: "linear", onComplete: () => setLanded(true) }),
      animate(rot, [0, 13, 7, -3, 1.6, 0], { duration: FALL_DURATION, times: [0, 0.28, 0.5, 0.7, 0.85, 1], ease: "easeInOut" }),
      animate(rotX, [0, -6, 3, -1.2, 0.5, 0], { duration: FALL_DURATION, times: [0, 0.28, 0.5, 0.7, 0.85, 1], ease: "easeInOut" }),
      animate(rotY, [0, -9, 4, -2, 0.8, 0], { duration: FALL_DURATION, times: [0, 0.28, 0.5, 0.7, 0.85, 1], ease: "easeInOut" }),
      animate(scale, [0, 1.05, 1.015, 1.004, 1.001, 1], { duration: FALL_DURATION, times: [0, 0.28, 0.5, 0.7, 0.85, 1], ease: "easeInOut" }),
      animate(bend1, [0, 5.5, 2.2, 0.4, 0], { duration: FALL_DURATION, times: [0, 0.3, 0.55, 0.8, 1], ease }),
      animate(bend2, [0, 1.6, -1, 0.3, 0], { duration: FALL_DURATION, times: [0, 0.32, 0.58, 0.82, 1], ease }),
      animate(shear, [0, 2.2, 0.9, 0.25, 0], { duration: FALL_DURATION, times: [0, 0.3, 0.55, 0.8, 1], ease }),
    ];

    return () => animations.forEach((animation) => animation.stop());
  }, [reduceMotion, progress, rot, rotX, rotY, scale, bend1, bend2, shear]);

  useEffect(() => {
    if (!landed || reduceMotion) return;
    const animations = [
      animate(bend1, [0, 1.5, -1.05, 0.5, -1.3, 0], { duration: 7.4, times: [0, 0.16, 0.4, 0.62, 0.84, 1], ease: "easeInOut", repeat: Infinity }),
      animate(bend2, [0, 0.8, -0.5, 0.25, -0.65, 0], { duration: 10.6, times: [0, 0.2, 0.44, 0.66, 0.88, 1], ease: "easeInOut", repeat: Infinity }),
      animate(shear, [0, 0.32, -0.2, 0.12, -0.28, 0], { duration: 5.9, times: [0, 0.17, 0.4, 0.62, 0.84, 1], ease: "easeInOut", repeat: Infinity }),
    ];
    return () => animations.forEach((animation) => animation.stop());
  }, [landed, reduceMotion, bend1, bend2, shear]);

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
        .resume-sheet { width: 210mm; min-height: 297mm; box-sizing: border-box; }
        .resume-fall-path { perspective: 2200px; }
        .resume-section { margin-top: 9px; }
        .resume-heading { font-size: 11pt; font-weight: 700; letter-spacing: .025em; border-bottom: 1px solid #aeb8c4; padding-bottom: 3px; margin-bottom: 5px; }
        .resume-entry { margin-bottom: 7px; break-inside: avoid; }
        .resume-sheet a { color: #344b63; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; }
        .resume-sheet a:focus-visible { outline: 2px solid #344b63; outline-offset: 2px; }
        @media screen and (max-width: 820px) {
          .resume-sheet { width: 100%; min-height: 0; }
          .resume-fall-path { width: 100%; }
        }
        @media print {
          html, body { width: 210mm !important; margin: 0 !important; background: white !important; color: #171717 !important; }
          body > div:has(.resume-page-wrapper) > :not(.resume-page-wrapper),
          body > div:not(:has(.resume-page-wrapper)),
          #cursor-root { display: none !important; }
          .resume-page-wrapper { width: 210mm !important; padding: 0 !important; margin: 0 !important; min-height: 0 !important; }
          .resume-sheet { width: 210mm !important; min-height: 297mm !important; padding: 13mm !important; box-shadow: none !important; border: 0 !important; border-radius: 0 !important; }
          .resume-fall-path, .resume-sheet { transform: none !important; animation: none !important; filter: none !important; opacity: 1 !important; }
          .resume-section { break-inside: avoid; }
          .resume-sheet article { font-size: 9pt !important; line-height: 1.22 !important; }
          .resume-sheet ul { margin: 2px 0; }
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
            className="resume-sheet relative bg-white px-[13mm] py-[13mm] text-[#171717] shadow-[0_18px_60px_rgba(0,0,0,0.24)] sm:rounded-sm print:shadow-none"
            style={{ transformOrigin: "50% 0%", transformPerspective: 2200, rotateX: bend, skewX: shears }}
          >
            <article className="text-[9pt] leading-[1.27] sm:text-[9.5pt]">
              <div className="mb-3 text-center">
                <h1 className="m-0 text-[24pt] font-bold leading-tight tracking-[0.01em] sm:text-[25pt]">{personal.fullName.toUpperCase()}</h1>
                <p className="my-1 text-[11pt] font-bold tracking-[0.09em] text-[#24364b]">{personal.role.toUpperCase()}</p>
                <p className="text-[9pt] text-[#444]">{personal.location}</p>
                <p className="mt-1 text-[9pt]">
                  <a href={personal.github.url} target="_blank" rel="noreferrer">github.com/victor-201</a>
                  <span className="mx-2 text-[#6b7280]">·</span>
                  <a href={personal.website.url} target="_blank" rel="noreferrer">{personal.website.label}</a>
                </p>
              </div>

              <section className="resume-section" aria-labelledby="resume-summary">
                <h2 id="resume-summary" className="resume-heading">PROFESSIONAL SUMMARY</h2>
                <p>{personal.bio}</p>
              </section>

              <section className="resume-section" aria-labelledby="resume-experience">
                <h2 id="resume-experience" className="resume-heading">{sections.freelance.toUpperCase()}</h2>
                <div className="resume-entry">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-bold">{freelance.title}</h3>
                    <span className="text-[9pt] text-[#444]">{freelance.period}</span>
                  </div>
                  <p className="my-0.5 text-[9pt] text-[#555]">
                    {freelance.location} · Product:{" "}
                    <a href="https://chongscam.vn/" target="_blank" rel="noreferrer">chongscam.vn</a>
                  </p>
                  <ul className="list-disc space-y-0.5 pl-[17px]">
                    {freelance.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                </div>
              </section>

              <section className="resume-section" aria-labelledby="resume-projects">
                <h2 id="resume-projects" className="resume-heading">{sections.projects.toUpperCase()}</h2>
                {projects.map((project) => (
                  <div key={project.id} className="resume-entry">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="font-bold">{project.title}</h3>
                      <span className="text-[9pt] text-[#444]">{project.period}</span>
                    </div>
                    <p className="my-0.5 text-[9pt] text-[#555]">
                      {project.type}
                      {projectLinks[project.id]?.map((link) => (
                        <span key={link.href}>
                          <span className="mx-1.5 text-[#6b7280]">·</span>
                          <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
                        </span>
                      ))}
                    </p>
                    <ul className="list-disc space-y-0.5 pl-[17px]">
                      {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  </div>
                ))}
              </section>

              <section className="resume-section" aria-labelledby="resume-skills">
                <h2 id="resume-skills" className="resume-heading">{sections.skills.toUpperCase()}</h2>
                <div className="space-y-0.5">
                  {skills.map((group) => (
                    <p key={group.category}>
                      <strong>{group.category}:</strong> {group.items.join(", ")}
                    </p>
                  ))}
                </div>
              </section>

              <section className="resume-section" aria-labelledby="resume-education">
                <h2 id="resume-education" className="resume-heading">{sections.education.toUpperCase()}</h2>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-bold">{education.institution}</h3>
                  <span className="text-[9pt] text-[#444]">{education.period}</span>
                </div>
                <p className="mt-0.5">
                  {education.degree} · GPA: {education.gpa} · {education.graduationNote}
                </p>
              </section>
            </article>
          </motion.main>
        </motion.div>
      </div>

      <div className="fixed right-6 z-40 transition-[bottom] duration-150 print:hidden sm:right-8" style={{ bottom: `${24 + footerOverlap}px` }}>
        <button
          type="button"
          onClick={downloadResume}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-zinc-950/90 px-5 py-3 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all hover:border-[#B9863C]/60 hover:bg-zinc-900 active:scale-95"
          title={t("common", "resume.downloadResume")}
        >
          <Download className="h-4 w-4 text-[#B9863C]" />
          {t("common", "resume.downloadResume")}
        </button>
      </div>
    </div>
  );
}

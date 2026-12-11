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
const FALL_DURATION = 3.2;
const SWAY_AMPLITUDE = 0.7;
const SWAY_DURATION = 14;

const projectLinks: Record<string, { label: string; href: string }[]> = {
  "ev-charging": [
    { label: "GitHub", href: "https://github.com/Victor-201/ev-charging-orchestration-platform" },
    { label: "Admin Demo", href: "https://victor-ev-admin.pages.dev/" },
    { label: "Kiosk Demo", href: "https://victor-ev-kiosk.pages.dev/" },
  ],
  studyhub: [
    { label: "GitHub", href: "https://github.com/Victor-201/studyhub-platform" },
    { label: "Demo", href: "https://victor-studyhub.pages.dev/" },
  ],
  victorfolio: [
    { label: "GitHub", href: "https://github.com/Victor-201/victor-201.github.io" },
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

  // One slow landing, then a single low-amplitude sway (no stacked/fast cycles).
  const progress = useMotionValue(reduceMotion ? 1 : 0);
  const enterX = useTransform(progress, (p: number) => spawn.x * (1 - p));
  const enterY = useTransform(progress, (p: number) => spawn.y * (1 - p));
  const rot = useMotionValue(0);
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const scale = useMotionValue(1);
  const sway = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(1);
      return;
    }

    const animations = [
      animate(progress, 1, {
        duration: FALL_DURATION,
        ease: [0.22, 0.85, 0.3, 1],
        onComplete: () => setLanded(true),
      }),
      animate(rot, [0, 7, 2.5, -0.8, 0], {
        duration: FALL_DURATION,
        times: [0, 0.35, 0.6, 0.82, 1],
        ease: "easeInOut",
      }),
      animate(rotX, [0, -3.5, 1.6, -0.5, 0], {
        duration: FALL_DURATION,
        times: [0, 0.35, 0.6, 0.82, 1],
        ease: "easeInOut",
      }),
      animate(rotY, [0, -5, 2, -0.6, 0], {
        duration: FALL_DURATION,
        times: [0, 0.35, 0.6, 0.82, 1],
        ease: "easeInOut",
      }),
      animate(scale, [0.97, 1.015, 1], {
        duration: FALL_DURATION,
        times: [0, 0.55, 1],
        ease: "easeOut",
      }),
      animate(sway, [2.2, -1.4, 0.9, -0.5, 0], {
        duration: FALL_DURATION,
        times: [0, 0.3, 0.55, 0.8, 1],
        ease: "easeInOut",
      }),
    ];

    return () => animations.forEach((animation) => animation.stop());
  }, [reduceMotion, progress, rot, rotX, rotY, scale, sway]);

  useEffect(() => {
    if (!landed || reduceMotion) return;
    const animation = animate(sway, [-SWAY_AMPLITUDE, SWAY_AMPLITUDE, -SWAY_AMPLITUDE], {
      duration: SWAY_DURATION,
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
    <div className="resume-page-wrapper relative min-h-screen bg-transparent pb-24 pt-[100px] print:min-h-0 print:bg-white print:p-0">
      <style>{`
        /* Exact print/UI rules from the approved CV design, scoped to .cv-doc. */
        .cv-doc,
        .cv-doc * { box-sizing: border-box; }
        .cv-doc {
          width: 210mm;
          min-height: 297mm;
          margin: 24px auto;
          padding: 13mm;
          background: #fff;
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
          font-synthesis: none;
          font-size: 10pt;
          line-height: 1.25;
          font-weight: 400;
          box-shadow: 0 2px 12px #0002;
        }
        .cv-doc header { text-align: center; margin-bottom: 4px; }
        .cv-doc h1 { font-size: 25pt; line-height: 1.12; margin: 0 0 4px; letter-spacing: .3px; font-weight: 700; }
        .cv-doc .role { font-size: 12pt; font-weight: 700; color: #24364b; letter-spacing: 1px; margin: 0 0 6px; }
        .cv-doc .contact,
        .cv-doc .meta,
        .cv-doc time { font-size: 9pt; color: #444; }
        .cv-doc a { color: #344b63; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; }
        .cv-doc a:focus-visible { outline: 2px solid #24364b; outline-offset: 2px; }
        .cv-doc section { margin-top: 7px; }
        .cv-doc h2 { font-size: 11pt; color: #24364b; border-bottom: 1px solid #b8bec5; padding-bottom: 3px; margin: 0 0 4px; letter-spacing: .45px; font-weight: 700; }
        .cv-doc h3 { font-size: 10.5pt; margin: 0; line-height: 1.25; font-weight: 700; }
        .cv-doc .heading { display: flex; justify-content: space-between; gap: 2px 10px; align-items: baseline; flex-wrap: wrap; }
        .cv-doc time { white-space: nowrap; }
        .cv-doc p { margin: 3px 0; }
        .cv-doc ul { list-style: disc; margin: 3px 0 0; padding-left: 17px; }
        .cv-doc li { margin: 1px 0; }
        .cv-doc .entry { margin-bottom: 5px; break-inside: avoid; }
        .cv-doc .skills p { margin: 2px 0; }
        .cv-fall-path { perspective: 2200px; }

        @media screen and (max-width: 820px) {
          .cv-doc { width: 100%; min-height: 0; margin: 0; padding: 20px; box-shadow: none; }
        }
        @media screen and (max-width: 480px) {
          .cv-doc { padding: 16px; font-size: 11pt; line-height: 1.42; }
          .cv-doc h1 { font-size: 21pt; }
          .cv-doc .role { font-size: 11pt; }
          .cv-doc .contact,
          .cv-doc .meta,
          .cv-doc time { font-size: 10pt; }
          .cv-doc .heading { display: block; }
          .cv-doc section { margin-top: 15px; }
          .cv-doc .entry { margin-bottom: 12px; }
          .cv-doc h3 { font-size: 11pt; }
          .cv-doc li { margin: 4px 0; }
        }

        @media print {
          @page { size: A4; margin: 13mm; }
          html, body { width: auto !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
          body > div:has(.resume-page-wrapper) > :not(.resume-page-wrapper),
          body > div:not(:has(.resume-page-wrapper)),
          #cursor-root { display: none !important; }
          .resume-page-wrapper { width: auto !important; padding: 0 !important; margin: 0 !important; min-height: 0 !important; }
          .cv-fall-path { perspective: none !important; transform: none !important; }
          .cv-doc { width: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; transform: none !important; }
          .cv-doc h1, .cv-doc h2, .cv-doc h3, .cv-doc .role { color: #171717; }
          .cv-doc a { color: inherit; }
          .cv-doc h2, .cv-doc h3 { break-after: avoid; }
          .cv-doc header { break-inside: avoid; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cv-fall-path, .cv-doc { transform: none !important; animation: none !important; filter: none !important; opacity: 1 !important; }
        }
      `}</style>

      <motion.div
        className="cv-fall-path"
        style={{ x: enterX, y: enterY, rotate: rot, rotateX: rotX, rotateY: rotY, scale }}
      >
        <motion.main
          id="cv"
          className="cv-doc"
          style={{ transformOrigin: "50% 0%", transformPerspective: 2200, rotateX: sway }}
        >
          <header>
            <h1>{personal.fullName.toUpperCase()}</h1>
            <p className="role">{personal.role.toUpperCase()}</p>
            <p className="contact">{personal.location}</p>
            <p className="contact">
              <a href={personal.github.url} target="_blank" rel="noreferrer">github.com/Victor-201</a>
              <span aria-hidden="true"> · </span>
              <a href={personal.website.url} target="_blank" rel="noreferrer">{personal.website.label}</a>
            </p>
          </header>

          <section>
            <h2>PROFESSIONAL SUMMARY</h2>
            <p>{personal.bio}</p>
          </section>

          <section>
            <h2>{sections.freelance.toUpperCase()}</h2>
            <article className="entry">
              <div className="heading">
                <h3>{freelance.title}</h3>
                <time>{freelance.period}</time>
              </div>
              <p className="meta">
                {freelance.location} · Product:{" "}
                <a href="https://chongscam.vn/" target="_blank" rel="noreferrer">chongscam.vn</a>
              </p>
              <ul>
                {freelance.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
              </ul>
            </article>
          </section>

          <section>
            <h2>{sections.projects.toUpperCase()}</h2>
            {projects.map((project) => (
              <article key={project.id} className="entry">
                <div className="heading">
                  <h3>{project.title}</h3>
                  <time>{project.period}</time>
                </div>
                <p className="meta">
                  {project.type}
                  {projectLinks[project.id]?.map((link) => (
                    <span key={link.href}>
                      <span aria-hidden="true"> · </span>
                      <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
                    </span>
                  ))}
                </p>
                <ul>
                  {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              </article>
            ))}
          </section>

          <section className="skills">
            <h2>{sections.skills.toUpperCase()}</h2>
            {skills.map((group) => (
              <p key={group.category}>
                <strong>{group.category}:</strong> {group.items.join(", ")}
              </p>
            ))}
          </section>

          <section>
            <h2>{sections.education.toUpperCase()}</h2>
            <div className="heading">
              <h3>{education.institution}</h3>
              <time>{education.period}</time>
            </div>
            <p>
              {education.degree} · GPA: {education.gpa} · {education.graduationNote}
            </p>
          </section>
        </motion.main>
      </motion.div>

      <div className="fixed left-4 z-40 transition-[bottom] duration-150 print:hidden sm:left-8" style={{ bottom: `${24 + footerOverlap}px` }}>
        <button
          type="button"
          onClick={downloadResume}
          aria-label={t("common", "resume.downloadResume")}
          className="cursor-can-hover inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-zinc-950/90 p-3 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all hover:border-[#24364b]/60 hover:bg-zinc-900 active:scale-95 sm:px-5 sm:py-3"
          title={t("common", "resume.downloadResume")}
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">{t("common", "resume.downloadResume")}</span>
        </button>
      </div>
    </div>
  );
}

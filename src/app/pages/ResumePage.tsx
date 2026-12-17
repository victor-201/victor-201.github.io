import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Download } from "lucide-react";
import { useLocale } from "@/locales/use-locale";
import ScrambleText, { type ScrambleTextHandle } from "@/components/effects/scramble-text";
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
  const downloadScramble = useRef<ScrambleTextHandle>(null);

  useEffect(() => {
    document.title = t("common", "resume.pageTitle") || "Resume — Nguyen Van Thang";
  }, [t]);

  useEffect(() => {
    const handleScroll = () => {
      const footers = document.querySelectorAll("footer");
      const siteFooter = footers[footers.length - 1];
      setFooterOverlap(
        siteFooter ? Math.max(0, window.innerHeight - siteFooter.getBoundingClientRect().top) : 0
      );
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
        :root {
          --cv-primary: rgb(30 64 175);
          --cv-primary-light: rgb(59 130 246);
          --cv-primary-dark: rgb(18 52 101);
          --cv-accent: rgb(168 85 247);
          --cv-dark: rgb(17 24 39);
          --cv-dark-light: rgb(30 41 59);
          --cv-medium: rgb(100 116 139);
          --cv-text: rgb(30 41 59);
          --cv-text-light: rgb(107 114 128);
          --cv-border: rgb(203 213 225);
        }

        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }

        .resume-page-wrapper { overflow: hidden; }
        .cv-fall-path {
          perspective: 2400px;
          transform-style: preserve-3d;
        }
        .cv-doc {
          width: 210mm;
          min-height: 297mm;
          margin: 28px auto auto;
          padding: 24mm 20mm 20mm;
          background: #fff;
          color: var(--cv-text);
          font-family: "Inter", "Arial", "Helvetica", sans-serif;
          font-synthesis: none;
          font-size: 10pt;
          line-height: 1.3;
          font-weight: 400;
          box-shadow: 0 0 0 1px var(--cv-border), 0 8px 32px rgba(0,0,0,0.08);
          position: relative;
          overflow: hidden;
          border-radius: 4px;
        }
        .cv-doc::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, var(--cv-primary), var(--cv-accent));
          border-radius: 4px 4px 0 0;
          z-index: 1;
        }
        .cv-doc header {
          text-align: center;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--cv-border);
          position: relative;
          z-index: 2;
        }
        .cv-doc h1 {
          font-size: 26pt;
          line-height: 1.1;
          margin: 0 0 4px;
          letter-spacing: .25px;
          font-weight: 700;
          color: var(--cv-dark);
        }
        .cv-doc .role {
          font-size: 12pt;
          font-weight: 600;
          color: var(--cv-primary);
          letter-spacing: 1px;
          margin: 0 0 8px;
          text-transform: uppercase;
        }
        .cv-doc .contact-info {
          font-size: 9pt;
          color: var(--cv-text-light);
          margin-bottom: 12px;
        }
        .cv-doc .contact-info a {
          color: var(--cv-primary);
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .cv-doc .contact-info span:not(:last-child) { margin-right: 12px; }
        .cv-doc h2 {
          font-size: 11pt;
          color: var(--cv-primary);
          border-bottom: 1px solid var(--cv-border);
          padding-bottom: 6px;
          margin: 20px 0 12px;
          letter-spacing: .4px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .cv-doc h3 {
          font-size: 10.5pt;
          margin: 0 0 6px;
          font-weight: 600;
          color: var(--cv-dark);
        }
        .cv-doc .heading {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 8px 12px;
          margin-bottom: 8px;
        }
        .cv-doc time {
          font-size: 9pt;
          color: var(--cv-text-light);
          white-space: nowrap;
        }
        .cv-doc p { margin: 4px 0; }
        .cv-doc ul { list-style: disc; margin: 4px 0 0; padding-left: 20px; }
        .cv-doc li { margin: 2px 0; }
        .cv-doc .entry { margin-bottom: 8px; break-inside: avoid; }
        .cv-doc .skills p { margin: 3px 0 0; }
        .cv-doc section { margin-top: 24px; }
        .cv-doc section:first-of-type { margin-top: 8px; }
        .tech-tags .tag {
          display: inline-block;
          font-size: 8.5pt;
          padding: 2px 6px;
          background: rgba(59, 130, 246, 0.15);
          color: var(--cv-primary);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 3px;
          margin-right: 4px;
          margin-bottom: 4px;
        }
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
          gap: 8px;
        }
        .skills-grid span {
          font-size: 9pt;
          color: var(--cv-text-light);
        }
        .skills-grid strong {
          display: block;
          font-size: 9pt;
          color: var(--cv-primary);
          margin-bottom: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .cv-fall-path, .cv-doc { animation: none !important; transform: none !important; }
          .skills-grid { grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); }
        }
        .cv-doc a:focus-visible { outline: 2px solid var(--cv-primary); outline-offset: 2px; }
      `}</style>

      <motion.div
        className="cv-fall-path"
        style={{ x: enterX, y: enterY, rotate: rot, rotateX: rotX, rotateY: rotY, scale }}
      >
        <motion.main
          id="cv"
          className="cv-doc"
          style={{ transformOrigin: "50% 0%", transformPerspective: 2400, rotateX: sway }}
        >
          <header>
            <h1>{personal.fullName.toUpperCase()}</h1>
            <p className="role">{personal.role.toUpperCase()}</p>
            <div className="contact-info">
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
              <span aria-hidden="true"> | </span>
              <span>{personal.phone}</span>
              <span aria-hidden="true"> | </span>
              <span>{personal.location}</span>
            </div>
            <div style={{ fontSize: '9pt', color: 'rgb(107 114 128)', marginTop: '8px' }}>
              <a href={personal.github.url} target="_blank" rel="noreferrer">
                {personal.github.label}
              </a>
              <span aria-hidden="true"> | </span>
              <a href={personal.website.url} target="_blank" rel="noreferrer">
                {personal.website.label}
              </a>
            </div>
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
                <a href="https://chongscam.vn/" target="_blank" rel="noreferrer">
                  chongscam.vn
                </a>
              </p>
              <ul>
                {freelance.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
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
                  {project.tech ? (
                    <span className="tech-tags">
                      {project.tech.split(", ").map(
                        (t: string) => <span key={t} className="tag">{t}</span>
                      )}
                    </span>
                  ) : null}
                </p>
                <ul>
                  {project.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>

          <section className="skills">
            <h2>{sections.skills.toUpperCase()}</h2>
            <div className="skills-grid">
              {skills.map((group) => (
                <p key={group.category}>
                  <strong>{group.category}:</strong>{" "}
                  {group.items.map((item, index) => (
                    <span key={item}>
                      {item}
                      {index < group.items.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </p>
              ))}
            </div>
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

      <div
        className="fixed left-4 z-40 transition-[bottom] duration-150 print:hidden sm:left-8"
        style={{ bottom: `${24 + footerOverlap}px` }}
      >
        <button
          type="button"
          onClick={() => {
            downloadScramble.current?.play();
            downloadResume();
          }}
          onPointerEnter={() => downloadScramble.current?.play()}
          onFocus={() => downloadScramble.current?.play()}
          aria-label={t("common", "resume.downloadResume")}
          className="cursor-can-hover inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-zinc-950/90 p-3 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all hover:border-[#24364b]/60 hover:bg-zinc-900 active:scale-95 sm:px-5 sm:py-3"
          title={t("common", "resume.downloadResume")}
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">
            <ScrambleText ref={downloadScramble} text={t("common", "resume.downloadResume")} />
          </span>
        </button>
      </div>
    </div>
  );
}
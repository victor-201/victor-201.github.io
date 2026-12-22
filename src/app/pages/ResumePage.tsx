import { Fragment, useEffect, useRef, useState } from "react";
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

  const renderBullet = (bullet: string) => {
    const marker = "double-booking";
    const index = bullet.indexOf(marker);
    if (index === -1) return bullet;
    return (
      <>
        {bullet.slice(0, index)}
        <span style={{ whiteSpace: "nowrap" }}>{marker}</span>
        {bullet.slice(index + marker.length)}
      </>
    );
  };

  // Render a skills group matching the HTML: category .l, then spans .s/.w
  const renderSkillsGroup = (group: (typeof skills)[number]) => (
    <Fragment key={group.category}>
      <div className="l">{group.category}</div>
      <div>
        {group.items.map((item, index) => (
          <span
            key={item}
            className={index === 0 ? "s" : "w"}
          >
            {item}
            {index < group.items.length - 1 ? ", " : ""}
          </span>
        ))}
      </div>
    </Fragment>
  );

  return (
    <div className="resume-page-wrapper relative min-h-screen bg-transparent pb-24 pt-[100px] print:min-h-0 print:bg-white print:p-0">
      <style>{`
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }

        .resume-page-wrapper { overflow: hidden; }
        .cv-fall-path {
          perspective: 2400px;
          transform-style: preserve-3d;
        }

        /* Exact styling from the supplied NguyenVanThang_Resume.html */
        .cv-doc {
          --ink: #000;
          --text: #111;
          --muted: #444;
          --accent: #000;
          --rule: #000;
          width: 595.28pt;
          min-height: 841.89pt;
          margin: 0 auto;
          padding: 30pt 38pt 0;
          background: #fff;
          color: var(--text);
          font-family: "Liberation Sans", Helvetica, Arial, sans-serif;
          font-size: 9.2pt;
          line-height: 12.4pt;
          /* globals.css sets body { font-weight: 800 }; reset so only bold headings/roles are bold. */
          font-weight: 400;
          font-synthesis: none;
          position: relative;
          overflow: hidden;
        }
        .cv-doc a {
          color: #1a3c8f;
          text-decoration: none;
          font-weight: inherit;
        }
        .cv-doc a:focus-visible {
          outline: 2px solid #1a3c8f;
          outline-offset: 2px;
        }
        .cv-doc p { margin: 0; }
        .cv-doc header {
          text-align: center;
          padding-bottom: 0;
        }
        .cv-doc h1 {
          margin: 0;
          font-size: 22pt;
          line-height: 26pt;
          letter-spacing: .5pt;
          color: #000;
          font-weight: 700;
        }
        .cv-doc .role {
          font-size: 10.5pt;
          line-height: 14pt;
          font-weight: 700;
          color: #000;
          margin-top: 0;
        }
        .cv-doc .contact {
          margin-top: 3pt;
          color: var(--text);
          font-size: 9pt;
          line-height: 13pt;
        }
        .cv-doc .contact i {
          font-style: normal;
          color: var(--rule);
          padding: 0 4pt;
        }
        .cv-doc h2 {
          font-size: 10pt;
          line-height: 12pt;
          letter-spacing: .4pt;
          text-transform: uppercase;
          color: #000;
          font-weight: 700;
          margin: 10pt 0 4pt;
          padding-bottom: 1pt;
          border-bottom: .8pt solid #000;
        }
        .cv-doc .sum { text-align: justify; }
        .cv-doc .skills {
          display: grid;
          grid-template-columns: 118pt 1fr;
          row-gap: 1.6pt;
        }
        .cv-doc .skills .l {
          font-weight: 700;
          color: var(--ink);
        }
        .cv-doc .skills .w,
        .cv-doc .skills .s {
          color: inherit;
          font-weight: 400;
        }
        .cv-doc .row {
          display: flex;
          justify-content: space-between;
          gap: 8pt;
          align-items: baseline;
        }
        .cv-doc .row .t {
          font-weight: 700;
          color: var(--ink);
          font-size: 10pt;
        }
        .cv-doc .row .d {
          color: var(--muted);
          white-space: nowrap;
          font-size: 9pt;
        }
        .cv-doc .sub {
          color: var(--muted);
          font-size: 8.8pt;
        }
        .cv-doc .sub .stack { color: var(--text); }
        .cv-doc .meta {
          font-size: 8.8pt;
          color: var(--muted);
          margin-top: 1pt;
        }
        .cv-doc ul {
          margin: 2.2pt 0 0;
          padding: 0;
          list-style: none;
        }
        .cv-doc li {
          position: relative;
          padding-left: 10pt;
          text-align: justify;
          margin-bottom: .8pt;
        }
        .cv-doc li:before {
          content: "";
          position: absolute;
          left: 1pt;
          top: 4.9pt;
          width: 3pt;
          height: 3pt;
          background: var(--accent);
          border-radius: 50%;
        }
        .cv-doc .item+.item { margin-top: 6pt; }

        @media screen and (max-width: 800px) {
          .cv-doc { width: 100%; padding: 20px 16px; }
          .cv-doc .row { flex-direction: column; gap: 0; }
          .cv-doc .skills { grid-template-columns: 1fr; }
          .cv-doc .row .d { white-space: normal; }
        }
        @media print {
          .cv-doc {
            margin: 0;
            min-height: 0;
            box-shadow: none;
            border-radius: 0;
          }
          .cv-doc h1,
          .cv-doc .role,
          .cv-doc h2,
          .cv-doc .skills .l,
          .cv-doc .row .t {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            font-weight: 700 !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .cv-fall-path, .cv-doc { animation: none !important; transform: none !important; }
        }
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
            <div className="role">{personal.role}</div>
            <div className="contact">
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
              <i>|</i>
              {personal.phone}
              <i>|</i>
              {personal.location}
            </div>
            <div className="contact" style={{ marginTop: 0 }}>
              <a href={personal.github.url} target="_blank" rel="noreferrer">
                {personal.github.label}
              </a>
              <i>|</i>
              <a href={personal.website.url} target="_blank" rel="noreferrer">
                {personal.website.label}
              </a>
            </div>
          </header>

          <h2>Professional Summary</h2>
          <p className="sum">{personal.bio}</p>

          <h2>Technical Skills</h2>
          <div className="skills">
            {skills.map(renderSkillsGroup)}
          </div>

          <h2>{sections.freelance}</h2>
          <div className="item">
            <div className="row">
              <span className="t">{freelance.title}</span>
              <span className="d">{freelance.period}</span>
            </div>
            <div className="sub">
              {freelance.location} |{" "}
              <a href="https://chongscam.vn/" target="_blank" rel="noreferrer">
                chongscam.vn
              </a>{" "}
              — {freelance.product.replace("chongscam.vn — ", "")}
            </div>
            <ul>
              {freelance.bullets.map((bullet) => (
                <li key={bullet}>{renderBullet(bullet)}</li>
              ))}
            </ul>
          </div>

          <h2>{sections.projects}</h2>
          {projects.map((project) => (
            <div className="item" key={project.id}>
              <div className="row">
                <span className="t">{project.title}</span>
                <span className="d">{project.period}</span>
              </div>
              <div className="sub">
                {project.type} · <span className="stack">{project.tech}</span>
                {project.links?.length ? (
                  <>
                    {" | "}
                    {project.links.map((link, index) => (
                      <span key={link.label}>
                        <a href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                        </a>
                        {index < project.links.length - 1 ? " | " : null}
                      </span>
                    ))}
                  </>
                ) : null}
              </div>
              {project.meta ? <div className="meta">{project.meta}</div> : null}
              <ul>
                {project.bullets.map((bullet) => (
                  <li key={bullet}>{renderBullet(bullet)}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2>{sections.education}</h2>
          <div className="row">
            <span className="t">{education.institution}</span>
            <span className="d">{education.period}</span>
          </div>
          <p>
            {education.degree} · GPA: {education.gpa} · {education.graduationNote}
          </p>
        </motion.main>
      </motion.div>

      <div
        className="fixed left-4 z-40 transition-[bottom] duration-150 print:hidden sm:left-8"
        style={{ bottom: `${24 + footerOverlap}px` }}
      >
        <button
          type="button"
          onClick={() => {
            downloadResume();
          }}
          onPointerEnter={() => downloadScramble.current?.play()}
          aria-label={t("common", "resume.downloadResume")}
          className="cursor-can-hover inline-flex cursor-pointer items-center gap-2 rounded-full border border-sky-accent/25 bg-sky-accent p-3 text-sm font-medium text-sky-accent-foreground shadow-[0_12px_40px_rgba(14,165,233,0.28)] backdrop-blur-xl transition-all hover:bg-sky-accent/90 active:scale-95 sm:px-5 sm:py-3"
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

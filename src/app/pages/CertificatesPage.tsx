import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";
import "./certificates-layout.css";

type MediaRole = "content" | "cover" | "certificate";

interface CertificateMedia {
  src: string;
  role: MediaRole;
  alt: string;
}

interface CertificateHighlight {
  key: string;
  label: string;
  value: string;
}

interface CertificateDocument {
  id: string;
  category: "degree" | "certificate";
  title: string;
  issuer: string;
  recipient: string;
  media: CertificateMedia[];
  highlights: CertificateHighlight[];
  meta: {
    issuedYear?: number;
    gpaValue?: number;
    gpaScale?: number;
    validThroughYear?: number;
  };
}

const parseDMY = (value: string) => {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(year, month - 1, day);
};

const format = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

function ZoomIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l5 5M11 8v6M8 11h6" />
    </svg>
  );
}

function Strip({ title, state, children }: { title: string; state: string; children: ReactNode }) {
  return (
    <div className="cl-strip">
      <h3>
        <span>{title}</span>
        <em>{state}</em>
      </h3>
      {children}
    </div>
  );
}

function CertificatesPage() {
  const { t } = useLocale();
  const docs = t("certificates", "documents") as CertificateDocument[];
  const [views, setViews] = useState<Record<string, MediaRole>>({});
  const [lbIndex, setLbIndex] = useState<number | null>(null);
  const flipRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lbRef = useRef<HTMLDivElement>(null);
  const lbCloseRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const viewsRef = useRef(views);
  viewsRef.current = views;

  const roleOf = (doc: CertificateDocument) => views[doc.id] ?? doc.media[0].role;
  const setView = (id: string, role: MediaRole) =>
    setViews((prev) => ({ ...prev, [id]: role }));

  const openLb = (index: number) => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setLbIndex(index);
  };
  const closeLb = () => {
    setLbIndex(null);
    lastFocusRef.current?.focus();
  };
  const stepLb = (direction: number) => {
    if (lbIndex === null) return;
    const doc = docs[lbIndex];
    if (doc.media.length < 2) return;
    const roles = doc.media.map((media) => media.role);
    const current = viewsRef.current[doc.id] ?? doc.media[0].role;
    const next = roles[(roles.indexOf(current) + direction + roles.length) % roles.length];
    setView(doc.id, next);
  };

  useEffect(() => {
    if (lbIndex === null) return;
    lbCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLb();
      else if (event.key === "ArrowLeft") stepLb(-1);
      else if (event.key === "ArrowRight") stepLb(1);
      else if (event.key === "Tab") {
        const buttons = Array.from(
          lbRef.current?.querySelectorAll<HTMLButtonElement>("button:not([hidden])") ?? [],
        );
        if (!buttons.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (lbIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [lbIndex]);

  const lbDoc = lbIndex !== null ? docs[lbIndex] : null;
  const lbRole = lbDoc ? roleOf(lbDoc) : null;
  const lbMedia = lbDoc
    ? (lbDoc.media.find((media) => media.role === lbRole) ?? lbDoc.media[0])
    : null;

  return (
    <>
      <SEO
        title={t("seo", "certificatesPageTitle")}
        description={t("seo", "certificatesPageDescription")}
      />
      <div className="px-4 pb-24 pt-[120px] text-foreground sm:px-6">
        <div className="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="cursor-can-hover inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("common", "certificates.backHome")}
          </Link>
          <Link
            to="/resume"
            className="cursor-can-hover inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <FileText className="h-3.5 w-3.5" />
            {t("common", "certificates.viewResume")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="cl" id="cl">
          <section className="cl-intro">
            <h1>{t("certificates", "layoutTitle")}</h1>
            <p>{t("certificates", "layoutLead")}</p>
          </section>

          <div>
            {docs.map((doc, index) => {
              const multi = doc.media.length > 1;
              const role = roleOf(doc);
              const faceIndex = doc.media.findIndex((media) => media.role === role);
              const values = Object.fromEntries(
                doc.highlights.map((item) => [item.key, item.value]),
              );

              const gpaPercent = doc.meta.gpaValue
                ? (doc.meta.gpaValue / (doc.meta.gpaScale ?? 4)) * 100
                : 0;
              const years = values.academicYear?.match(/\d{4}/g)?.map(Number) ?? [];
              const academicYears: number[] = [];
              for (let year = years[0]; year <= years[years.length - 1]; year++) {
                academicYears.push(year);
              }

              const issued = values.issuedDate ? parseDMY(values.issuedDate) : null;
              const until = values.validThrough ? parseDMY(values.validThrough) : null;
              const now = new Date();
              const validityPercent =
                issued && until
                  ? Math.max(0, Math.min(100, ((now.getTime() - issued.getTime()) / (until.getTime() - issued.getTime())) * 100))
                  : 0;

              return (
                <section
                  key={doc.id}
                  className={`cl-doc cl-doc--${doc.category}`}
                  id={doc.id}
                  aria-labelledby={`${doc.id}-t`}
                >
                  <div className="cl-stage">
                    <div className="cl-mat">
                      <div
                        ref={(node) => {
                          flipRefs.current[doc.id] = node;
                        }}
                        className={`cl-flip${multi ? "" : " cl-flip--single"}`}
                        data-view={faceIndex === 1 ? "back" : "front"}
                      >
                        {doc.media.map((media, mediaIndex) => (
                          <button
                            key={media.src}
                            type="button"
                            className={`cl-face${multi && mediaIndex === 1 ? " cl-face--back" : ""}`}
                            onClick={() => openLb(index)}
                            aria-hidden={mediaIndex !== faceIndex}
                            inert={mediaIndex !== faceIndex}
                          >
                            <img
                              src={media.src}
                              alt={media.alt}
                              decoding="async"
                              onLoad={
                                mediaIndex === 0
                                  ? (event) =>
                                      flipRefs.current[doc.id]?.style.setProperty(
                                        "--ar",
                                        String(
                                          event.currentTarget.naturalWidth /
                                            event.currentTarget.naturalHeight,
                                        ),
                                      )
                                  : undefined
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="cl-viewbar">
                      {multi ? (
                        <div className="cl-seg" role="group">
                          {doc.media.map((media) => (
                            <button
                              key={media.role}
                              type="button"
                              aria-pressed={media.role === role}
                              onClick={() => setView(doc.id, media.role)}
                            >
                              {t("certificates", `roles.${media.role}`)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        className="cl-zoom"
                        onClick={() => openLb(index)}
                        aria-label={`${t("certificates", "zoom")}: ${doc.title}`}
                      >
                        <ZoomIcon />
                        <span>{t("certificates", "zoom")}</span>
                      </button>
                    </div>
                  </div>

                  <div className="cl-info">
                    <p className="cl-cat">
                      <i />
                      <span>{t("certificates", `category.${doc.category}`)}</span>
                    </p>
                    <h2 id={`${doc.id}-t`}>{doc.title}</h2>
                    <p className="cl-issuer">{doc.issuer}</p>
                    <p className="cl-to">
                      {t("certificates", "to")} {doc.recipient}
                    </p>

                    <dl className="cl-hl">
                      {doc.highlights.map((item) => (
                        <div key={item.key}>
                          <dt>{item.label}</dt>
                          <dd>
                            {item.key === "gpa" && item.value.includes("/") ? (
                              <>
                                {item.value.split("/")[0].trim()}
                                <small>/ {item.value.split("/")[1].trim()}</small>
                              </>
                            ) : (
                              item.value
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {doc.meta.gpaValue && (
                      <Strip
                        title={t("certificates", "gpaTitle")}
                        state={`${Math.round(gpaPercent)}%`}
                      >
                        <div className="cl-track">
                          <span className="cl-fill" style={{ width: `${gpaPercent}%` }} />
                        </div>
                        <ol className="cl-ends">
                          <li>0</li>
                          <li>{(doc.meta.gpaScale ?? 4).toFixed(1)}</li>
                        </ol>
                      </Strip>
                    )}

                    {values.academicYear && academicYears.length > 0 && (
                      <Strip
                        title={t("certificates", "studyTitle")}
                        state={values.academicYear}
                      >
                        <div className="cl-track">
                          <span className="cl-fill" style={{ width: "100%" }} />
                        </div>
                        <ol className="cl-ends">
                          {academicYears.map((year) => (
                            <li key={year}>{year}</li>
                          ))}
                        </ol>
                        <p className="cl-note">
                          {format(t("certificates", "graduated"), {
                            year: values.graduationYear ?? String(academicYears.at(-1)),
                          })}
                        </p>
                      </Strip>
                    )}

                    {issued && until && (
                      <Strip
                        title={t("certificates", "validTitle")}
                        state={
                          now > until
                            ? t("certificates", "expired")
                            : now < issued
                              ? t("certificates", "upcoming")
                              : t("certificates", "valid")
                        }
                      >
                        <div className="cl-track">
                          <span className="cl-fill" style={{ width: `${validityPercent}%` }} />
                          <span className="cl-pin" style={{ left: `${validityPercent}%` }} />
                        </div>
                        <ol className="cl-ends">
                          <li>{values.issuedDate}</li>
                          <li>{values.validThrough}</li>
                        </ol>
                        {now >= issued && now <= until && (
                          <p className="cl-note">
                            {t("certificates", "today")} ·{" "}
                            {format(t("certificates", "left"), {
                              time: (() => {
                                const remaining = Math.floor(
                                  (until.getTime() - now.getTime()) / 86400000 / 30.4375,
                                );
                                const yearsLeft = Math.floor(remaining / 12);
                                const monthsLeft = remaining % 12;
                                const parts = [
                                  yearsLeft > 0
                                    ? format(
                                        t("certificates", yearsLeft === 1 ? "yearOne" : "yearMany"),
                                        { n: String(yearsLeft) },
                                      )
                                    : "",
                                  monthsLeft > 0
                                    ? format(
                                        t("certificates", monthsLeft === 1 ? "monthOne" : "monthMany"),
                                        { n: String(monthsLeft) },
                                      )
                                    : "",
                                ].filter(Boolean);
                                return parts.length
                                  ? parts.join(" ")
                                  : t("certificates", "lessThanMonth");
                              })(),
                            })}
                          </p>
                        )}
                      </Strip>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div
          ref={lbRef}
          className="cl-lb"
          id="cl-lb"
          role="dialog"
          aria-modal="true"
          hidden={lbIndex === null}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLb();
          }}
        >
          <div className="cl-lb__top">
            <span>
              {lbDoc?.title} • {lbMedia ? t("certificates", `roles.${lbMedia.role}`) : ""}
            </span>
            <button ref={lbCloseRef} type="button" onClick={closeLb}>
              {t("certificates", "close")}
            </button>
          </div>
          <div
            className="cl-lb__img"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeLb();
            }}
          >
            {lbMedia && <img src={lbMedia.src} alt={lbMedia.alt} />}
          </div>
          <div className="cl-lb__nav">
            <button
              type="button"
              onClick={() => stepLb(-1)}
              hidden={!lbDoc || lbDoc.media.length < 2}
            >
              {t("certificates", "prev")}
            </button>
            <button
              type="button"
              onClick={() => stepLb(1)}
              hidden={!lbDoc || lbDoc.media.length < 2}
            >
              {t("certificates", "next")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default CertificatesPage;

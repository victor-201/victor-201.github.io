import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FileText } from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";
import { ImageOverlay } from "@/components/ui/image-viewer";
import "./certificates-layout.css";

type MediaRole = "content" | "cover" | "certificate";
type FlipState = "up" | "down";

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

const FLIP_DURATION = 1100;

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
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [lbIndex, setLbIndex] = useState<number | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const shadowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const busyRefs = useRef<Record<string, boolean>>({});

  const roleOf = (doc: CertificateDocument) => views[doc.id] ?? doc.media[0].role;
  const stateOf = (doc: CertificateDocument): FlipState =>
    doc.media.findIndex((media) => media.role === roleOf(doc)) === 1 ? "down" : "up";

  // Mirrors certificate-flip.html: the diploma lifts off the table, rotates
  // 180° around its vertical axis and settles back down while its shadow
  // shrinks and grows with the height.
  const flipTo = (doc: CertificateDocument, target: FlipState) => {
    if (doc.media.length < 2 || busyRefs.current[doc.id]) return;
    const current = stateOf(doc);
    if (target === current) return;
    const card = cardRefs.current[doc.id];
    if (!card) return;

    const finish = () => {
      const role = doc.media[target === "down" ? 1 : 0].role;
      setViews((prev) => ({ ...prev, [doc.id]: role }));
      busyRefs.current[doc.id] = false;
      setBusyIds((prev) => ({ ...prev, [doc.id]: false }));
    };

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof card.animate !== "function") {
      finish();
      return;
    }

    busyRefs.current[doc.id] = true;
    setBusyIds((prev) => ({ ...prev, [doc.id]: true }));

    const angleOf = (state: FlipState) => (state === "down" ? 180 : 0);
    const rot = (deg: number) => `0 1 0 ${deg}deg`;
    const lift =
      getComputedStyle(card).getPropertyValue("--lift").trim() || "9em";
    const opts = { duration: FLIP_DURATION, fill: "forwards" as const };
    const shadow = shadowRefs.current[doc.id];

    const spin = card.animate(
      [{ rotate: rot(angleOf(current)) }, { rotate: rot(angleOf(target)) }],
      { ...opts, easing: "cubic-bezier(.65, 0, .35, 1)" },
    );
    const rise = card.animate(
      [
        { translate: "0 0 0", easing: "cubic-bezier(.2, .6, .3, 1)" },
        { translate: `0 0 ${lift}`, offset: 0.5, easing: "cubic-bezier(.7, 0, .8, .4)" },
        { translate: "0 0 0" },
      ],
      opts,
    );
    const shade = shadow?.animate(
      [
        { transform: "scaleX(1) scaleY(1)", opacity: 1 },
        { transform: "scaleX(.55) scaleY(.7)", opacity: 0.35, offset: 0.5 },
        { transform: "scaleX(1) scaleY(1)", opacity: 1 },
      ],
      { duration: FLIP_DURATION, easing: "ease-in-out", fill: "forwards" },
    );

    Promise.all([spin.finished, rise.finished, ...(shade ? [shade.finished] : [])])
      .then(() => {
        // Commit the final transform before cancelling so there is no snap-back.
        card.style.rotate = rot(angleOf(target));
        card.style.translate = "0 0 0";
        spin.cancel();
        rise.cancel();
        shade?.cancel();
        finish();
      })
      .catch(() => {
        spin.cancel();
        rise.cancel();
        shade?.cancel();
        busyRefs.current[doc.id] = false;
        setBusyIds((prev) => ({ ...prev, [doc.id]: false }));
      });
  };

  const closeLb = useCallback(() => setLbIndex(null), []);

  const lbDoc = lbIndex !== null ? docs[lbIndex] : null;
  const lbRole = lbDoc ? roleOf(lbDoc) : null;
  const lbImages = useMemo(
    () => (lbDoc ? lbDoc.media.map((media) => media.src) : []),
    [lbDoc],
  );
  const lbMedia = lbDoc
    ? (lbDoc.media.find((media) => media.role === lbRole) ?? lbDoc.media[0])
    : null;

  return (
    <>
      <SEO
        title="Certificates — Nguyễn Văn Thắng"
        description={t("seo", "certificatesPageDescription")}
      />
      <div className="px-4 pb-24 pt-[120px] text-foreground sm:px-6">
        <div className="mx-auto flex max-w-[72rem] justify-end">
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
            <h1 className="text-center text-4xl font-extrabold tracking-tight">
              {t("certificates", "layoutTitle")}
            </h1>
            <p>{t("certificates", "layoutLead")}</p>
          </section>

          <div>
            {docs.map((doc) => {
              const multi = doc.media.length > 1;
              const role = roleOf(doc);
              const state = stateOf(doc);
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

              const otherRole = doc.media[state === "up" ? 1 : 0]?.role;

              return (
                <section
                  key={doc.id}
                  className={`cl-doc cl-doc--${doc.category}`}
                  id={doc.id}
                  aria-labelledby={`${doc.id}-t`}
                >
                  <div className="cl-stage">
                    <div className="cl-mat">
                      <div className={`cl-flip${multi ? "" : " cl-flip--single"}`}>
                        <div
                          ref={(node) => {
                            shadowRefs.current[doc.id] = node;
                          }}
                          className="cl-shadow"
                          aria-hidden="true"
                        />
                        <div
                          ref={(node) => {
                            cardRefs.current[doc.id] = node;
                          }}
                          className="cl-card"
                          data-state={state}
                          data-no-cursor-hover={multi ? "" : undefined}
                          role={multi ? "button" : undefined}
                          tabIndex={multi ? 0 : undefined}
                          aria-label={
                            multi && otherRole
                              ? `${t("certificates", "flipTo")}: ${t("certificates", `roles.${otherRole}`)}`
                              : undefined
                          }
                          onClick={
                            multi
                              ? () => flipTo(doc, state === "up" ? "down" : "up")
                              : undefined
                          }
                          onKeyDown={
                            multi
                              ? (event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    flipTo(doc, state === "up" ? "down" : "up");
                                  }
                                }
                              : undefined
                          }
                        >
                          {doc.media.map((media, mediaIndex) => (
                            <div
                              key={media.src}
                              className={`cl-face${multi && mediaIndex === 1 ? " cl-face--down" : ""}`}
                              aria-hidden={mediaIndex !== faceIndex}
                            >
                              <img
                                src={media.src}
                                alt={media.alt}
                                decoding="async"
                                onLoad={
                                  mediaIndex === 0
                                    ? (event) => {
                                        const section = event.currentTarget.closest(
                                          ".cl-doc",
                                        ) as HTMLElement | null;
                                        section?.style.setProperty(
                                          "--ar",
                                          String(
                                            event.currentTarget.naturalWidth /
                                              event.currentTarget.naturalHeight,
                                          ),
                                        );
                                      }
                                    : undefined
                                }
                              />
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="cl-zoom"
                          data-no-cursor-hover
                          onClick={() => setLbIndex(docs.indexOf(doc))}
                          aria-label={`${t("certificates", "zoom")}: ${doc.title}`}
                        >
                          <ZoomIcon />
                        </button>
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
                              disabled={busyIds[doc.id]}
                              onClick={() =>
                                flipTo(
                                  doc,
                                  doc.media.findIndex((item) => item.role === media.role) === 1
                                    ? "down"
                                    : "up",
                                )
                              }
                            >
                              {t("certificates", `roles.${media.role}`)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span />
                      )}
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

        {lbDoc && lbMedia && (
          <ImageOverlay
            key={lbDoc.id}
            images={lbImages}
            initialIndex={Math.max(0, lbDoc.media.findIndex((media) => media.role === lbRole))}
            label={`${lbDoc.title} · ${t("certificates", `roles.${lbMedia.role}`)}`}
            onClose={closeLb}
            uniformHeight
          />
        )}
      </div>
    </>
  );
}

export default CertificatesPage;

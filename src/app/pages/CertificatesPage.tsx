import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  CalendarDays,
  FileText,
  GraduationCap,
  Hash,
  MapPin,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";

interface CertificateDetail {
  key: string;
  valueKey?: string;
  value?: string;
  icon: LucideIcon;
}

const DETAILS: CertificateDetail[] = [
  { key: "classification", valueKey: "classificationValue", icon: Award },
  { key: "gpa", value: "3.36 / 4.0", icon: GraduationCap },
  { key: "cohort", value: "2022 – 2026", icon: CalendarDays },
  { key: "certificateNo", value: "UTH.26-CN 000010", icon: Hash },
  { key: "dateIssued", valueKey: "dateValue", icon: CalendarDays },
  { key: "location", valueKey: "locationValue", icon: MapPin },
];

type DiplomaSide = "front" | "back";

function DiplomaViewer() {
  const { t } = useLocale();
  const [side, setSide] = useState<DiplomaSide>("front");
  const isFront = side === "front";

  const toggleSide = () => setSide((s) => (s === "front" ? "back" : "front"));

  return (
    <div className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          {t("common", "certificates.official")}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            {t("common", "certificates.flipHint")}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleSide}
        className="group relative w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-card/60 p-2 text-left shadow-[0_20px_60px_-40px_rgba(0,0,0,0.6)] transition hover:border-amber-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 md:p-3"
        aria-label={isFront ? "View diploma back" : "View diploma front"}
      >
        <img
          src={isFront ? "/assets/certificates/diploma-front.png" : "/assets/certificates/diploma-back.png"}
          alt={isFront ? "University diploma (front)" : "University diploma (back)"}
          className="h-auto w-full rounded-xl object-contain"
          loading="lazy"
        />
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm md:bottom-4 md:right-4">
          <RefreshCw className="h-3.5 w-3.5" />
          {isFront ? t("common", "certificates.flipToBack") : t("common", "certificates.flipToFront")}
        </div>
      </button>

      <p className="mt-3 text-center text-[11px] text-muted-foreground">
        {t("common", "certificates.flipHint")}
      </p>
    </div>
  );
}

function CertificatesPage() {
  const { t } = useLocale();

  return (
    <>
      <SEO
        title={t("seo", "certificatesPageTitle")}
        description={t("seo", "certificatesPageDescription")}
      />
      <div className="container mx-auto px-4 pt-[120px] pb-24 text-foreground md:px-[50px] xl:px-[150px]">
        <Link
          to="/"
          className="cursor-can-hover inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("common", "certificates.backHome")}
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-amber-600/70 dark:text-amber-200/60">
              {t("common", "certificates.eyebrow")}
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
              {t("common", "certificates.pageTitle")}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {t("common", "certificates.subtitle")}
            </p>
          </div>
          <Link
            to="/resume"
            className="cursor-can-hover group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-xs text-foreground transition-colors hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-100"
          >
            <FileText className="h-3.5 w-3.5" />
            {t("common", "certificates.viewResume")}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <article className="relative mt-10 overflow-hidden rounded-3xl border border-amber-200/15 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-[6px] shadow-[0_40px_120px_-60px_rgba(251,191,36,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background:
                "radial-gradient(60% 55% at 50% 0%, rgba(251,191,36,0.10), transparent 70%), radial-gradient(45% 45% at 100% 100%, rgba(251,191,36,0.06), transparent 70%)",
            }}
          />

          <div className="relative rounded-[20px] border border-white/10 bg-zinc-950/60 px-6 py-9 md:px-12 md:py-14">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-amber-200/25 bg-amber-200/5 text-amber-200/80">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-amber-200/50">
                    {t("common", "certificates.official")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-zinc-200">
                    {t("common", "certificates.institution")}
                  </p>
                </div>
              </div>
            </div>

            <DiplomaViewer />

            <div className="mt-10 flex flex-col gap-4 border-t border-white/5 pt-6 text-[11px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl leading-relaxed">
                {t("common", "certificates.note")}
              </p>
              <p className="shrink-0 uppercase tracking-[0.2em] text-zinc-600">
                {t("common", "certificates.institutionShort")}
              </p>
            </div>
          </div>
        </article>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-muted/30 p-5">
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
              {t("common", "certificates.academicRecord")}
            </p>
            <p className="mt-2 text-sm text-foreground">
              {t("common", "certificates.classification")}:{" "}
              <span className="text-amber-600 dark:text-amber-100/90">
                {t("common", "certificates.classificationValue")}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 p-5">
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
              {t("common", "certificates.gpa")}
            </p>
            <p className="mt-2 text-sm text-foreground">3.36 / 4.0</p>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 p-5">
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
              {t("common", "certificates.cohort")}
            </p>
            <p className="mt-2 text-sm text-foreground">2022 – 2026</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default CertificatesPage;

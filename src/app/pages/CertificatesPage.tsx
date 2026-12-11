import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  FileText,
  GraduationCap,
  Hash,
  MapPin,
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

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-emerald-300/90">
                <BadgeCheck className="h-3.5 w-3.5" />
                {t("common", "certificates.status")}
              </span>
            </div>

            <div className="mt-12 text-center">
              <p className="text-[9px] uppercase tracking-[0.35em] text-zinc-500">
                {t("common", "certificates.awardedTo")}
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 md:text-4xl">
                {t("common", "certificates.recipient")}
              </h2>
              <p className="mt-4 text-sm text-amber-100/75 md:text-base">
                {t("common", "certificates.degree")}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="my-9 flex items-center justify-center gap-3 text-amber-200/25"
            >
              <span className="h-px w-20 bg-current" />
              <span className="h-1.5 w-1.5 rotate-45 border border-current" />
              <span className="h-px w-20 bg-current" />
            </div>

            <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {DETAILS.map(({ key, valueKey, value, icon: Icon }) => (
                <div key={key} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/45" />
                  <div>
                    <dt className="text-[9px] uppercase tracking-[0.18em] text-zinc-500">
                      {t("common", `certificates.${key}`)}
                    </dt>
                    <dd className="mt-1 text-sm text-zinc-200">
                      {value ?? t("common", `certificates.${valueKey ?? key}`)}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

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

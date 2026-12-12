import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "next-themes";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";
import { SplineWrapper } from "@/components/spline-wrapper";
import { cn } from "@/lib/utils";

const NotFoundPage = () => {
  const { t } = useLocale();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  // Keep footer visible but fixed so it doesn't push content and cause scroll.
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const footer = document.querySelector("footer");
    const prevFooterStyle = footer
      ? {
          position: footer.style.position,
          left: footer.style.left,
          right: footer.style.right,
          bottom: footer.style.bottom,
          width: footer.style.width,
          zIndex: footer.style.zIndex,
        }
      : null;
    if (footer) {
      footer.style.position = "fixed";
      footer.style.left = "0";
      footer.style.right = "0";
      footer.style.bottom = "0";
      footer.style.width = "100%";
      footer.style.zIndex = "50";
    }
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (footer && prevFooterStyle) {
        footer.style.position = prevFooterStyle.position;
        footer.style.left = prevFooterStyle.left;
        footer.style.right = prevFooterStyle.right;
        footer.style.bottom = prevFooterStyle.bottom;
        footer.style.width = prevFooterStyle.width;
        footer.style.zIndex = prevFooterStyle.zIndex;
      }
    };
  }, []);

  return (
    <div className={cn(isDark ? "dark" : "light")}>
      <SEO title={t("seo", "notFoundTitle") || "404 — Page Not Found"} />
      <section
        className={cn(
          "relative isolate flex min-h-[calc(100dvh-var(--header-height))] w-full flex-col items-center justify-end overflow-hidden px-6 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-[calc(var(--header-height)+24px)] text-foreground",
          isDark ? "bg-[#04060f]" : "bg-sky-50"
        )}
      >
        {/* Background glow / clouds */}
        {isDark ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_50%_-5%,rgba(59,89,166,0.28),transparent_62%)]"
          />
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_50%_-5%,rgba(135,206,235,0.55),transparent_60%)]"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute left-[8%] top-[18%] h-10 w-24 rounded-full bg-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.06)]" />
              <div className="absolute left-[12%] top-[14%] h-14 w-16 rounded-full bg-white/90" />
              <div className="absolute left-[22%] top-[20%] h-9 w-20 rounded-full bg-white/80" />
              <div className="absolute right-[12%] top-[16%] h-12 w-28 rounded-full bg-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.06)]" />
              <div className="absolute right-[8%] top-[22%] h-10 w-14 rounded-full bg-white/90" />
              <div className="absolute left-[40%] top-[10%] h-8 w-16 rounded-full bg-white/70" />
            </div>
          </>
        )}

        {/* 3D "404" scene — transparent so the backdrop shows through */}
        <div className="absolute inset-0 z-0 -translate-y-[14%] sm:-translate-y-[4%]">
          <SplineWrapper
            scene="/assets/404.spline"
            className="h-full w-full"
            onLoad={(app) => {
              try {
                app.setBackgroundColor("rgba(0,0,0,0)");
              } catch {
                /* keep the scene's own background if the runtime rejects it */
              }
            }}
            fallback={null}
          />
        </div>

        {/* Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: isDark
              ? "radial-gradient(58% 52% at 50% 42%, transparent 32%, rgba(4,6,15,0.45) 78%, rgba(4,6,15,0.9) 100%)"
              : "radial-gradient(58% 52% at 50% 42%, transparent 30%, rgba(255,255,255,0.25) 75%, rgba(186,230,253,0.45) 100%)",
          }}
        />
        {/* Bottom scrim for readability */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[38%]",
            isDark
              ? "bg-gradient-to-t from-[#04060f] via-[#04060f]/75 to-transparent"
              : "bg-gradient-to-t from-sky-50 via-sky-50/80 to-transparent"
          )}
        />

        <div className="pointer-events-none relative z-10 flex w-full max-w-xl flex-col items-center pb-2 text-center">
          <p
            className={cn(
              "text-[11px] font-medium uppercase tracking-[0.42em]",
              isDark ? "text-white/45" : "text-slate-500"
            )}
          >
            {t("common", "notFound.eyebrow")}
          </p>
          <h1
            className={cn(
              "mt-3 text-3xl font-semibold tracking-tight sm:text-4xl",
              isDark ? "text-white" : "text-slate-900"
            )}
          >
            {t("common", "notFound.title")}
          </h1>
          <p
            className={cn(
              "mt-3 max-w-md text-sm leading-relaxed",
              isDark ? "text-white/60" : "text-slate-600"
            )}
          >
            {t("common", "notFound.description")}
          </p>

          <div className="pointer-events-auto mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/"
              className={cn(
                "cursor-can-hover group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5",
                isDark ? "bg-white text-[#04060f]" : "bg-slate-900 text-white"
              )}
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              {t("common", "notFound.backHome")}
            </Link>
            <Link
              to="/#projects"
              className={cn(
                "cursor-can-hover group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors",
                isDark
                  ? "border border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
                  : "border border-slate-300 bg-white/70 text-slate-800 hover:border-slate-400 hover:bg-white"
              )}
            >
              {t("common", "notFound.viewProjects")}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default NotFoundPage;

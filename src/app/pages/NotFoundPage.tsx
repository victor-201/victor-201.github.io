import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ScrambleText, { type ScrambleTextHandle } from "@/components/effects/scramble-text";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";
import { SplineWrapper } from "@/components/spline-wrapper";

const NotFoundPage = () => {
  const { t } = useLocale();
  const backHomeScramble = useRef<ScrambleTextHandle>(null);
  const viewProjectsScramble = useRef<ScrambleTextHandle>(null);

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
    <>
      <SEO title={t("seo", "notFoundTitle") || "404 â€” Page Not Found"} />
      <section className="relative isolate flex min-h-[calc(100dvh-var(--header-height))] w-full flex-col items-center justify-end overflow-hidden px-6 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-[calc(var(--header-height)+24px)] text-foreground">
        {/* 3D "404" scene â€” transparent so the shared sky backdrop shows through */}
        <div className="absolute inset-0 z-0 -translate-y-[14%] drop-shadow-[0_24px_48px_rgba(2,132,199,0.28)] sm:-translate-y-[4%] dark:drop-shadow-[0_24px_48px_rgba(0,0,0,0.55)]">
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

        <div className="pointer-events-none relative z-10 flex w-full max-w-xl flex-col items-center pb-2 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.42em] text-muted-foreground">
            {t("common", "notFound.eyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {t("common", "notFound.title")}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("common", "notFound.description")}
          </p>

          <div className="pointer-events-auto mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/"
              className="cursor-can-hover group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-transform hover:-translate-y-0.5"
              onPointerEnter={() => backHomeScramble.current?.play()}
              onFocus={() => backHomeScramble.current?.play()}
              onClick={() => backHomeScramble.current?.play()}
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <ScrambleText ref={backHomeScramble} text={t("common", "notFound.backHome")} />
            </Link>
            <Link
              to="/#projects"
              className="cursor-can-hover group inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-5 py-2.5 text-sm font-medium text-foreground backdrop-blur transition-colors hover:bg-background"
              onPointerEnter={() => viewProjectsScramble.current?.play()}
              onFocus={() => viewProjectsScramble.current?.play()}
              onClick={() => viewProjectsScramble.current?.play()}
            >
              <ScrambleText ref={viewProjectsScramble} text={t("common", "notFound.viewProjects")} />
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default NotFoundPage;


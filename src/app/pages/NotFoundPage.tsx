import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "next-themes";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SEO } from "@/infra/SEO";
import { useLocale } from "@/locales/use-locale";
import { SplineWrapper } from "@/components/spline-wrapper";

const NotFoundPage = () => {
  const { t } = useLocale();
  const { theme, setTheme } = useTheme();

  // The 404 scene is a space backdrop, so keep the header, footer and page on
  // the dark theme while it is mounted and restore the visitor's choice after (no footer to avoid scroll).
  useEffect(() => {
    let previousTheme = "dark";
    try {
      previousTheme = localStorage.getItem("theme") || "dark";
    } catch {
      /* ignore storage access errors */
    }
    setTheme("dark");
    return () => setTheme(previousTheme);
  }, [setTheme]);

  // The theme toggle stays on the page; re-apply dark if it is used here so
  // the white model never ends up on a light background.
  useEffect(() => {
    if (theme && theme !== "dark") setTheme("dark");
  }, [theme, setTheme]);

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
    // Keep the 404 scene dark in both themes so the white "404" model and the
    // starfield stay readable, matching the space vibe of the homepage.
    <div className="dark">
      <SEO title={t("seo", "notFoundTitle") || "404 — Page Not Found"} />
      <section className="relative isolate flex min-h-[calc(100dvh-var(--header-height))] w-full flex-col items-center justify-end overflow-hidden px-6 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-[calc(var(--header-height)+24px)] text-foreground">
        {/* Deep-space glow — the global starfield shows through behind it */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_50%_-5%,rgba(59,89,166,0.28),transparent_62%)]"
        />

        {/* 3D "404" scene — transparent so the starfield shows through.
            Lifted a little on small screens so the model never collides with
            the copy pinned to the bottom of the page. */}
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

        {/* Vignette that blends the canvas into the backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(58% 52% at 50% 42%, transparent 32%, rgba(4,6,15,0.45) 78%, rgba(4,6,15,0.9) 100%)",
          }}
        />
        {/* Bottom scrim keeps the copy readable when a very short viewport
            pushes the model close to it */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[38%] bg-gradient-to-t from-[#04060f] via-[#04060f]/75 to-transparent"
        />

        <div className="pointer-events-none relative z-10 flex w-full max-w-xl flex-col items-center pb-2 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.42em] text-white/45">
            {t("common", "notFound.eyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t("common", "notFound.title")}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
            {t("common", "notFound.description")}
          </p>

          <div className="pointer-events-auto mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/"
              className="cursor-can-hover group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#04060f] transition-transform hover:-translate-y-0.5"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              {t("common", "notFound.backHome")}
            </Link>
            <Link
              to="/#projects"
              className="cursor-can-hover group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-white/10"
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

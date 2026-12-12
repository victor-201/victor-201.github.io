"use client";
import React from "react";
import { SEO } from "@/infra/SEO";
import { SKILLS, getSkillIconUrl } from "@/lib/app-config";
import { useLocale } from "@/locales/use-locale";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

function TechStackPage() {
  const { t } = useLocale();
  return (
    <>
      <SEO title={t("seo", "techStackPageTitle")} />
      <div className="container mx-auto px-4 pt-24 pb-20 text-foreground">
        <h1 className="text-4xl mb-8">{t("seo", "techStackPageHeading")}</h1>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {Object.values(SKILLS).map((skill) => (
            <div
              key={skill.id}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm"
            >
              <ImageWithFallback
                src={getSkillIconUrl(skill)}
                alt={t("skills", skill.name + ".label")}
                width={32}
                height={32}
                className="w-6 h-6 object-contain"
                variant="icon"
              />
              <span className="text-center text-[11px] leading-tight text-muted-foreground">
                {t("skills", skill.name + ".label")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default TechStackPage;

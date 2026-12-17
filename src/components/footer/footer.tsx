import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { footer } from "./config";
import { Button } from "../ui/button";
import SocialMediaButtons from "../social/social-media-icons";
import { config } from "@/lib/app-config";
import { useLocale } from "@/locales/use-locale";
import ScrambleText, { type ScrambleTextHandle } from "../effects/scramble-text";

function FooterLinkButton({ title, href }: { title: string; href: string }) {
  const ref = useRef<ScrambleTextHandle>(null);
  return (
    <Link
      className="text-xs underline-offset-4 hover:underline"
      to={href}
      onPointerEnter={() => ref.current?.play()}
      onFocus={() => ref.current?.play()}
      onClick={() => ref.current?.play()}
    >
      <Button variant="link">
        <ScrambleText ref={ref} text={title} />
      </Button>
    </Link>
  );
}

function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();
  return (
    <footer className="flex w-full shrink-0 flex-col items-center gap-2 border-t border-border px-4 py-6 sm:flex-row md:px-6 sm:justify-between">
      <p className="text-xs text-muted-foreground">
        © {year} {t("seo", "author")}
      </p>
      <SocialMediaButtons />
      <nav className="flex gap-4 sm:gap-6 z-10">
        {footer.map((link, index) => (
          <FooterLinkButton key={`l_${index}`} title={link.title} href={link.href} />
        ))}
      </nav>
    </footer>
  );
}

export default Footer;

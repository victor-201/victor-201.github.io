import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { blur } from "../../anim";
import { Link as LinkType } from "@/types";
import { cn } from "@/lib/utils";
import { useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import FunnyThemeToggle from "@/components/theme/funny-theme-toggle";
import { useLocale } from "@/locales/use-locale";
import ScrambleText, { type ScrambleTextHandle } from "@/components/effects/scramble-text";

interface SelectedLink {
  isActive: boolean;
  index: number;
}

interface BodyProps {
  links: LinkType[];
  selectedLink: SelectedLink;
  setSelectedLink: (selectedLink: SelectedLink) => void;
  setIsActive: (isActive: boolean) => void;
}

export default function Body({
  links,
  selectedLink,
  setSelectedLink,
  setIsActive,
}: BodyProps) {
  const params = useLocation();
  const { t } = useLocale();
  const [currentHref, setCurrentHref] = useState("/");
  const scrambleRefs = useRef<Record<number, ScrambleTextHandle | null>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const { pathname, hash } = window.location;
    setCurrentHref(pathname + hash);
  }, [params]);

  return (
    <div className={cn("flex flex-wrap mt-[30px] flex-col items-end md:flex-row lg:max-w-[1200px] lg:mt-20")}>
      <FunnyThemeToggle className="w-6 h-6 mr-6 flex md:hidden" />
      {links.map((link, index) => {
        const { titleKey, href, target } = link;
        const title = t("common", titleKey) as string;

        return (
          <Link
            key={`l_${index}`}
            to={href}
            target={target}
            className="cursor-can-hover rounded-lg uppercase text-foreground no-underline"
            onClick={() => {
              setIsActive(false);
              if (href.startsWith("/#") && currentHref === href) {
                const targetId = href.split("#")[1];
                document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
              }
            }}
            onMouseEnter={() => {
              setSelectedLink({ isActive: true, index });
              scrambleRefs.current[index]?.play();
            }}
            onFocus={() => {
              setSelectedLink({ isActive: true, index });
              scrambleRefs.current[index]?.play();
            }}
            onMouseLeave={() => setSelectedLink({ isActive: false, index })}
          >
            <motion.p
              className={cn(
                "rounded-lg m-0 flex overflow-hidden whitespace-pre text-[32px] pr-[30px] pt-[10px] font-[350] lg:text-[5vw] lg:pr-[2vw]",
                currentHref !== href ? "text-muted-foreground" : "underline"
              )}
              variants={blur}
              animate={
                selectedLink.isActive && selectedLink.index !== index
                  ? "open"
                  : "closed"
              }
            >
              <ScrambleText
                ref={(node) => {
                  scrambleRefs.current[index] = node;
                }}
                text={title}
              />
            </motion.p>
          </Link>
        );
      })}
    </div>
  );
}

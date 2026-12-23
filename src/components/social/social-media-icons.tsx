"use client";

import { useInView } from "framer-motion";
import React, { useRef } from "react";
import { Button } from "../ui/button";
import { SiFacebook, SiGithub, SiInstagram } from "react-icons/si";
import { config } from "@/lib/app-config";
import { Link } from "react-router-dom";

const BUTTONS = [
  {
    name: "Facebook",
    href: config.social.facebook,
    icon: <SiFacebook size={24} />,
  },
  {
    name: "Instagram",
    href: config.social.instagram,
    icon: <SiInstagram size={24} />,
  },
  {
    name: "Github",
    href: config.social.github,
    icon: <SiGithub size={24} />,
  },
];

const SocialMediaButtons = () => {
  const ref = useRef<HTMLDivElement>(null);
  const show = useInView(ref, { once: true });
  return (
    <div ref={ref} className="z-10 flex items-center gap-4">
      {show &&
        BUTTONS.map((button) => (
          <Link
            to={button.href}
            key={button.name}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={button.name}
            className="inline-flex rounded-full"
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-foreground dark:text-white"
            >
              {button.icon}
            </Button>
          </Link>
        ))}
    </div>
  );
};

export default SocialMediaButtons;

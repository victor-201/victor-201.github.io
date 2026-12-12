"use client";

import { useLocation } from "react-router-dom";
import SiteBackground from "@/components/site-background";
import RemoteCursors from "@/components/realtime/remote-cursors";
import EasterEggs from "@/components/easter-eggs";
import ElasticCursor from "@/components/ui/ElasticCursor";
import RadialMenu from "@/components/radial-menu/index";
import { ChatWidget } from "@/components/chat/ChatWidget";

export default function AppOverlays() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <SiteBackground />
      <RemoteCursors />
      {isHome && <EasterEggs />}
      <ElasticCursor />
      {isHome && <RadialMenu />}
      <ChatWidget />
    </>
  );
}

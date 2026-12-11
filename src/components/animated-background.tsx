"use client";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { Application, SPEObject, SplineEvent } from "@splinetool/runtime";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const Spline = React.lazy(() => import("@splinetool/react-spline"));
import { SkillNames, SKILLS } from "@/lib/app-config";
import type { Skill } from "@/lib/app-config";
import { useLocale } from "@/locales/use-locale";
import { sleep, cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePreloader } from "./preloader";
import { useTheme } from "next-themes";
import { useLocation, useNavigate } from "react-router-dom";
import { Section, getKeyboardState } from "./animated-background-config";
import { useSounds } from "./realtime/hooks/use-sounds";
import { SplineErrorBoundary } from "./spline-error-boundary";

gsap.registerPlugin(ScrollTrigger);

const checkWebGLSupport = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch (e) {
    return false;
  }
};

const WebGLFallback = ({ theme }: { theme?: string }) => {
  const isDark = theme === "dark";
  return (
    <div className={cn(
      "fixed inset-0 w-full h-full -z-50 overflow-hidden transition-colors duration-500",
      isDark ? "bg-[#030712]" : "bg-slate-50"
    )}>
      {/* Space gradient */}
      <div className={cn(
        "absolute inset-0 transition-opacity duration-500",
        isDark
          ? "bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)]"
          : "bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.03)_0%,transparent_70%)]"
      )} />
      <div className={cn(
        "absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] transition-all duration-500",
        isDark ? "bg-indigo-900/10" : "bg-indigo-200/20"
      )} />
      <div className={cn(
        "absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] transition-all duration-500",
        isDark ? "bg-blue-950/15" : "bg-blue-200/30"
      )} />

      {/* Subtle pulsing stars / particles */}
      <div className="absolute inset-0 opacity-40">
        <div className={cn("absolute top-[15%] left-[20%] w-1.5 h-1.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-blue-400")} style={{ animationDuration: '3s' }} />
        <div className={cn("absolute top-[35%] left-[75%] w-2 h-2 rounded-full animate-pulse", isDark ? "bg-white" : "bg-indigo-400")} style={{ animationDuration: '4s' }} />
        <div className={cn("absolute top-[65%] left-[10%] w-1.5 h-1.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-blue-400")} style={{ animationDuration: '2.5s' }} />
        <div className={cn("absolute top-[80%] left-[55%] w-2.5 h-2.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-indigo-400")} style={{ animationDuration: '5s' }} />
        <div className={cn("absolute top-[48%] left-[30%] w-1.5 h-1.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-blue-400")} style={{ animationDuration: '3.5s' }} />
        <div className={cn("absolute top-[72%] left-[88%] w-1.5 h-1.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-indigo-400")} style={{ animationDuration: '4.5s' }} />
        <div className={cn("absolute top-[25%] left-[45%] w-1.5 h-1.5 rounded-full animate-pulse", isDark ? "bg-white" : "bg-blue-400")} style={{ animationDuration: '3s' }} />
      </div>
    </div>
  );
};

/**
 * Section <-> URL hash mapping. The 3D keyboard reads the hash on boot so a
 * deep link (#projects, #skills, ...) reveals the keyboard already posed for
 * that section instead of animating through every section on the way.
 */
const SECTION_IDS: Record<Section, string> = {
  hero: "home",
  about: "about",
  skills: "skills",
  experience: "experience",
  projects: "projects",
  contact: "contact",
};

const sectionFromHash = (hash: string): Section | null => {
  const id = hash.replace(/^#\/?/, "").split("?")[0].toLowerCase();
  if (!id || id === "home" || id === "hero") return "hero";
  const match = (Object.keys(SECTION_IDS) as Section[]).find(
    (section) => SECTION_IDS[section] === id,
  );
  return match ?? null;
};

const getInitialSection = (): Section => {
  if (typeof window === "undefined") return "hero";
  return sectionFromHash(window.location.hash) ?? "hero";
};

const AnimatedBackground = () => {
  const { t } = useLocale();
  const tRef = useRef(t);
  tRef.current = t;
  const { isLoading, bypassLoading } = usePreloader();
  const { theme } = useTheme();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;
  const splineContainer = useRef<HTMLDivElement>(null);
  const [splineApp, setSplineApp] = useState<Application>();
  const [isWebGLAvailable, setIsWebGLAvailable] = useState<boolean>(true);
  const selectedSkillRef = useRef<Skill | null>(null);

  const { playPressSound, playReleaseSound } = useSounds();

  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [activeSection, setActiveSection] = useState<Section>(getInitialSection);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const location = useLocation();

  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const suppressSoundRef = useRef(false);

  // Animation controllers refs
  const keycapAnimationsRef = useRef<{ start: () => void; stop: () => void } | undefined>(undefined);
  const handAnimationRef = useRef<{ start: () => void; stop: () => void } | undefined>(undefined);
  const rotateKeyboardRef = useRef<gsap.core.Tween | undefined>(undefined);
  const contactIdleRef = useRef<gsap.core.Tween | undefined>(undefined);
  const triggersRef = useRef<ReturnType<typeof ScrollTrigger.create>[]>([]);
  const sectionVersionRef = useRef(0);
  const suppressSectionUntilRef = useRef(0);
  const pendingSectionRef = useRef<Section | null>(null);
  const drawerOpenRef = useRef(false);
  const keyboardRevealedRef = useRef(false);
  const keyboardReadyRef = useRef(false);

  const [keyboardRevealed, setKeyboardRevealed] = useState(false);
  const navigate = useNavigate();

  // --- Event Handlers ---

  const isInSkillsSection = () => {
    const el = document.getElementById("skills");
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
  };

  const handleMouseHover = (e: SplineEvent) => {
    if (!splineApp || selectedSkillRef.current?.name === e.target.name) return;

    if (e.target.name === "body" || e.target.name === "platform") {
      if (selectedSkillRef.current) playReleaseSound();
      setSelectedSkill(null);
      selectedSkillRef.current = null;
      if (splineApp.getVariable("heading") && splineApp.getVariable("desc")) {
        splineApp.setVariable("heading", "");
        splineApp.setVariable("desc", "");
      }
    } else if (isInSkillsSection()) {
      if (!selectedSkillRef.current || selectedSkillRef.current.name !== e.target.name) {
        const skill = SKILLS[e.target.name as SkillNames];
        if (skill) {
          if (selectedSkillRef.current) playReleaseSound();
          playPressSound();
          setSelectedSkill(skill);
          selectedSkillRef.current = skill;
        }
      }
    }
  };

  const handleSplineInteractions = () => {
    if (!splineApp) return;

    const isInputFocused = () => {
      const activeElement = document.activeElement;
      return (
        activeElement &&
        (activeElement.tagName === "INPUT" ||
          activeElement.tagName === "TEXTAREA" ||
          (activeElement as HTMLElement).isContentEditable)
      );
    };

    splineApp.addEventListener("keyUp", () => {
      if (!splineApp || isInputFocused()) return;
      if (!suppressSoundRef.current) playReleaseSound();
      splineApp.setVariable("heading", "");
      splineApp.setVariable("desc", "");
    });
    splineApp.addEventListener("keyDown", (e) => {
      if (!splineApp || isInputFocused()) return;
      if (isDraggingRef.current) isDraggingRef.current = false;
      const skill = SKILLS[e.target.name as SkillNames];
      if (skill && isInSkillsSection()) {
        if (!suppressSoundRef.current) playPressSound();
        setSelectedSkill(skill);
        selectedSkillRef.current = skill;
        splineApp.setVariable("heading", tRef.current("skills", skill.name + ".label"));
        const p = Number(tRef.current("skills", skill.name + ".percentage"));
        const bar = Array.from({ length: 10 }, (_, i) => i < Math.round(p / 10) ? "•" : "◦").join(" ");
        splineApp.setVariable("desc", bar + "   " + p + "%\n" + tRef.current("skills", skill.name + ".shortDescription"));
      }
    });
    splineApp.addEventListener("mouseHover", handleMouseHover);

    const kbd = splineApp.findObjectByName("keyboard");
    if (!kbd) return;

    splineApp.addEventListener("mouseDown", (e) => {
      const name = e.target.name;
      if (!name) return;
      if (activeSectionRef.current !== "hero") return;
      if (!SKILLS[name as SkillNames]) {
        isDraggingRef.current = true;
        rotateKeyboardRef.current?.pause();
      }
    });

    splineApp.addEventListener("mouseUp", () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      const heroState = getKeyboardState({ section: "hero", isMobile: isMobileRef.current });
      gsap.to(kbd.rotation, {
        x: heroState.rotation.x,
        y: heroState.rotation.y,
        z: heroState.rotation.z,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          rotateKeyboardRef.current?.kill();
          const rk = gsap.to(kbd.rotation, {
            y: Math.PI * 2 + kbd.rotation.y,
            duration: 10,
            repeat: -1,
            yoyo: true,
            yoyoEase: true,
            ease: "back.inOut",
          });
          rotateKeyboardRef.current = rk;
        },
      });
    });
  };

  // --- Animation Setup Helpers ---

  // ScrollTrigger callbacks only report the section. The keyboard transform and
  // the per-section actions are applied in one place (see the activeSection
  // effect), so two sections can never open their actions at the same time.
  const requestSection = (section: Section) => {
    const pending = pendingSectionRef.current;

    if (pending) {
      // A deep link / nav click is scrolling us somewhere. Ignore every
      // section we merely pass through and only accept the destination.
      if (section === pending) {
        pendingSectionRef.current = null;
        suppressSectionUntilRef.current = 0;
      } else if (Date.now() < suppressSectionUntilRef.current) {
        return;
      } else {
        // Destination never reported (e.g. we were already inside it).
        pendingSectionRef.current = null;
      }
    }

    if (Date.now() < suppressSectionUntilRef.current) return;
    setActiveSection((current) => (current === section ? current : section));
  };

  const setupScrollAnimations = () => {
    if (!splineApp) return;

    triggersRef.current.forEach((trigger) => trigger.kill());
    triggersRef.current = [];

    // Swallow ScrollTrigger's initial refresh. On a deep link the page is
    // already scrolled to its section, and without this every crossed trigger
    // would fire onEnter (opening the drawer, starting the hand...) at once.
    pendingSectionRef.current = activeSectionRef.current;
    suppressSectionUntilRef.current = Date.now() + 900;

    const sections: { id: string; section: Section; prev: Section; start: string }[] = [
      { id: "about", section: "about", prev: "hero", start: "top 50%" },
      { id: "skills", section: "skills", prev: "about", start: "top 50%" },
      { id: "experience", section: "experience", prev: "skills", start: "top 50%" },
      { id: "projects", section: "projects", prev: "experience", start: "top 70%" },
      { id: "contact", section: "contact", prev: "projects", start: "top 30%" },
    ];

    sections.forEach(({ id, section, prev, start }) => {
      const trigger = ScrollTrigger.create({
        trigger: `#${id}`,
        start,
        end: "bottom bottom",
        onEnter: () => requestSection(section),
        onEnterBack: () => requestSection(section),
        onLeaveBack: () => requestSection(prev),
      });
      triggersRef.current.push(trigger);
    });
  };

  const getKeycapsAnimation = () => {
    if (!splineApp) return { start: () => { }, stop: () => { } };

    let tweens: gsap.core.Tween[] = [];
    const removePrevTweens = () => tweens.forEach((t) => t.kill());

    const start = () => {
      removePrevTweens();
      Object.values(SKILLS)
        .sort(() => Math.random() - 0.5)
        .forEach((skill, idx) => {
          const keycap = splineApp.findObjectByName(skill.name);
          if (!keycap) return;
          const t = gsap.to(keycap.position, {
            y: Math.random() * 200 + 200,
            duration: Math.random() * 2 + 2,
            delay: idx * 0.6,
            repeat: -1,
            yoyo: true,
            yoyoEase: "none",
            ease: "elastic.out(1,0.3)",
          });
          tweens.push(t);
        });
    };

    const stop = () => {
      removePrevTweens();
      Object.values(SKILLS).forEach((skill) => {
        const keycap = splineApp.findObjectByName(skill.name);
        if (!keycap) return;
        const t = gsap.to(keycap.position, {
          y: 0,
          duration: 4,
          repeat: 1,
          ease: "elastic.out(1,0.7)",
        });
        tweens.push(t);
      });
      setTimeout(removePrevTweens, 1000);
    };

    return { start, stop };
  };

  const getHandAnimation = () => {
    if (!splineApp) return { start: () => { }, stop: () => { } };

    const parent = splineApp.findObjectByName("keyboard-hand");
    const frameCount = 40;
    const frames = Array.from({ length: frameCount }, (_, i) =>
      splineApp.findObjectByName(`frame-${i + 1}`)
    );

    if (!parent || frames.some((f) => !f)) {
      return { start: () => { }, stop: () => { } };
    }

    let interval: ReturnType<typeof setInterval>;
    let frameIndex = 0;
    let direction = 1;

    const start = () => {
      clearInterval(interval);
      parent.visible = true;
      frames.forEach((f) => f!.visible = false);
      frames[0]!.visible = true;
      frameIndex = 0;
      direction = 1;
      interval = setInterval(() => {
        frames.forEach((f) => f!.visible = false);
        frameIndex += direction;
        if (frameIndex >= frameCount) {
          direction = -1;
          frameIndex = frameCount - 2;
        } else if (frameIndex < 0) {
          direction = 1;
          frameIndex = 1;
        }
        frames[frameIndex]!.visible = true;
      }, 100);
    };

    const stop = () => {
      clearInterval(interval);
      parent.visible = false;
      frames.forEach((f) => f!.visible = false);
    };

    return { start, stop };
  };

  const updateKeyboardTransform = async () => {
    if (!splineApp) return;
    const kbd = splineApp.findObjectByName("keyboard");
    if (!kbd) return;

    kbd.visible = false;
    await sleep(400);

    // Read the section again after the pre-reveal pause: the visitor may have
    // scrolled or followed a deep link while the keyboard was hidden.
    const currentState = getKeyboardState({
      section: activeSectionRef.current,
      isMobile: isMobileRef.current,
    });

    // Place the keyboard at its final pose before revealing it, so a deep link
    // never shows it sliding in from another section's orientation.
    gsap.set(kbd.position, currentState.position);
    if (activeSectionRef.current !== "hero") {
      // Hero owns its rotation through the idle sway tween.
      gsap.set(kbd.rotation, currentState.rotation);
    }

    kbd.visible = true;
    keyboardRevealedRef.current = true;
    setKeyboardRevealed(true);

    gsap.fromTo(
      kbd.scale,
      { x: 0.01, y: 0.01, z: 0.01 },
      {
        ...currentState.scale,
        duration: 1.5,
        ease: "elastic.out(1, 0.6)",
      }
    );

    // The drawer transition may have been triggered while the keyboard was
    // hidden; re-assert the state that belongs to the active section.
    if (drawerOpenRef.current) {
      requestAnimationFrame(() => splineApp.emitEvent("keyDown", "drawer-button"));
    }

    const allObjects = splineApp.getAllObjects();
    const keycaps = allObjects.filter((obj) => obj.name === "keycap");
    const desktopKeyCaps = allObjects.filter((obj) => obj.name === "keycap-desktop");
    const mobileKeyCaps = allObjects.filter((obj) => obj.name === "keycap-mobile");

    await sleep(900);

    if (isMobile) {
      mobileKeyCaps.forEach((keycap) => { keycap.visible = true; });
    } else {
      desktopKeyCaps.forEach(async (keycap, idx) => {
        await sleep(idx * 70);
        keycap.visible = true;
      });
    }

    keycaps.forEach(async (keycap, idx) => {
      keycap.visible = false;
      await sleep(idx * 70);
      keycap.visible = true;
      gsap.fromTo(
        keycap.position,
        { y: 200 },
        { y: 50, duration: 0.5, delay: 0.1, ease: "bounce.out" }
      );
    });

    // Wait for the last keycap to finish dropping in before flagging the
    // keyboard as ready. The hand typing loop (Projects) hangs off this so it
    // never appears while the keys are still materializing.
    const staggerCount = Math.max(
      keycaps.length,
      isMobile ? mobileKeyCaps.length : desktopKeyCaps.length,
    );
    await sleep(Math.max(0, staggerCount - 1) * 70 + 650);

    keyboardReadyRef.current = true;
    if (activeSectionRef.current === "projects") {
      handAnimationRef.current?.start();
    }
  };

  // --- Effects ---

  // We rely on Spline's native initialization, SplineErrorBoundary, and the timeout fallback
  // instead of an upfront canvas WebGL check, to prevent dummy context creation failures on some browsers.

  // We don't use an artificial timeout fallback for loading, because the Spline scene is large (21.2MB).
  // A timeout would prematurely cancel the download in browsers with a cold cache or slower connections,
  // preventing it from ever loading or caching.

  // Initialize GSAP and Spline interactions
  useEffect(() => {
    if (!splineApp) return;
    handleSplineInteractions();
    setupScrollAnimations();
    keycapAnimationsRef.current = getKeycapsAnimation();
    handAnimationRef.current = getHandAnimation();
    return () => {
      keycapAnimationsRef.current?.stop()
      handAnimationRef.current?.stop()
      triggersRef.current.forEach(trigger => trigger.kill());
      triggersRef.current = [];
    }

  }, [splineApp, isMobile]);

  // Track pointer for drag-to-rotate
  useEffect(() => {
    if (!splineApp) return;
    const kbd = splineApp.findObjectByName("keyboard");
    if (!kbd) return;
    const canvas = splineContainer.current?.querySelector("canvas");

    const snapBack = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      const state = getKeyboardState({ section: activeSectionRef.current, isMobile: isMobileRef.current });
      gsap.to(kbd.rotation, {
        x: state.rotation.x,
        y: state.rotation.y,
        z: state.rotation.z,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          if (activeSectionRef.current !== "hero") return;
          rotateKeyboardRef.current?.kill();
          const rk = gsap.to(kbd.rotation, {
            y: Math.PI * 2 + kbd.rotation.y,
            duration: 10,
            repeat: -1,
            yoyo: true,
            yoyoEase: true,
            ease: "back.inOut",
          });
          rotateKeyboardRef.current = rk;
        },
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      if (activeSectionRef.current !== "hero") return;
      if (!(e.buttons & 1)) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      kbd.rotation.y += dx * 0.005;
      kbd.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, kbd.rotation.x + dy * 0.005));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!canvas || !canvas.contains(e.target as Node)) return;
      if (activeSectionRef.current !== "hero") return;
      if (!(e.buttons & 1)) return;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      isDraggingRef.current = true;
      rotateKeyboardRef.current?.pause();
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", snapBack);

    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", snapBack);
    };
  }, [splineApp]);

  // Auto-press keyboard keys: postgres, nodejs, express, linux (only on projects section)
  useEffect(() => {
    if (!splineApp) return;

    if (activeSection !== "projects") {
      splineApp.setVariable("heading", "");
      splineApp.setVariable("desc", "");
      return;
    }

    suppressSoundRef.current = true;

    const skillNames = [SkillNames.POSTGRES, SkillNames.NODEJS, SkillNames.EXPRESS, SkillNames.LINUX];
    let index = 0;
    let pressing = false;

    const press = (name: SkillNames) => {
      const skill = SKILLS[name];
      if (!skill) return;
      splineApp.emitEvent('keyDown', name);
      setSelectedSkill(skill);
      selectedSkillRef.current = skill;
      splineApp.setVariable("heading", tRef.current("skills", skill.name + ".label"));
      const p = Number(tRef.current("skills", skill.name + ".percentage"));
      const bar = Array.from({ length: 10 }, (_, i) => i < Math.round(p / 10) ? "•" : "◦").join(" ");
      splineApp.setVariable("desc", bar + "   " + p + "%\n" + tRef.current("skills", skill.name + ".shortDescription"));
    };

    const release = (name: SkillNames) => {
      splineApp.emitEvent('keyUp', name);
      splineApp.setVariable("heading", "");
      splineApp.setVariable("desc", "");
    };

    const interval = setInterval(() => {
      if (pressing) {
        release(skillNames[index]);
        pressing = false;
        index = (index + 1) % skillNames.length;
      } else {
        press(skillNames[index]);
        pressing = true;
      }
    }, 100);

    return () => {
      clearInterval(interval);
      suppressSoundRef.current = false;
    };
  }, [splineApp, activeSection]);

  // Handle keyboard text visibility based on theme and section
  useEffect(() => {
    if (!splineApp) return;
    const textDesktopDark = splineApp.findObjectByName("text-desktop-dark");
    const textDesktopLight = splineApp.findObjectByName("text-desktop");
    const textMobileDark = splineApp.findObjectByName("text-mobile-dark");
    const textMobileLight = splineApp.findObjectByName("text-mobile");

    if (!textDesktopDark || !textDesktopLight || !textMobileDark || !textMobileLight) return;

    const setVisibility = (
      dDark: boolean,
      dLight: boolean,
      mDark: boolean,
      mLight: boolean
    ) => {
      textDesktopDark.visible = dDark;
      textDesktopLight.visible = dLight;
      textMobileDark.visible = mDark;
      textMobileLight.visible = mLight;
    };

    if (activeSection !== "skills") {
      setVisibility(false, false, false, false);
    } else if (theme === "dark") {
      isMobile
        ? setVisibility(false, false, false, true)
        : setVisibility(false, true, false, false);
    } else {
      isMobile
        ? setVisibility(false, false, true, false)
        : setVisibility(true, false, false, false);
    }
  }, [theme, splineApp, isMobile, activeSection, selectedSkill]);

  useEffect(() => {
    if (!selectedSkill || !splineApp) return;
    if (!isInSkillsSection()) return;
    splineApp.setVariable("heading", tRef.current("skills", selectedSkill.name + ".label"));
    const p = Number(tRef.current("skills", selectedSkill.name + ".percentage"));
    const bar = Array.from({ length: 10 }, (_, i) => i < Math.round(p / 10) ? "•" : "◦").join(" ");
    splineApp.setVariable("desc", bar + "   " + p + "%\n" + tRef.current("skills", selectedSkill.name + ".shortDescription"));
  }, [selectedSkill, splineApp]);

  // Single owner of the keyboard pose and the per-section actions. Keeping it
  // in one effect means a section can never leave a stale drawer/hand open and
  // two ScrollTriggers firing in the same tick cannot fight over the keyboard.
  useEffect(() => {
    if (!splineApp) return;
    const currentVersion = ++sectionVersionRef.current;

    const kbd = splineApp.findObjectByName("keyboard");
    if (!kbd) return;

    const state = getKeyboardState({
      section: activeSection,
      isMobile: isMobileRef.current,
    });
    const isContact = activeSection === "contact";
    const duration = keyboardRevealedRef.current ? (isContact ? 1.4 : 1) : 0;

    if (keyboardRevealedRef.current) {
      gsap.to(kbd.scale, { ...state.scale, duration, overwrite: "auto" });
    }
    gsap.to(kbd.position, { ...state.position, duration, overwrite: "auto" });

    rotateKeyboardRef.current?.kill();
    rotateKeyboardRef.current = undefined;

    let rotateKeyboard: gsap.core.Tween | undefined;
    let contactIdle: gsap.core.Tween | undefined;
    let handTimer: ReturnType<typeof setTimeout> | undefined;

    const settle = gsap.to(kbd.rotation, {
      x: state.rotation.x,
      y: state.rotation.y,
      z: state.rotation.z,
      duration,
      // Contact gets a longer, symmetric ease so the keyboard visibly flips
      // face-up instead of snapping into the new orientation.
      ease: isContact ? "power2.inOut" : "power1.out",
      overwrite: "auto",
      onComplete: () => {
        if (currentVersion !== sectionVersionRef.current) return;
        if (activeSection === "hero") {
          const rk = gsap.to(kbd.rotation, {
            y: Math.PI * 2 + kbd.rotation.y,
            duration: 10,
            repeat: -1,
            yoyo: true,
            yoyoEase: true,
            ease: "back.inOut",
          });
          rotateKeyboardRef.current = rk;
          rotateKeyboard = rk;
        } else if (activeSection === "contact") {
          // Once the flip-up has finished, keep the keyboard face-up and let it
          // breathe gently instead of flipping over again.
          const idle = gsap.to(kbd.rotation, {
            x: state.rotation.x + 0.05,
            y: state.rotation.y + 0.14,
            z: state.rotation.z + 0.035,
            duration: 4.5,
            repeat: -1,
            yoyo: true,
            yoyoEase: "sine.inOut",
            ease: "sine.inOut",
            overwrite: "auto",
          });
          contactIdleRef.current = idle;
          contactIdle = idle;
          keycapAnimationsRef.current?.start();
        }
      },
    });

    // Drawer: only About may keep it open.
    if (activeSection === "about") {
      if (!drawerOpenRef.current) {
        drawerOpenRef.current = true;
        requestAnimationFrame(() => {
          if (currentVersion !== sectionVersionRef.current) return;
          splineApp.emitEvent("keyDown", "drawer-button");
        });
      }
    } else if (drawerOpenRef.current) {
      drawerOpenRef.current = false;
      splineApp.emitEvent("keyUp", "drawer-button");
    }

    if (activeSection !== "skills") {
      splineApp.setVariable("heading", "");
      splineApp.setVariable("desc", "");
      setSelectedSkill(null);
      selectedSkillRef.current = null;
    }

    // Hand: only Projects, and only once the keyboard reveal has finished so
    // the typing hand does not float over keys that are still appearing.
    if (activeSection === "projects") {
      if (keyboardReadyRef.current) {
        handTimer = setTimeout(() => {
          if (currentVersion !== sectionVersionRef.current) return;
          handAnimationRef.current?.start();
        }, 300);
      } else {
        handAnimationRef.current?.stop();
      }
    } else {
      handAnimationRef.current?.stop();
    }

    // Keycaps float at Contact; the gentle idle sway is started by the settle
    // tween once the flip-up has completed.
    if (activeSection !== "contact") {
      keycapAnimationsRef.current?.stop();
    }

    return () => {
      if (handTimer) clearTimeout(handTimer);
      settle.kill();
      rotateKeyboard?.kill();
      contactIdle?.kill();
      rotateKeyboardRef.current?.kill();
      contactIdleRef.current?.kill();
      rotateKeyboardRef.current = undefined;
      contactIdleRef.current = undefined;
    };
  }, [activeSection, splineApp, isMobile]);

  // Follow the URL first: nav links and deep links change the hash before the
  // page finishes scrolling. Adopting the destination immediately closes the
  // previous section's actions, and the pending marker keeps ScrollTrigger from
  // re-opting every section we merely pass through on the way.
  useEffect(() => {
    const section = sectionFromHash(location.hash);
    if (!section || section === activeSectionRef.current) return;
    pendingSectionRef.current = section;
    suppressSectionUntilRef.current = Date.now() + 2600;
    setActiveSection(section);
  }, [location.hash]);

  // Reveal keyboard on load/route change and keep the URL in sync with it
  useEffect(() => {
    const hash = activeSection === "hero" ? "" : `#${SECTION_IDS[activeSection]}`;
    if (window.location.hash !== hash) {
      navigate("/" + hash, { replace: true });
    }

    if (!splineApp || isLoading || keyboardRevealed) return;
    updateKeyboardTransform();
  }, [splineApp, isLoading, activeSection]);

  if (!isWebGLAvailable) {
    return <WebGLFallback theme={theme} />;
  }

  return (
    <SplineErrorBoundary
      fallback={<WebGLFallback theme={theme} />}
      onError={(err) => {
        console.warn("Spline/WebGL error occurred, falling back to CSS background:", err);
        setIsWebGLAvailable(false);
        bypassLoading();
      }}
    >
      <Suspense fallback={<div>Loading...</div>}>
        <Spline
          className="w-full h-full fixed"
          ref={splineContainer}
          onLoad={(app: Application) => {
            setSplineApp(app);
            bypassLoading();
          }}
          scene="/assets/skills_keyboard.spline"
        />
      </Suspense>
    </SplineErrorBoundary>
  );
};

export default AnimatedBackground;

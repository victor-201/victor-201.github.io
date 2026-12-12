import React from "react";
import SmoothScroll from "@/components/smooth-scroll";
import AnimatedBackground from "@/components/animated-background";
import AboutSection from "@/components/sections/about";
import SkillsSection from "@/components/sections/skills";
import ExperienceSection from "@/components/sections/experience";
import ProjectsSection from "@/components/sections/projects";
import ContactSection from "@/components/sections/contact";
import HeroSection from "@/components/sections/hero";
import { SEO } from "@/infra/SEO";

function HomePage() {
    return (
        <>
            <SEO title="Nguyễn Văn Thắng — Full Stack Developer" />
            <SmoothScroll>
                <AnimatedBackground />
                <main className="canvas-overlay-mode">
                    <HeroSection />
                    <AboutSection />
                    <SkillsSection />
                    <ExperienceSection />
                    <ProjectsSection />
                    <ContactSection />
                </main>
            </SmoothScroll>
        </>
    );
}

export default HomePage;

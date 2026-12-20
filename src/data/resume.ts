/**
 * resume.ts – src/data/resume.ts
 * ---------------------------------------------------------------------------
 * Source of truth for the public resume content.
 * All text is intentionally kept in English for the resume.
 * Keep in sync with public/assets/cv/NguyenVanThang_Resume.{html,pdf}.
 */

// Personal Info
export const personal = {
  fullName: "Nguyen Van Thang",
  role: "Full-Stack Developer",
  email: "4.victor.201@gmail.com",
  phone: "+84 865 653 708",
  location: "Ho Chi Minh City, Vietnam",

  github: {
    label: "github.com/Victor-201",
    url: "https://github.com/Victor-201",
  },

  website: {
    label: "victorfolio.pages.dev",
    url: "https://victorfolio.pages.dev",
  },

  avatar: "/assets/cv/avatar.png",
  initials: "NVT",

  bio: "Full-Stack Developer (B.Sc. Information Technology, 2026) building features end to end with React/Next.js, NestJS and PostgreSQL. Architected an 8-service EV charging platform (124 REST endpoints, 359 backend tests) with row-locked booking and a Transactional Outbox, and led a four-developer team from client requirements to production handover.",
};

// Education
export const education = {
  institution: "Ho Chi Minh City University of Transport (UTH)",
  degree: "Bachelor of Information Technology",
  period: "2022 – 2026",
  gpa: "3.36/4.0",
  graduationNote: "Classification: Very Good",
};

// Freelance / Professional Experience
export const freelance = {
  period: "Feb 2026 – Jun 2026",
  title: "Freelance Full-Stack Developer",
  location: "Remote / Project-based",
  product: "chongscam.vn — scam-report lookup and transaction intermediary verification platform",

  bullets: [
    "Led a four-developer team from client requirements to production release and client handover; the team delivered 141 REST endpoints, 30 tables, 32 pages, Socket.IO chat and a Telegram bot (NestJS, React/TypeScript, PostgreSQL).",
    "Architected the system and designed the UI; set up the project structure and Git conventions, reviewed code and wrote 38 backend unit test cases.",
    "Secured the platform with cookie sessions, CSRF protection, PBKDF2, TOTP MFA, RBAC, rate limiting and Turnstile.",
    "Shipped with multi-stage Docker builds and a production Docker Compose stack (PostgreSQL, Redis, backups).",
  ],
};

// Selected Projects
export const projects = [
  {
    id: "ev-charging",
    period: "May 2026 – Sep 2026",
    title: "EV Charging Orchestration Platform",
    type: "Capstone Project (Individual)",
    tech: "NestJS, Next.js, TypeScript, PostgreSQL, RabbitMQ",
    meta: "8 services · 124 REST endpoints · 69 entities · 359 backend tests (85.54% coverage on session-service domain layer) · 5 GitHub Actions workflows · deployed on Render",
    links: [
      { label: "GitHub", href: "https://github.com/Victor-201/ev-charging-orchestration-platform" },
      { label: "Admin Demo", href: "https://victor-ev-admin.pages.dev" },
      { label: "Kiosk Demo", href: "https://victor-ev-kiosk.pages.dev" },
    ],

    description:
      "Distributed system for real-time EV charging, telemetry, and slot booking.",

    bullets: [
      "Engineered the booking flow from UI to database: kiosk/web-admin → NestJS REST API → one PostgreSQL transaction that locks the charger (SELECT ... FOR UPDATE) and checks time overlap to prevent double-booking.",
      "Implemented a Transactional Outbox in the same transaction, relayed to RabbitMQ with retry and dead-letter; added idempotent consumers (processed_events by eventId) and idempotency keys.",
      "Built the Next.js web-admin (TypeScript strict, 43 TSX files) streaming real-time charger telemetry over WebSocket.",
      "Secured 6 services with JWT access/refresh rotation (old session revoked, new token hashed), TOTP MFA, RBAC guards and DTO validation.",
    ],
  },

  {
    id: "victorfolio",
    period: "Aug 2025 – Present",
    title: "Victorfolio — Developer Portfolio",
    type: "Personal Project (Individual)",
    tech: "React 19, TypeScript, Spline, GSAP, Tailwind CSS, Radix UI, Socket.IO",
    links: [
      { label: "GitHub", href: "https://github.com/Victor-201" },
      { label: "Demo", href: "https://victorfolio.pages.dev" },
    ],

    description:
      "Interactive portfolio with 3D hero, animations, and real-time visitor features.",

    bullets: [
      "Built an interactive 3D keyboard hero from a Spline model, animated per section (separate desktop and mobile states) with GSAP ScrollTrigger and Lenis; keycap hover and press events show each skill's details. Lazy-loaded with a WebGL fallback if the scene fails.",
      "Built a bilingual (EN/VI) portfolio with dark/light theme and real-time visitor presence and cursor sync (Socket.IO), deployed on Cloudflare Pages.",
      "Added a Gemini chat assistant behind a Cloudflare Pages Function with rate limiting, CORS and prompt-injection protection.",
    ],
  },

  {
    id: "studyhub",
    period: "Nov 2025 – May 2026",
    title: "StudyHub — Collaborative Social Learning Platform",
    type: "Academic Project (Individual)",
    tech: "React, Vite, Redux Toolkit, Express.js, Kong, MySQL, MongoDB, RabbitMQ",
    links: [
      { label: "GitHub", href: "https://github.com/Victor-201/studyhub-platform" },
      { label: "Demo", href: "https://victor-studyhub.pages.dev" },
    ],

    description:
      "Microservices platform for study groups, document sharing, and real-time chat.",

    bullets: [
      "Architected 6 domain microservices behind a Kong API Gateway (125 route handlers), choosing MySQL for relational data and MongoDB for document-style content.",
      "Integrated OAuth 2.0 sign-in (Google, Facebook, GitHub, LinkedIn) with JWT and RBAC, Socket.IO chat and RabbitMQ notifications.",
      "Built the React 18 + Vite 7 client (59 components/pages) with Redux Toolkit and i18next (EN/VI).",
    ],
  },
];

// Technical Skills
export const skills: { category: string; items: string[] }[] = [
  {
    category: "Languages",
    items: ["TypeScript", "JavaScript", "SQL"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "Redux Toolkit", "Tailwind CSS"],
  },
  {
    category: "Backend",
    items: ["Node.js", "NestJS", "Express.js", "REST APIs", "JWT/RBAC", "Socket.IO", "OAuth 2.0", "TOTP MFA"],
  },
  {
    category: "Databases & Messaging",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "RabbitMQ"],
  },
  {
    category: "DevOps & Testing",
    items: ["Docker", "GitHub Actions", "Jest", "Git", "Render", "Cloudflare Pages"],
  },
  {
    category: "Architecture",
    items: ["Microservices", "Transactional Outbox", "Kong Gateway"],
  },
];

// Resume Download
export const cvFile = {
  path: "/assets/cv/NguyenVanThang_Resume.pdf",
  name: "NguyenVanThang_Resume.pdf",
};

// Footer
export const footer = {
  label: "Nguyen Van Thang • Full-Stack Developer",
};

// Section Headings
export const sections = {
  freelance: "Professional Experience",
  projects: "Selected Projects",
  education: "Education",
  skills: "Technical Skills",
};

// Labels inside the resume
export const labels = {
  tech: "Tech:",
};
/**
 * resume.ts — src/data/resume.ts
 * ──────────────────────────────────────────────────────────
 * Source of truth for all CV content.
 * All text is intentionally kept in English (international CV standard).
 *
 * Edit this file to update CV content.
 * The ResumePage component reads from here and never hard-codes text.
 */

// ─── Personal Info ────────────────────────────────────────
export const personal = {
  fullName: "Nguyen Van Thang",
  role: "Full-Stack Developer",
  email: "4.victor.201@gmail.com",
  location: "Ho Chi Minh City, Vietnam",

  github: {
    label: "GitHub: Victor-201",
    url: "https://github.com/Victor-201",
  },

  website: {
    label: "victorfolio.pages.dev",
    url: "https://victorfolio.pages.dev/",
  },

  avatar: "/assets/cv/avatar.png",
  initials: "NVT",

  bio: `Full-Stack Developer with a degree in Information Technology and experience leading a four-developer team from client requirements to deployment. Backend focus on Node.js, NestJS, PostgreSQL, concurrency control, and event-driven systems, complemented by React, Next.js, and TypeScript.`,
};

// ─── Education ────────────────────────────────────────────
export const education = {
  institution: "HCMC University of Transport (UTH)",
  degree: "Bachelor of Information Technology",
  period: "2022–2026",
  gpa: "3.36/4.0",
  graduationNote: "Degree Classification: Good",
};

// ─── Freelance / Independent Work ────────────────────────
export const freelance = {
  period: "Jan 2025 – Present",
  title: "Freelance Full-Stack Developer",
  location: "Remote / Project-Based",

  bullets: [
    "Led a team of four developers on chongscam.vn, a scam-report lookup and transaction intermediary verification platform.",
    "Worked directly with the client on requirements, system and UI design, and implementation through deployment.",
    "Built React/TypeScript interfaces and Express.js REST APIs with PostgreSQL, input validation, and JWT authentication; used Docker and GitHub Actions.",
  ],
};

// ─── Featured Projects ────────────────────────────────────
export const projects = [
  {
    id: "ev-charging",
    period: "May 2026 – Sep 2026",
    title: "EV Charging Orchestration Platform",
    type: "Capstone Project",

    description:
      "Distributed system for real-time EV charging, telemetry, and slot booking.",

    bullets: [
      "Contributed to an eight-service NestJS platform with 120+ REST endpoints for reservations, priority queues, charging sessions, and telemetry; integrated VNPay and TOTP/MFA with React/Next.js.",
      "Implemented PostgreSQL SELECT FOR UPDATE and overlap checks in one transaction to prevent double-booking; unit-tested the locking logic.",
      "Used RabbitMQ Transactional Outbox and idempotent consumers for reliable event delivery.",
    ],

    tech: "React, Next.js, NestJS, TypeScript, PostgreSQL, RabbitMQ, VNPay, Jest",
  },

  {
    id: "studyhub",
    period: "Nov 2025 – Sep 2026",
    title: "StudyHub — Collaborative Social Learning Platform",
    type: "Academic Project",

    description:
      "Microservices platform for study groups, document sharing, and real-time chat.",

    bullets: [
      "Contributed to six Express.js microservices for authentication, users, groups, documents, chat, and notifications behind Kong API Gateway; used Docker Compose.",
      "Implemented OAuth 2.0 login with Google, Facebook, GitHub, and LinkedIn; JWT access/refresh tokens and RBAC.",
      "Used MySQL, MongoDB, Socket.IO chat, and RabbitMQ Transactional Outbox for asynchronous notifications.",
    ],

    tech: "React, Node.js, Express.js, MySQL, MongoDB, Socket.IO, RabbitMQ, Kong, Docker",
  },

  {
    id: "victorfolio",
    period: "Aug 2025 – Sep 2026",
    title: "Victorfolio — Developer Portfolio & Real-Time Web App",
    type: "Personal Project",

    description:
      "Interactive portfolio with real-time visitor features and reusable UI components.",

    bullets: [
      "Built a bilingual React 19/TypeScript portfolio with reusable Radix UI and Tailwind CSS components.",
      "Implemented real-time visitor presence and synchronized cursor tracking with Socket.IO; deployed on Cloudflare Pages.",
    ],

    tech: "React 19, TypeScript, Tailwind CSS, Radix UI, Socket.IO, Cloudflare Pages",
  },
];

// ─── Technical Skills ─────────────────────────────────────
export const skills: { category: string; items: string[] }[] = [
  {
    category: "Languages",
    items: ["TypeScript", "JavaScript", "SQL"],
  },

  {
    category: "Frontend",
    items: [
      "React",
      "Next.js",
      "Redux Toolkit",
      "Tailwind CSS",
      "HTML5",
      "CSS3",
    ],
  },

  {
    category: "Backend",
    items: [
      "Node.js",
      "NestJS",
      "Express.js",
      "REST APIs",
      "TypeORM",
      "Socket.IO",
    ],
  },

  {
    category: "Databases & Caching",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "MySQL",
    ],
  },

  {
    category: "Architecture & Messaging",
    items: [
      "Microservices",
      "API Gateway",
      "RabbitMQ",
      "Transactional Outbox",
      "Pessimistic Locking",
    ],
  },

  {
    category: "DevOps & Testing",
    items: [
      "Docker",
      "GitHub Actions",
      "Jest",
      "Supertest",
      "Git",
    ],
  },

  {
    category: "Security",
    items: [
      "JWT",
      "OAuth 2.0",
      "RBAC",
      "TOTP/MFA",
    ],
  },

  { category: "Tools", items: ["GitHub", "Postman"] },
];

// ─── CV Download ──────────────────────────────────────────
export const cvFile = {
  path: "/assets/cv/Nguyen_Van_Thang.pdf",
  name: "Nguyen_Van_Thang.pdf",
};

// ─── Footer ───────────────────────────────────────────────
export const footer = {
  label: "Nguyen Van Thang · Full-Stack Developer",
};

// ─── Section Headings ─────────────────────────────────────
export const sections = {
  freelance: "Professional Experience",
  projects: "Selected Projects",
  education: "Education",
  skills: "Technical Skills",
};

// ─── Labels inside CV ─────────────────────────────────────
export const labels = {
  tech: "Tech:",
};

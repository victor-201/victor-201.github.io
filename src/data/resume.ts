/**
 * resume.ts — src/data/resume.ts
 * ──────────────────────────────────────────────────────────
 * Source of truth for the public resume content.
 * All text is intentionally kept in English for the resume.
 *
 * Edit this file to update resume content.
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

  bio: "Full-Stack Developer with a degree in Information Technology and experience leading a four-developer team from client requirements to product deployment. Strong backend focus on Node.js, NestJS, PostgreSQL, concurrency control, and event-driven systems, complemented by React, Next.js, and TypeScript.",
};

// ─── Education ────────────────────────────────────────────
export const education = {
  institution: "HCMC University of Transport (UTH)",
  degree: "Bachelor of Information Technology",
  period: "2022–2026",
  gpa: "3.36/4.0",
  graduationNote: "Degree Classification: Very Good",
};

// ─── Freelance / Independent Work ────────────────────────
export const freelance = {
  period: "Jan 2025 – Present",
  title: "Freelance Full-Stack Developer",
  location: "Remote / Project-Based",

  bullets: [
    "Led a team of four developers to deliver a web platform for scam-report lookup and transaction intermediary verification.",
    "Worked directly with the client to gather requirements, design the system and UI, and coordinate implementation through deployment.",
    "Built React/TypeScript interfaces and Express.js REST APIs with PostgreSQL data modeling, input validation, and JWT authentication; used Docker and GitHub Actions for packaging and automated builds.",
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
      "Contributed to an eight-service NestJS platform with 120+ REST endpoints for EV charging reservations, priority queues, sessions, and telemetry; integrated VNPay payments and TOTP-based MFA with React/Next.js interfaces.",
      "Implemented PostgreSQL row-level locking (SELECT FOR UPDATE) and overlap checks in a single transaction to prevent double-booking in the reservation flow; unit-tested the locking logic.",
      "Used the Transactional Outbox pattern with RabbitMQ for reliable event publication and idempotent consumers to tolerate duplicate message deliveries.",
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
      "Contributed to six Express.js microservices for authentication, users, study groups, documents, chat, and notifications behind a Kong API Gateway; used Docker Compose for local orchestration.",
      "Implemented OAuth 2.0 login with four providers (Google, Facebook, GitHub, LinkedIn), JWT access/refresh tokens, and role-based access control (RBAC).",
      "Used MySQL and MongoDB for service-specific storage, Socket.IO for real-time chat, and RabbitMQ with a Transactional Outbox for asynchronous notifications.",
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
      "Built a bilingual (English/Vietnamese) React 19 and TypeScript portfolio with reusable Radix UI and Tailwind CSS components.",
      "Implemented real-time visitor presence and synchronized cursor tracking with Socket.IO; deployed the frontend on Cloudflare Pages.",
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
    category: "Security",
    items: [
      "JWT",
      "OAuth 2.0",
      "RBAC",
      "TOTP/MFA",
    ],
  },

  {
    category: "DevOps, Testing & Tools",
    items: ["Docker", "GitHub Actions", "Jest", "Supertest", "Git", "GitHub", "Postman"],
  },
];

// ─── Resume Download ─────────────────────────────────────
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

// ─── Labels inside the resume ────────────────────────────
export const labels = {
  tech: "Tech:",
};

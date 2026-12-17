/**
 * resume.ts – src/data/resume.ts
 * ---------------------------------------------------------------------------
 * Source of truth for the public resume content.
 * All text is intentionally kept in English for the resume.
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
    url: "https://victorfolio.pages.dev/",
  },

  avatar: "/assets/cv/avatar.png",
  initials: "NVT",

  bio: "Full-Stack Developer with a Bachelor’s degree in Information Technology, experienced in leading a four-developer team from client requirements to production deployment. Strong backend focus on Node.js, NestJS, PostgreSQL, concurrency control, and event-driven microservices built and deployed independently, complemented by React, Next.js, and TypeScript. Focused on maintainable code, reliable APIs, and scalable software.",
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
  period: "Jan 2025 – Present",
  title: "Freelance Full-Stack Developer — chongscam.vn",
  location: "Remote / Project-based",

  bullets: [
    "Led a team of four developers to deliver a web platform for scam-report lookup and transaction intermediary verification, from requirements to production deployment, then handed the product over to the client.",
    "Gathered client requirements, designed the system and UI, and coordinated team implementation.",
    "Built React/TypeScript interfaces and Express.js REST APIs with PostgreSQL data modeling, input validation, and JWT authentication; used Docker and GitHub Actions for packaging and automated builds.",
  ],
};

// Selected Projects
export const projects = [
  {
    id: "ev-charging",
    period: "May 2026 – Sep 2026",
    title: "EV Charging Orchestration Platform",
    type: "Capstone Project (Individual)",
    tech: "NestJS, TypeORM, PostgreSQL, Redis, RabbitMQ",

    description:
      "Distributed system for real-time EV charging, telemetry, and slot booking.",

    bullets: [
      "Implemented PostgreSQL row-level locking (SELECT FOR UPDATE) and overlap checks in a single transaction to prevent double-booking in the reservation flow; unit-tested booking logic at 85–99% statement coverage.",
      "Designed and built an eight-service NestJS platform (120+ REST endpoints, 69 entities, 360 tests) for reservations, priority queues, charging sessions, and telemetry; integrated VNPay payments and TOTP MFA.",
      "Used Redis (ioredis) for IP-based login rate limiting and failed-login counters, plus read-through caching of charger availability with single-flight locks against cache stampedes and geo search for nearby stations.",
      "Applied the Transactional Outbox pattern with RabbitMQ for reliable event publication, with idempotent consumers to tolerate duplicate deliveries. Deployed on Render and Cloudflare Pages.",
    ],
  },

  {
    id: "studyhub",
    period: "Nov 2025 – Sep 2026",
    title: "StudyHub — Collaborative Social Learning Platform",
    type: "Academic Project (Individual)",
    tech: "React, Express.js, Kong, MySQL, MongoDB, Socket.IO, RabbitMQ",

    description:
      "Microservices platform for study groups, document sharing, and real-time chat.",

    bullets: [
      "Designed and built six microservices (auth, users, study groups, documents, chat, notifications) with 110+ REST endpoints behind a Kong API Gateway; used Docker Compose locally and deployed on Render.",
      "Implemented OAuth 2.0 login with four providers (Google, Facebook, GitHub, LinkedIn), JWT access/refresh tokens, and RBAC; used MySQL and MongoDB for service-specific storage, Socket.IO for real-time chat, and RabbitMQ with a Transactional Outbox for asynchronous notifications.",
    ],
  },

  {
    id: "victorfolio",
    period: "Aug 2025 – Sep 2026",
    title: "Victorfolio — Developer Portfolio & Real-Time Web App",
    type: "Personal Project (Individual)",
    tech: "React 19, TypeScript, Tailwind CSS, Socket.IO",

    description:
      "Interactive portfolio with real-time visitor features and reusable UI components.",

    bullets: [
      "Built a bilingual (English/Vietnamese), responsive portfolio with dark/light theme using Radix UI and Tailwind.",
      "Implemented real-time visitor presence and cursor sync with Socket.IO; deployed on Cloudflare Pages.",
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
    items: ["React", "Next.js", "Redux Toolkit", "Tailwind CSS", "Radix UI", "HTML5", "CSS3"],
  },
  {
    category: "Backend",
    items: ["Node.js", "NestJS", "Express.js", "REST APIs", "TypeORM", "Socket.IO"],
  },
  {
    category: "Databases & Caching",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Redis"],
  },
  {
    category: "Architecture & Messaging",
    items: ["Microservices", "API Gateway", "RabbitMQ", "Transactional Outbox", "Pessimistic Locking"],
  },
  {
    category: "Security",
    items: ["JWT", "OAuth 2.0", "RBAC", "TOTP/MFA"],
  },
  {
    category: "DevOps & Tools",
    items: ["Docker", "GitHub Actions", "Render", "Cloudflare Pages", "Jest", "Supertest", "Git", "Postman"],
  }
];

// Resume Download
export const cvFile = {
  path: "/assets/cv/Nguyen_Van_Thang_Full-Stack_Developer_FINAL.pdf",
  name: "CV_Nguyen_Van_Thang_Full-Stack_Developer_FINAL.pdf",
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
import type { Metadata } from "next";
import Image from "next/image";
import Journey, { type Milestone } from "@/components/about/Journey";
import ContactBand from "@/components/home/ContactBand";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Rein Gavino, a 4th-year Computer Engineering student in the Philippines building full-stack web apps: point-of-sale, ordering and business workflow systems.",
};

const FACTS = [
  { label: "Studying", value: "BS Computer Engineering, 4th year" },
  { label: "In daily use", value: "Artisan Coffee's POS and inventory" },
  { label: "Building now", value: "A franchising workflow for a client" },
  { label: "Looking for", value: "Junior software roles and contract work" },
];

const MILESTONES: Milestone[] = [
  {
    year: "2017",
    age: "Age 13",
    stage: "The spark",
    title: "At 13, I opened Unity.",
    narrative:
      "Programming started with video games. I wanted to know how virtual physics and game loops worked, so I opened Unity and followed YouTube tutorials, piecing together player controllers, sprite movement and my first C# scripts.",
    tools: ["Unity 3D", "C#", "Game physics", "Sprite animation"],
    highlight: "The first time a world I made reacted to code.",
  },
  {
    year: "2022",
    age: "University",
    stage: "The discipline",
    title: "Computer Engineering",
    narrative:
      "University turned curiosity into fundamentals. Game scripts became object-oriented design, data structures, algorithms and databases, and I started building for the web.",
    tools: ["OOP", "Data structures", "Algorithms", "SQL", "JavaScript"],
    highlight: "From making things move to making them correct.",
  },
  {
    year: "2024",
    age: "Production",
    stage: "The execution",
    title: "Systems people rely on",
    narrative:
      "The first software for real businesses: a coffee shop POS with a live ticket queue for the rush, and Salo sa Antipolo, keeping table states in sync between waiters and the cashier.",
    tools: ["Next.js", "PostgreSQL", "Prisma", "Firebase", "POS workflows"],
    highlight: "Reliability matters most when people are busy.",
  },
  {
    year: "2026",
    age: "Now",
    stage: "The present",
    title: "In daily use, and growing",
    narrative:
      "Artisan Coffee runs its counter on my POS every day, now with inventory built in. Alongside it I'm building a workflow system for a franchising company: inquiries, proposals, supervisor approvals and documents in one place. I'm finishing my degree on the way.",
    tools: ["Next.js", "TypeScript", "SQLite / PostgreSQL", "Document generation", "Email workflows"],
    highlight: "Software that people open every morning.",
  },
];

const TOOLKIT = [
  {
    area: "Frontend and interfaces",
    text: "Responsive interfaces with clean component structure and forms that validate as you type.",
    tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui and Radix", "React Hook Form + Zod"],
  },
  {
    area: "Backend and data",
    text: "Database schemas, transactional order flows, roles and permissions, and structured APIs.",
    tools: ["Node.js", "PostgreSQL", "SQLite", "Prisma", "Supabase", "Firebase", "REST APIs"],
  },
  {
    area: "Documents and integrations",
    text: "The parts businesses actually run on: generated proposals, spreadsheets in, email out, notifications.",
    tools: ["pdf-lib and PDF.js", "Word templates", "ExcelJS", "Nodemailer and IMAP", "Web push"],
  },
  {
    area: "Testing and delivery",
    text: "Browser checks for the flows that matter, type checks on every change, and a calm release.",
    tools: ["Playwright", "TypeScript", "ESLint", "Git and GitHub", "Vercel"],
  },
];

export default function AboutPage() {
  return (
    <>
      <main id="main" className="pt-32 md:pt-44">
        <section aria-labelledby="about-title" className="frame grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="relative aspect-[3/4] w-full max-w-[560px] overflow-hidden rounded-[24px] bg-ground-high" data-rise>
            <Image
              src="/profile.jpg"
              alt="Rein Gavino sitting in an arched window"
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 92vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col lg:pt-4">
            <h1 id="about-title" className="display text-[clamp(64px,9vw,152px)] text-ink" data-rise>
              About
            </h1>
            <p className="mt-8 max-w-[34rem] text-[clamp(22px,2vw,28px)] leading-[1.35] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
              I&apos;m Rein, a 4th-year Computer Engineering student in the Philippines. I build full-stack web apps
              and the operational tools businesses run on.
            </p>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.6] text-ink" data-rise style={{ ["--rise-i" as string]: 2 }}>
              I don&apos;t like staying in one corner of software. I enjoy connecting all the parts: clean interfaces,
              reliable transactional backends, and the documents, emails and approvals in between.
            </p>
            <dl className="mt-auto grid gap-3 pt-12 sm:grid-cols-2" data-rise style={{ ["--rise-i" as string]: 3 }}>
              {FACTS.map((f) => (
                <div key={f.label} className="rounded-[16px] bg-ground-raised p-4">
                  <dt className="text-[14px] text-ink-soft">{f.label}</dt>
                  <dd className="mt-1 text-[16px] font-medium leading-snug text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="journey-title" className="frame pt-32 md:pt-48">
          <div className="grid gap-6 md:grid-cols-[1fr_minmax(300px,420px)] md:items-end md:gap-16">
            <h2 id="journey-title" className="display text-[clamp(44px,6.4vw,104px)] text-ink" data-rise>
              From 13 to production
            </h2>
            <p className="max-w-[26rem] text-[18px] leading-[1.5] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
              Four turning points, from a first Unity tutorial to software a business opens every morning. Pick a year.
            </p>
          </div>
          <div className="mt-12 md:mt-16" data-rise style={{ ["--rise-i" as string]: 2 }}>
            <Journey milestones={MILESTONES} />
          </div>
        </section>

        <section aria-labelledby="toolkit-title" className="frame pt-32 md:pt-48">
          <h2 id="toolkit-title" className="display text-[clamp(44px,6.4vw,104px)] text-ink" data-rise>
            Toolkit
          </h2>
          <dl className="mt-12 grid gap-x-16 gap-y-12 md:mt-16 md:grid-cols-2">
            {TOOLKIT.map((t, i) => (
              <div key={t.area} data-rise style={{ ["--rise-i" as string]: i }}>
                <dt className="display text-[clamp(28px,2.6vw,40px)] text-ink">{t.area}</dt>
                <dd className="mt-3 max-w-[30rem] text-[17px] leading-[1.55] text-ink">{t.text}</dd>
                <dd className="mt-4 font-mono text-[13px] leading-[1.8] text-copper-hi">{t.tools.join(" · ")}</dd>{/* taste-skill-ignore */}
              </div>
            ))}
          </dl>
        </section>

        <ContactBand />
      </main>
      <Footer />
    </>
  );
}

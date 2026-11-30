import type { Metadata } from "next";
import Image from "next/image";
import Journey, { type Milestone } from "@/components/about/Journey";
import ContactBand from "@/components/home/ContactBand";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Rein Gavino, a 4th-year Computer Engineering student in the Philippines building full-stack web apps, POS systems and AR hardware simulations.",
};

const FACTS = [
  { label: "Studying", value: "BS Computer Engineering, 4th year" },
  { label: "Based in", value: "Philippines" },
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
      "University turned curiosity into fundamentals. Game scripts became object-oriented design, algorithms, discrete mathematics and digital logic, and I started working with microcontrollers.",
    tools: ["OOP", "Data structures", "Digital logic", "Microcontrollers", "C++"],
    highlight: "Software architecture and hardware, learned side by side.",
  },
  {
    year: "2024",
    age: "Production",
    stage: "The execution",
    title: "Systems people rely on",
    narrative:
      "Building software for real businesses: the Coffee Shop POS with its live ticket queue for the rush, and Salo sa Antipolo, keeping table states in sync between waiters and the cashier.",
    tools: ["Next.js", "PostgreSQL", "Prisma", "Firebase", "POS workflows"],
    highlight: "Reliability matters most when people are busy.",
  },
  {
    year: "2026",
    age: "Now",
    stage: "The present",
    title: "Building across the stack",
    narrative:
      "TypeScript and SQL in the morning, a slow query after lunch, Unity or a circuit in the afternoon. I'm finishing my degree and looking for a team to build with.",
    tools: ["Full-stack web", "Relational databases", "Hardware and simulation"],
    highlight: "Always learning, always building.",
  },
];

const TOOLKIT = [
  {
    area: "Frontend and interfaces",
    text: "Responsive interfaces with clean component structure, built to feel quick.",
    tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "HTML and CSS"],
  },
  {
    area: "Backend and systems",
    text: "Database schemas, transactional order flows, authentication and structured APIs.",
    tools: ["Node.js", "PostgreSQL", "Prisma", "Firebase", "REST APIs"],
  },
  {
    area: "Hardware and 3D",
    text: "Experiences beyond the browser, from Android AR to microcontroller circuits.",
    tools: ["Unity 3D", "C#", "AR Foundation", "Vuforia", "Android SDK", "Arduino"],
  },
  {
    area: "Tooling",
    text: "Version control, deployment and the everyday workflow.",
    tools: ["Git and GitHub", "VS Code", "Vercel", "npm"],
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
              I&apos;m Rein, a 4th-year Computer Engineering student in the Philippines. I build full-stack web apps,
              operational tools and interactive simulations.
            </p>
            <p className="mt-6 max-w-[34rem] text-[18px] leading-[1.6] text-ink" data-rise style={{ ["--rise-i" as string]: 2 }}>
              I don&apos;t like staying in one corner of software. I enjoy connecting all the parts: clean interfaces,
              reliable transactional backends, and the hardware and game engines underneath.
            </p>
            <dl className="mt-auto grid gap-4 pt-12 sm:grid-cols-3" data-rise style={{ ["--rise-i" as string]: 3 }}>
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
              Four turning points, from a first Unity tutorial to systems a business runs on. Pick a year.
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

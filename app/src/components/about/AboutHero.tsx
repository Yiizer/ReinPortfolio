"use client";

import ScreensCanvas from "@/components/home/ScreensCanvas";

interface Fact {
  label: string;
  value: string;
}

/**
 * About's first screen, built like the home hero: a line of facts on top, the
 * portrait floating as a card over the glossy floor in the middle, and the
 * title with the intro underneath.
 */
export default function AboutHero({ facts }: { facts: Fact[] }) {
  return (
    <section
      aria-labelledby="about-title"
      className="frame relative flex flex-col gap-10 pb-16 pt-16 md:grid md:min-h-[100svh] md:grid-cols-[1fr_minmax(300px,380px)] md:grid-rows-[auto_auto_auto] md:gap-x-16 md:gap-y-0 md:pb-12 md:pt-24"
    >
      <div className="fade-bottom relative -mx-[var(--margin)] h-[56svh] min-h-[380px] md:col-span-2 md:row-start-2 md:my-2 md:h-[clamp(440px,56svh,720px)] md:min-h-0">
        <ScreensCanvas
          screens={[{ name: "Rein Gavino", type: "Portrait", src: "/profile.jpg", width: 768, height: 1024 }]}
          label="Portrait of Rein Gavino sitting in an arched window, floating as a card"
        />
      </div>

      <dl
        className="order-3 grid gap-x-8 gap-y-2 text-[15px] md:order-none md:col-start-1 md:row-start-1 md:grid-cols-2 md:self-start"
        data-rise
        style={{ ["--rise-i" as string]: 3 }}
      >
        {facts.map((f) => (
          <div key={f.label} className="flex items-baseline gap-3">
            <span aria-hidden className="inline-block h-[2px] w-4 shrink-0 translate-y-[-4px] bg-copper" />
            <span>
              <dt className="inline text-ink-soft">{f.label}: </dt>
              <dd className="inline text-ink">{f.value}</dd>
            </span>
          </div>
        ))}
      </dl>

      <p
        className="order-4 max-w-[22rem] text-[19px] leading-[1.45] text-ink md:order-none md:col-start-2 md:row-start-1 md:justify-self-end"
        data-rise
        style={{ ["--rise-i" as string]: 4 }}
      >
        I don&apos;t like staying in one corner of software. I like connecting the parts.
      </p>

      <div className="order-1 md:order-none md:col-start-1 md:row-start-3 md:self-end">
        <h1 id="about-title" className="display text-[clamp(64px,12vw,96px)] text-ink md:text-[clamp(64px,min(8vw,13svh),140px)]" data-rise>
          About
        </h1>
        <p className="mt-6 max-w-[36rem] text-[18px] leading-[1.5] text-ink md:text-[20px]" data-rise style={{ ["--rise-i" as string]: 1 }}>
          I&apos;m Rein, a 4th-year Computer Engineering student in the Philippines. I build full-stack web apps and the
          operational tools businesses run on.
        </p>
      </div>

      <p
        className="order-2 max-w-[24rem] text-[17px] leading-[1.55] text-ink-soft md:order-none md:col-start-2 md:row-start-3 md:self-end md:justify-self-end"
        data-rise
        style={{ ["--rise-i" as string]: 2 }}
      >
        Clean interfaces, reliable transactional backends, and the documents, emails and approvals in between: that is
        where I do my best work.
      </p>
    </section>
  );
}

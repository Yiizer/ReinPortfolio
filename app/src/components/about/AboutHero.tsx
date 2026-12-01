"use client";

import ScreensCanvas from "@/components/home/ScreensCanvas";

interface Fact {
  label: string;
  value: string;
}

/**
 * About's first screen. On desktop the scene fills the screen and the
 * portrait floats as a card in the middle, with the words on either side of
 * it: the title and intro on the left, a line and the facts on the right.
 * Phones stack it: the card, then the words.
 */
export default function AboutHero({ facts }: { facts: Fact[] }) {
  return (
    <section aria-labelledby="about-title" className="relative md:h-[100svh] md:min-h-[720px] md:max-h-[1040px]">
      <div className="fade-bottom relative mt-16 h-[56svh] min-h-[380px] md:absolute md:inset-0 md:mt-0 md:h-auto md:min-h-0">
        <ScreensCanvas
          screens={[{ name: "Rein Gavino", type: "Portrait", src: "/profile.jpg", width: 768, height: 1024 }]}
          label="Portrait of Rein Gavino sitting in an arched window, floating as a card"
        />
      </div>

      {/* the middle column is left open for the card */}
      <div className="frame relative mt-10 grid gap-10 pb-16 md:pointer-events-none md:absolute md:inset-0 md:mt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,36%)_minmax(0,1fr)] md:gap-x-10 md:pb-14 md:pt-28">
        <div className="md:col-start-1 md:self-end">
          <h1 id="about-title" className="display text-[clamp(64px,12vw,96px)] text-ink md:text-[clamp(72px,8.4vw,150px)]" data-rise>
            About
          </h1>
          <p className="mt-6 max-w-[30rem] text-[18px] leading-[1.5] text-ink md:text-[20px]" data-rise style={{ ["--rise-i" as string]: 1 }}>
            I&apos;m Rein, and I help businesses turn ideas into organized, functional operations. Whether you&apos;re
            just getting started or improving the setup you have, let&apos;s build something that works for you.
          </p>
          <p className="mt-4 max-w-[30rem] text-[17px] leading-[1.55] text-ink-soft" data-rise style={{ ["--rise-i" as string]: 2 }}>
            Clean interfaces, reliable transactional backends, and the documents, emails and approvals in between: that
            is where I do my best work.
          </p>
        </div>

        <div className="flex flex-col gap-10 md:col-start-3 md:justify-between">
          <p className="max-w-[22rem] text-[19px] leading-[1.45] text-ink md:text-[21px]" data-rise style={{ ["--rise-i" as string]: 3 }}>
            I don&apos;t like staying in one corner of software. I like connecting the parts.
          </p>
          <dl className="space-y-4" data-rise style={{ ["--rise-i" as string]: 4 }}>
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="flex items-center gap-3 text-[14px] text-ink-soft">
                  <span aria-hidden className="inline-block h-[2px] w-4 shrink-0 bg-copper" />
                  {f.label}
                </dt>
                <dd className="mt-1 pl-7 text-[16px] font-medium leading-snug text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

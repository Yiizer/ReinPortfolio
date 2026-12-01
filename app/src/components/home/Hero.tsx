"use client";

import Image from "next/image";
import ScreensCanvas from "./ScreensCanvas";
import CopyEmail from "./CopyEmail";
import ArrowButton from "@/components/ui/ArrowButton";
import { STAGE, STAGE_SELECT_EVENT } from "@/data/stage";
import { CONTACT_EMAIL } from "@/data/site";

const FACTS = ["7 projects built", "A POS in daily use at a coffee shop", "Building a franchising system for RMC2"];

export default function Hero() {
  const screens = STAGE.map((s) => ({
    name: s.project.name,
    type: s.project.type,
    src: s.cover,
    width: s.coverWidth,
    height: s.coverHeight,
  }));

  const select = (index: number) => {
    window.dispatchEvent(new CustomEvent(STAGE_SELECT_EVENT, { detail: index }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("work")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="frame relative flex flex-col gap-10 pb-16 md:grid md:min-h-[100svh] md:grid-cols-[1fr_minmax(300px,360px)] md:grid-rows-[auto_auto_auto] md:gap-x-16 md:gap-y-0 md:pb-12 md:pt-24"
    >
      {/* The screens get their own band between the top line and the headline, so nothing ever sits on them. */}
      <div className="fade-bottom relative -mx-[var(--margin)] h-[42svh] min-h-[300px] md:col-span-2 md:row-start-2 md:my-2 md:h-[clamp(400px,50svh,680px)] md:min-h-0">
        <ScreensCanvas screens={screens} onSelect={select} />
      </div>

      <ul
        className="order-3 space-y-1.5 text-[15px] text-ink-soft md:order-none md:col-start-1 md:row-start-1"
        data-rise
        style={{ ["--rise-i" as string]: 3 }}
      >
        {FACTS.map((f) => (
          <li key={f} className="flex items-baseline gap-3">
            <span aria-hidden className="inline-block h-[2px] w-4 translate-y-[-4px] bg-copper" />
            {f}
          </li>
        ))}
      </ul>

      <p
        className="order-4 max-w-[22rem] text-[19px] leading-[1.45] text-ink md:order-none md:col-start-2 md:row-start-1 md:justify-self-end"
        data-rise
        style={{ ["--rise-i" as string]: 4 }}
      >
        Figuring out the right tools, systems and processes shouldn&apos;t make it harder. Let me take that off
        your plate.
      </p>

      <div className="order-1 md:order-none md:col-start-1 md:row-start-3 md:self-end">
        <h1
          id="hero-title"
          className="display max-w-[20ch] text-[clamp(46px,12.4vw,64px)] text-ink md:text-[clamp(56px,min(6.6vw,11.5svh),116px)]"
          data-rise
        >
          Setting up a business is hard enough.
        </h1>
        <p
          className="mt-6 max-w-[34rem] text-[18px] leading-[1.5] text-ink md:mt-6 md:text-[20px]"
          data-rise
          style={{ ["--rise-i" as string]: 1 }}
        >
          From website setup and POS solutions to business software and operational systems, I help businesses
          find, set up and implement the right tools. Pick a screen to see one working.
        </p>
      </div>

        <aside
          aria-label="Availability"
          className="order-2 rounded-[20px] bg-ground-raised p-5 md:order-none md:col-start-2 md:row-start-3 md:self-end"
          data-rise
          style={{ ["--rise-i" as string]: 2 }}
        >
          <div className="flex items-center gap-4">
            <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full">
              <Image src="/profile.jpg" alt="Portrait of Rein Gavino" fill sizes="56px" className="object-cover" priority />
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-ink">Rein Gavino</p>
              <p className="text-[14px] leading-snug text-ink-soft">4th-year Computer Engineering · Philippines</p>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[15px] text-ink">
            <span aria-hidden className="led inline-block h-2 w-2 rounded-full bg-led" />
            Taking on new projects
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <ArrowButton href={`mailto:${CONTACT_EMAIL}`} icon="up-right">
              Start a conversation
            </ArrowButton>
            <CopyEmail className="text-ink-soft hover:text-ink" />
          </div>
        </aside>
    </section>
  );
}

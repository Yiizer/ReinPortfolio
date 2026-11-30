"use client";

import Image from "next/image";
import BoardCanvas from "./BoardCanvas";
import CopyEmail from "./CopyEmail";
import { STAGE, STAGE_SELECT_EVENT } from "@/data/stage";
import { CONTACT_EMAIL } from "@/data/site";

const FACTS = ["6 projects built", "Ordering systems for a café and a restaurant", "AR + Arduino thesis"];

export default function Hero() {
  const chips = STAGE.map((s) => ({ label: s.chip, name: s.project.name }));

  const select = (index: number) => {
    window.dispatchEvent(new CustomEvent(STAGE_SELECT_EVENT, { detail: index }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("work")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative md:h-[100svh] md:min-h-[700px] md:max-h-[1100px]"
    >
      <div className="relative h-[52svh] min-h-[340px] md:absolute md:inset-0 md:h-auto md:min-h-0">
        <BoardCanvas chips={chips} onSelect={select} />
      </div>

      <div className="frame relative grid gap-10 pb-16 md:pointer-events-none md:absolute md:inset-0 md:grid-cols-[1fr_minmax(300px,360px)] md:grid-rows-[auto_1fr_auto] md:gap-x-16 md:gap-y-0 md:pb-10 md:pt-28">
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
          I like the parts nobody sees: the queue between counter and kitchen, the wire between the board and
          the motor.
        </p>

        <div className="order-1 -mt-6 md:order-none md:col-start-1 md:row-start-3 md:mt-0 md:self-end">
          <h1
            id="hero-title"
            className="display max-w-[15ch] text-[clamp(46px,12.4vw,64px)] text-ink md:text-[clamp(64px,7.6vw,132px)]"
            data-rise
          >
            Full-stack, down to the circuit.
          </h1>
          <p
            className="mt-6 max-w-[34rem] text-[18px] leading-[1.5] text-ink md:mt-8 md:text-[20px]"
            data-rise
            style={{ ["--rise-i" as string]: 1 }}
          >
            Rein Gavino builds web apps, point-of-sale systems and AR hardware simulations. Pick a chip to see the
            project it stands for.
          </p>
        </div>

        <aside
          aria-label="Availability"
          className="order-2 bg-ground-raised p-5 md:pointer-events-auto md:order-none md:col-start-2 md:row-start-3 md:self-end"
          data-rise
          style={{ ["--rise-i" as string]: 2 }}
        >
          <div className="flex items-center gap-4">
            <span className="relative block h-16 w-16 shrink-0 overflow-hidden">
              <Image
                src="/profile.jpg"
                alt="Portrait of Rein Gavino"
                fill
                sizes="64px"
                className="object-cover"
                priority
              />
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-ink">Rein Gavino</p>
              <p className="text-[14px] leading-snug text-ink-soft">4th-year Computer Engineering · Philippines</p>
              <p className="mt-1 flex items-center gap-2 text-[14px] text-ink">
                <span aria-hidden className="led inline-block h-2 w-2 bg-led" />
                Open to roles and contract work
              </p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex-1 bg-copper px-4 py-2.5 text-center text-[15px] font-medium text-ground transition-colors hover:bg-copper-hi active:translate-y-px"
            >
              Email me
            </a>
            <CopyEmail />
          </div>
        </aside>
      </div>
    </section>
  );
}

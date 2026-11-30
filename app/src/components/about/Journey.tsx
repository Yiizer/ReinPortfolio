"use client";

import { useRef, useState } from "react";

export interface Milestone {
  year: string;
  age: string;
  stage: string;
  title: string;
  narrative: string;
  tools: string[];
  highlight: string;
}

/**
 * The journey as a set of year tabs. Picking a year swaps the story beside a
 * large year numeral; arrow keys move between years. Replaces the old
 * scroll-locked timeline, so the page scrolls normally.
 */
export default function Journey({ milestones }: { milestones: Milestone[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const m = milestones[active];
  const n = milestones.length;

  const select = (i: number, focus = false) => {
    const next = (i + n) % n;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Years"
        className="relative grid grid-cols-4 gap-2"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") select(active + 1, true);
          if (e.key === "ArrowLeft") select(active - 1, true);
          if (e.key === "Home") select(0, true);
          if (e.key === "End") select(n - 1, true);
        }}
      >
        {milestones.map((x, i) => {
          const on = i === active;
          return (
            <button
              key={x.year}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`year-${x.year}`}
              aria-selected={on}
              aria-controls="journey-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => select(i)}
              className={`group rounded-[16px] px-3 py-3 text-left transition-colors duration-300 sm:px-4 sm:py-4 ${
                on ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
              }`}
            >
              <span className={`block text-[18px] font-semibold tabular-nums sm:text-[22px] ${on ? "text-ink" : "text-ink-soft"}`}>
                {x.year}
              </span>
              <span className="block truncate text-[13px] text-ink-faint sm:text-[14px]">{x.age}</span>
              <span className="mt-3 block h-[3px] overflow-hidden rounded-full bg-line">
                <span
                  className={`block h-full rounded-full bg-copper transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
                    i <= active ? "w-full" : "w-0"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="journey-panel"
        role="tabpanel"
        aria-labelledby={`year-${m.year}`}
        className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-16"
      >
        <div key={`num-${m.year}`} className="journey-in">
          <p aria-hidden className="display text-[clamp(96px,17vw,280px)] leading-[0.82] text-copper">
            {m.year}
          </p>
          <p className="mt-4 text-[17px] text-ink-soft">{m.stage}</p>
        </div>
        <div key={`text-${m.year}`} className="journey-in [animation-delay:80ms] md:pt-4">
          <h3 className="display text-[clamp(32px,3.4vw,52px)] text-ink">{m.title}</h3>
          <p className="mt-5 text-[18px] leading-[1.6] text-ink">{m.narrative}</p>
          <p className="mt-6 text-[17px] leading-[1.5] text-ink">
            <span aria-hidden className="mr-2 text-copper-hi">
              →
            </span>
            {m.highlight}
          </p>
          <p className="mt-6 font-mono text-[13px] leading-[1.8] text-copper-hi">{m.tools.join(" · ")}</p>{/* taste-skill-ignore: approved spec-text face */}
          <div className="mt-8 flex gap-2">
            <StepButton label="Earlier year" disabled={active === 0} onClick={() => select(active - 1)} d="M10 3L5 8l5 5" />
            <StepButton label="Later year" disabled={active === n - 1} onClick={() => select(active + 1)} d="M6 3l5 5-5 5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StepButton({ label, onClick, d, disabled }: { label: string; onClick: () => void; d: string; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-ground-high text-ink transition-[background-color,transform,opacity] duration-200 hover:bg-line active:scale-95 disabled:opacity-35"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </button>
  );
}

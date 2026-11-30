"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { STAGE, STAGE_SELECT_EVENT, type FlowStep, type Focus, type StageProject } from "@/data/stage";
import ArrowButton from "@/components/ui/ArrowButton";
import { useReducedMotion } from "./useReducedMotion";

/*
  The projects stage plays each project as a short flow. Every step shows its
  screen whole first, so it is clear where you are, then makes one slow move
  into the part the caption is about and holds there. Then the next step,
  then the next project. Nothing is drawn on the screenshots; the captions
  live under the stage and in the panel.
*/

const STEP_MS = 5600;
/** How long each screen is shown whole before the camera moves in. */
const HOLD_MS = 1100;
/** How long the single move into the focus takes. */
const MOVE_MS = 1500;
const N = STAGE.length;

interface Size {
  w: number;
  h: number;
}

interface Layer {
  id: number;
  p: number;
  s: number;
}

const ease = "ease-[cubic-bezier(.22,1,.36,1)]";

/** Signed distance from the active project, wrapped into -1..N-2. */
function offsetOf(i: number, active: number) {
  let d = (i - active + N) % N;
  if (d > N - 2) d -= N;
  return d;
}

function fit(stage: Size, w: number, h: number, mobile: boolean): Size {
  const ratio = w / h;
  const bw = Math.min(stage.w * (mobile ? 0.9 : 0.8), stage.h * (mobile ? 0.84 : 0.8) * ratio);
  return { w: bw, h: bw / ratio };
}

/** Camera transform that brings a focus point to the middle of the stage without showing past the shot's edges. */
function cameraFor(stage: Size, box: Size, f: Focus) {
  const left = (stage.w - box.w) / 2;
  const top = (stage.h - box.h) / 2;
  const s = f.z;
  const axis = (want: number, size: number, frame: number, offset: number) => {
    const scaled = size * s;
    if (scaled <= frame) return (frame - scaled) / 2 - offset;
    return Math.min(-offset, Math.max(frame - offset - scaled, want));
  };
  return {
    x: axis(stage.w / 2 - left - s * (f.x / 100) * box.w, box.w, stage.w, left),
    y: axis(stage.h / 2 - top - s * (f.y / 100) * box.h, box.h, stage.h, top),
    s,
  };
}

export default function WorkStage() {
  const [pos, setPos] = useState({ p: 0, s: 0 });
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, p: 0, s: 0 }]);
  const [stage, setStage] = useState<Size>({ w: 960, h: 600 });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const nextId = useRef(1);

  const mobile = stage.w < 640;
  const current = STAGE[pos.p];
  const step = current.steps[pos.s];
  const playing = !paused && inView && !reduced;
  const lastId = layers[layers.length - 1].id;

  const goTo = useCallback((p: number, s: number) => {
    const pp = ((p % N) + N) % N;
    setPos({ p: pp, s });
    setLayers((ls) => [...ls.slice(-1), { id: nextId.current++, p: pp, s }]);
  }, []);

  const advance = useCallback(
    (dir: 1 | -1) => {
      let p = pos.p;
      let s = pos.s + dir;
      if (s >= STAGE[p].steps.length) {
        p = (p + 1) % N;
        s = 0;
      } else if (s < 0) {
        p = (p - 1 + N) % N;
        s = STAGE[p].steps.length - 1;
      }
      goTo(p, s);
    },
    [pos, goTo]
  );

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    if (sectionRef.current) io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // the hero's screens put a project in front, from its first step
  useEffect(() => {
    const onSelect = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (typeof i === "number") goTo(i, 0);
    };
    window.addEventListener(STAGE_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(STAGE_SELECT_EVENT, onSelect);
  }, [goTo]);

  // autoplay: one step every STEP_MS, then on to the next project
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => advance(1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, lastId, advance]);

  // keep the active project's thumbnail in view on the phone rail
  useEffect(() => {
    const rail = railRef.current;
    const item = rail?.children[pos.p] as HTMLElement | undefined;
    if (!rail || !item || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollTo({ left: item.offsetLeft - (rail.clientWidth - item.clientWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [pos.p, reduced]);

  // on phones the panel sits below the stage: bring the stage back into view when a step is picked there
  const revealStage = () => {
    const el = stageRef.current;
    if (!el || window.innerWidth >= 1024) return;
    const r = el.getBoundingClientRect();
    if (r.top < 64 || r.bottom > window.innerHeight) {
      window.scrollTo({ top: window.scrollY + r.top - 80, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) advance(dx < 0 ? 1 : -1);
  };

  return (
    <section ref={sectionRef} id="work" aria-labelledby="work-title" className="frame scroll-mt-16 pt-32 md:pt-48">
      <div className="grid gap-6 md:grid-cols-[1fr_minmax(320px,400px)] md:items-end md:gap-16">
        <h2 id="work-title" className="display text-[clamp(44px,6.4vw,104px)] text-ink" data-rise>
          Three builds, step by step.
        </h2>
        <p className="max-w-[26rem] text-[18px] leading-[1.5] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
          Each project plays through what actually happens in it, screen by screen. Pick any step to jump there.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[1fr_380px] lg:gap-10">
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start" data-rise style={{ ["--rise-i" as string]: 2 }}>
          {/* the stage: nothing is drawn on top of the screenshots */}
          <div
            ref={stageRef}
            className="stage relative aspect-[4/3] w-full touch-pan-y overflow-clip rounded-[20px] sm:aspect-[16/10] lg:max-h-[calc(100svh-390px)] lg:min-h-[360px]"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            aria-roledescription="carousel"
            aria-label={`${current.project.name}, step ${pos.s + 1} of ${current.steps.length}`}
          >
            {/* neighbouring projects wait at the sides, out of focus */}
            {STAGE.map((p, i) => {
              const d = offsetOf(i, pos.p);
              if (d === 0) return null;
              const b = fit(stage, p.coverWidth, p.coverHeight, mobile);
              return (
                <div
                  key={p.project.slug}
                  aria-hidden
                  className={`absolute overflow-hidden rounded-[8px] transition-[transform,opacity] duration-700 ${ease}`}
                  style={{
                    width: b.w,
                    height: b.h,
                    left: (stage.w - b.w) / 2,
                    top: (stage.h - b.h) / 2,
                    transform: `translateX(${d * stage.w * (mobile ? 0.62 : 0.44)}px) scale(0.56)`,
                    opacity: Math.abs(d) === 1 ? 0.4 : 0,
                    filter: "blur(6px) saturate(0.6)",
                    transitionProperty: reduced ? "none" : undefined,
                  }}
                >
                  <Image src={p.cover} alt="" fill sizes="30vw" className="object-cover" />
                </div>
              );
            })}

            {layers.map((l, i) => (
              <Shot
                key={l.id}
                step={STAGE[l.p].steps[l.s]}
                alt={`${STAGE[l.p].project.name}: ${STAGE[l.p].steps[l.s].title}`}
                stage={stage}
                mobile={mobile}
                leaving={i < layers.length - 1}
                reduced={reduced}
                priority={l.id === 0}
              />
            ))}
          </div>

          {/* caption for the step on screen, with the controls */}
          <div className="mt-3 flex flex-col gap-3 rounded-[16px] bg-ground-raised p-3 pl-5 sm:flex-row sm:items-center" aria-live="polite">
            <div key={lastId} className="caption-in min-w-0 flex-1 py-1">
              <p className="text-[14px] tabular-nums text-ink-soft">
                Step {pos.s + 1} of {current.steps.length}
              </p>
              <p className="mt-0.5 text-[16px] font-semibold text-ink">{step.title}</p>
              <p className="mt-0.5 text-[15px] leading-snug text-ink-soft">{step.text}</p>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
            <RoundButton label="Previous step" onClick={() => advance(-1)}>
              <path d="M10 3L5 8l5 5" />
            </RoundButton>
            <RoundButton
              label={paused || reduced ? "Play the flow" : "Pause the flow"}
              onClick={() => setPaused((v) => !v)}
              disabled={reduced}
              strong
            >
              {paused || reduced ? (
                <path d="M5 3.2l7.5 4.8L5 12.8z" fill="currentColor" stroke="none" />
              ) : (
                <path d="M5.5 3.5v9M10.5 3.5v9" />
              )}
            </RoundButton>
            <RoundButton label="Next step" onClick={() => advance(1)}>
              <path d="M6 3l5 5-5 5" />
            </RoundButton>
            </div>
          </div>

          {/* projects */}
          <ul
            ref={railRef}
            className="-mx-[var(--margin)] mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--margin)] pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-[repeat(var(--n),minmax(0,1fr))] sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
            aria-label="Choose a project"
            style={{ ["--n" as string]: N }}
          >
            {STAGE.map((p, i) => {
              const on = i === pos.p;
              return (
                <li key={p.project.slug} className="w-[68%] shrink-0 snap-center sm:w-auto">
                  <button
                    type="button"
                    onClick={() => goTo(i, 0)}
                    aria-current={on}
                    className={`group block w-full rounded-[16px] p-2 text-left transition-colors duration-300 ${
                      on ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
                    }`}
                  >
                    <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px]">
                      <Image
                        src={p.cover}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 20vw, 60vw"
                        className={`object-cover object-left-top transition-[opacity,transform] duration-500 ${ease} ${
                          on ? "opacity-100" : "opacity-60 group-hover:scale-[1.03] group-hover:opacity-90"
                        }`}
                      />
                    </span>
                    <span className="mt-2 block px-1.5">
                      <span className={`block truncate text-[15px] font-medium ${on ? "text-ink" : "text-ink-soft"}`}>
                        {p.project.name}
                      </span>
                      <span className="block truncate text-[13px] text-ink-faint">
                        {p.project.type} · {p.steps.length} steps
                      </span>
                    </span>
                    {/* one segment per step; the current one fills while it plays */}
                    <span className="mx-1.5 mb-1 mt-2.5 flex gap-1" aria-hidden>
                      {p.steps.map((_, k) => (
                        <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
                          <span
                            key={on && k === pos.s ? `${lastId}-${playing}` : "idle"}
                            className={`block h-full rounded-full bg-copper ${
                              !on || k > pos.s ? "w-0" : k < pos.s ? "w-full" : playing ? "tick-run" : "w-full"
                            }`}
                            style={{ ["--tick-ms" as string]: `${STEP_MS}ms` }}
                          />
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <ProjectPanel
          key={current.project.slug}
          item={current}
          active={pos.s}
          onStep={(s) => {
            goTo(pos.p, s);
            revealStage();
          }}
        />
      </div>
    </section>
  );
}

/** One screen of a flow: fades in whole, then eases once into its focus and holds. */
function Shot({
  step,
  alt,
  stage,
  mobile,
  leaving,
  reduced,
  priority,
}: {
  step: FlowStep;
  alt: string;
  stage: Size;
  mobile: boolean;
  leaving: boolean;
  reduced: boolean;
  priority: boolean;
}) {
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    // reduced motion: the whole screen stays in view, with no camera move
    if (reduced) return;
    const t = setTimeout(() => setFocused(true), HOLD_MS);
    return () => clearTimeout(t);
  }, [reduced]);

  const box = fit(stage, step.width, step.height, mobile);
  const cam = cameraFor(stage, box, focused && !reduced ? step.focus : { x: 50, y: 50, z: 1 });

  return (
    <div aria-hidden={leaving} className={`absolute inset-0 ${leaving ? "shot-out" : "shot-in"}`} style={{ zIndex: leaving ? 3 : 4 }}>
      <div
        className="absolute overflow-hidden rounded-[8px]"
        style={{ width: box.w, height: box.h, left: (stage.w - box.w) / 2, top: (stage.h - box.h) / 2 }}
      >
        <div
          className="relative h-full w-full origin-top-left"
          style={{
            transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`,
            transition: focused && !reduced ? `transform ${MOVE_MS}ms cubic-bezier(.65,0,.35,1)` : "none",
          }}
        >
          <Image
            src={step.src}
            alt={leaving ? "" : alt}
            fill
            sizes="(min-width: 1024px) 62vw, 94vw"
            className="object-contain"
            priority={priority}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  children,
  strong,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  strong?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,transform,opacity] duration-200 active:scale-95 disabled:opacity-40 ${
        strong ? "bg-ink text-ground hover:bg-ink/85" : "bg-ground-high text-ink hover:bg-line"
      }`}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}

function ProjectPanel({ item, active, onStep }: { item: StageProject; active: number; onStep: (s: number) => void }) {
  const p = item.project;
  return (
    <aside aria-label={`${p.name} details`} className="panel-in min-w-0 lg:pt-1">
      <p className="text-[14px] text-ink-soft">
        {p.type} · {p.status}
      </p>
      <h3 className="display mt-2 text-[clamp(36px,3.4vw,52px)] text-ink">{p.name}</h3>
      <p className="mt-3 text-[17px] leading-[1.5] text-ink">{p.subtitle}.</p>

      <h4 className="mt-8 text-[15px] font-semibold text-ink">How it works</h4>
      <ol className="mt-3 space-y-1.5">
        {item.steps.map((st, k) => {
          const on = active === k;
          return (
            <li key={`${st.src}-${k}`}>
              <button
                type="button"
                onClick={() => onStep(k)}
                aria-current={on ? "step" : undefined}
                className={`group flex w-full items-start gap-3 rounded-[14px] p-3 text-left transition-colors duration-300 ${
                  on ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums transition-colors duration-300 ${
                    on ? "bg-copper text-ground" : k < active ? "bg-ink text-ground" : "bg-ground-high text-ink-soft"
                  }`}
                >
                  {k + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium text-ink">{st.title}</span>
                  <span
                    className={`grid transition-[grid-template-rows] duration-500 ${ease} ${
                      on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <span className="overflow-hidden">
                      <span className="mt-0.5 block text-[14px] leading-snug text-ink-soft">{st.text}</span>
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {p.role && (
        <>
          <h4 className="mt-8 text-[15px] font-semibold text-ink">My part</h4>
          <p className="mt-2 text-[15px] leading-[1.55] text-ink">{p.role}</p>
        </>
      )}

      <h4 className="mt-8 text-[15px] font-semibold text-ink">Built with</h4>
      <p className="mt-2 text-[15px] leading-[1.55] text-ink-soft">{p.stack.join(", ")}</p>

      <div className="mt-8">
        {p.external ? (
          <ArrowButton href={p.href} external icon="up-right">
            Open the live site
          </ArrowButton>
        ) : (
          <ArrowButton href={`/works#${p.slug}`} tone="soft">
            See it on the Work page
          </ArrowButton>
        )}
      </div>
    </aside>
  );
}

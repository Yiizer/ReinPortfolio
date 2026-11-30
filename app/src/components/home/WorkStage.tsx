"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { STAGE, STAGE_SELECT_EVENT, type StageProject } from "@/data/stage";
import ArrowButton from "@/components/ui/ArrowButton";
import { useReducedMotion } from "./useReducedMotion";

const AUTOPLAY_MS = 8000;
const N = STAGE.length;

interface Size {
  w: number;
  h: number;
}

/** Signed distance from the active project, wrapped into -1..N-2. */
function offsetOf(i: number, active: number) {
  let d = (i - active + N) % N;
  if (d > N - 2) d -= N;
  return d;
}

function fit(stage: Size, p: StageProject, mobile: boolean): Size {
  const ratio = p.width / p.height;
  const w = Math.min(stage.w * (mobile ? 0.9 : 0.8), stage.h * (mobile ? 0.84 : 0.78) * ratio);
  return { w, h: w / ratio };
}

const ease = "ease-[cubic-bezier(.22,1,.36,1)]";

export default function WorkStage() {
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState<number | null>(null);
  const [screen, setScreen] = useState<string | null>(null);
  const [stage, setStage] = useState<Size>({ w: 960, h: 600 });
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const mobile = stage.w < 640;
  const current = STAGE[active];
  const zoomed = focus !== null && screen === null;
  const playing = !paused && !held && inView && !zoomed && !reduced;

  const go = useCallback((i: number) => {
    setActive(((i % N) + N) % N);
    setFocus(null);
    setScreen(null);
  }, []);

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

  // the hero's screens put a project in front
  useEffect(() => {
    const onSelect = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (typeof i === "number") go(i);
    };
    window.addEventListener(STAGE_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(STAGE_SELECT_EVENT, onSelect);
  }, [go]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, active, go]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed]);

  // keep the active thumbnail in view on the phone rail, without moving the page
  useEffect(() => {
    const rail = railRef.current;
    const item = rail?.children[active] as HTMLElement | undefined;
    if (!rail || !item || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollTo({ left: item.offsetLeft - (rail.clientWidth - item.clientWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  // on phones the panel sits below the stage: bring the stage into view so the change is seen.
  // On desktop the stage column is sticky, so it is already on screen.
  const revealStage = () => {
    const el = stageRef.current;
    if (!el || window.innerWidth >= 1024) return;
    const r = el.getBoundingClientRect();
    if (r.top < 64 || r.bottom > window.innerHeight) {
      window.scrollTo({ top: window.scrollY + r.top - 80, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const showFeature = (i: number) => {
    setScreen(null);
    setFocus(i);
    revealStage();
  };

  /* camera: bring the feature's point to the middle of the stage, keeping the shot over the frame */
  const box = fit(stage, current, mobile);
  const left = (stage.w - box.w) / 2;
  const top = (stage.h - box.h) / 2;
  let cam = { x: 0, y: 0, s: 1 };
  if (zoomed && focus !== null) {
    const p = current.pins[focus];
    const s = mobile ? 2 : 2.3;
    const clampAxis = (want: number, size: number, frame: number, offset: number) => {
      const scaled = size * s;
      if (scaled <= frame) return (frame - scaled) / 2 - offset;
      return Math.min(-offset, Math.max(frame - offset - scaled, want));
    };
    cam = {
      x: clampAxis(stage.w / 2 - left - s * (p.x / 100) * box.w, box.w, stage.w, left),
      y: clampAxis(stage.h / 2 - top - s * (p.y / 100) * box.h, box.h, stage.h, top),
      s,
    };
  }

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = zoomed ? null : { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) go(active + (dx < 0 ? 1 : -1));
  };

  const motion = reduced ? "none" : undefined;

  return (
    <section ref={sectionRef} id="work" aria-labelledby="work-title" className="frame scroll-mt-16 pt-32 md:pt-48">
      <div className="grid gap-6 md:grid-cols-[1fr_minmax(320px,400px)] md:items-end md:gap-16">
        <h2 id="work-title" className="display text-[clamp(44px,6.4vw,104px)] text-ink" data-rise>
          Three builds, up close.
        </h2>
        <p className="max-w-[26rem] text-[18px] leading-[1.5] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
          Real screens from three projects. Pick a feature or a screen beside it and the stage follows.
        </p>
      </div>

      <div
        className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[1fr_380px] lg:gap-10"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
      >
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start" data-rise style={{ ["--rise-i" as string]: 2 }}>
          {/* the stage: nothing is drawn on top of the screenshots */}
          <div
            ref={stageRef}
            className="stage relative aspect-[4/3] w-full touch-pan-y overflow-clip rounded-[20px] sm:aspect-[16/10] lg:max-h-[calc(100svh-390px)] lg:min-h-[360px]"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            aria-roledescription="carousel"
            aria-label="Projects"
          >
            {STAGE.map((p, i) => {
              const d = offsetOf(i, active);
              const isActive = d === 0;
              const b = fit(stage, p, mobile);
              const shift = stage.w * (mobile ? 0.62 : 0.44);
              const scale = d === 0 ? 1 : Math.abs(d) === 1 ? 0.56 : 0.4;
              const hidden = zoomed ? !isActive : Math.abs(d) > 1;
              const src = isActive && screen ? screen : p.shot;
              const alt = isActive && screen ? p.project.screenshots?.find((s) => s.src === screen)?.title ?? p.shotAlt : p.shotAlt;
              return (
                <figure
                  key={p.project.slug}
                  aria-hidden={!isActive}
                  className={`absolute m-0 transition-[transform,opacity,filter] duration-700 ${ease}`}
                  style={{
                    width: b.w,
                    height: b.h,
                    left: (stage.w - b.w) / 2,
                    top: (stage.h - b.h) / 2,
                    transform: `translateX(${d * shift}px) scale(${scale})`,
                    opacity: hidden ? 0 : isActive ? 1 : 0.4,
                    filter: isActive ? "none" : "blur(6px) saturate(0.6)",
                    zIndex: isActive ? 3 : 2 - Math.abs(d),
                    transitionProperty: motion,
                  }}
                >
                  <div
                    className="relative h-full w-full origin-top-left overflow-hidden rounded-[8px] transition-transform duration-[900ms] ease-[cubic-bezier(.65,0,.25,1)]"
                    style={{
                      transform: isActive ? `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` : "none",
                      transitionProperty: motion,
                    }}
                    onClick={() => zoomed && setFocus(null)}
                  >
                    <Image
                      src={src}
                      alt={isActive ? alt : ""}
                      fill
                      sizes="(min-width: 1024px) 62vw, 94vw"
                      className="object-contain"
                      priority={i === 0}
                      draggable={false}
                    />
                  </div>
                </figure>
              );
            })}
          </div>

          {/* caption strip, below the stage while zoomed in */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ${ease} ${
              zoomed ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
            style={{ transitionProperty: motion }}
            aria-hidden={!zoomed}
          >
            <div className="overflow-hidden">
              {focus !== null && (
                <div className="flex items-center gap-3 rounded-[16px] bg-ground-raised p-3 pl-5" aria-live="polite">
                  <div className="min-w-0 flex-1 py-1">
                    <p className="text-[16px] font-semibold text-ink">{current.pins[focus].title}</p>
                    <p className="mt-0.5 text-[15px] leading-snug text-ink-soft">{current.pins[focus].text}</p>
                  </div>
                  <span className="hidden text-[14px] tabular-nums text-ink-faint sm:block">
                    {focus + 1} of {current.pins.length}
                  </span>
                  <RoundButton
                    label="Previous feature"
                    onClick={() => setFocus((focus - 1 + current.pins.length) % current.pins.length)}
                    tabIndex={zoomed ? 0 : -1}
                  >
                    <path d="M10 3L5 8l5 5" />
                  </RoundButton>
                  <RoundButton
                    label="Next feature"
                    onClick={() => setFocus((focus + 1) % current.pins.length)}
                    tabIndex={zoomed ? 0 : -1}
                  >
                    <path d="M6 3l5 5-5 5" />
                  </RoundButton>
                  <RoundButton label="Zoom out" onClick={() => setFocus(null)} tabIndex={zoomed ? 0 : -1} strong>
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </RoundButton>
                </div>
              )}
            </div>
          </div>

          {/* thumbnails: the way to move between projects */}
          <div className="mt-3 flex items-stretch gap-3">
            <ul
              ref={railRef}
              className="-mx-[var(--margin)] flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--margin)] pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-[repeat(var(--n),minmax(0,1fr))] sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
              aria-label="Choose a project"
              style={{ ["--n" as string]: N }}
            >
              {STAGE.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.project.slug} className="w-[68%] shrink-0 snap-center sm:w-auto">
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={on}
                      className={`group block w-full rounded-[16px] p-2 text-left transition-colors duration-300 ${
                        on ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
                      }`}
                    >
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px]">
                        <Image
                          src={p.shot}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 16vw, 60vw"
                          className={`object-cover object-left-top transition-[opacity,transform] duration-500 ${ease} ${
                            on ? "opacity-100" : "opacity-60 group-hover:scale-[1.03] group-hover:opacity-90"
                          }`}
                        />
                      </span>
                      <span className="mt-2 block px-1.5">
                        <span className={`block truncate text-[15px] font-medium ${on ? "text-ink" : "text-ink-soft"}`}>
                          {p.project.name}
                        </span>
                        <span className="block truncate text-[13px] text-ink-faint">{p.project.type}</span>
                      </span>
                      <span className="mx-1.5 mb-1 mt-2.5 block h-[3px] overflow-hidden rounded-full bg-line">
                        <span
                          key={`${active}-${playing}`}
                          className={`block h-full rounded-full bg-copper ${on ? (playing ? "tick-run" : "w-full") : "w-0"}`}
                          style={{ ["--tick-ms" as string]: `${AUTOPLAY_MS}ms` }}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              disabled={reduced}
              className="hidden w-12 shrink-0 items-center justify-center rounded-[16px] bg-ground-raised text-ink transition-colors hover:bg-ground-high disabled:opacity-40 sm:flex"
            >
              <PlayPause paused={paused || reduced} />
            </button>
          </div>
          <div className="mt-3 flex justify-end sm:hidden">
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              disabled={reduced}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ground-raised px-4 text-[14px] text-ink disabled:opacity-40"
            >
              <PlayPause paused={paused || reduced} />
              {paused || reduced ? "Play slideshow" : "Pause slideshow"}
            </button>
          </div>
        </div>

        <ProjectPanel
          key={current.project.slug}
          item={current}
          focus={zoomed ? focus : null}
          screen={screen}
          onFeature={(i) => (zoomed && focus === i ? setFocus(null) : showFeature(i))}
          onScreen={(src) => {
            setFocus(null);
            setScreen(src === current.shot ? null : src);
            revealStage();
          }}
        />
      </div>
      <p className="sr-only" aria-live="polite">{`Showing ${current.project.name}, ${active + 1} of ${N}`}</p>
    </section>
  );
}

function PlayPause({ paused }: { paused: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
      {paused ? <path d="M2.5 1.2l8 4.8-8 4.8z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
    </svg>
  );
}

function RoundButton({
  label,
  onClick,
  children,
  tabIndex,
  strong,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  tabIndex?: number;
  strong?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      tabIndex={tabIndex}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-200 active:scale-95 ${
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

function ProjectPanel({
  item,
  focus,
  screen,
  onFeature,
  onScreen,
}: {
  item: StageProject;
  focus: number | null;
  screen: string | null;
  onFeature: (i: number) => void;
  onScreen: (src: string) => void;
}) {
  const p = item.project;
  const shots = p.screenshots ?? [];
  return (
    <aside aria-label={`${p.name} details`} className="panel-in min-w-0 lg:pt-1">
      <p className="text-[14px] text-ink-soft">
        {p.type} · {p.status}
      </p>
      <h3 className="display mt-2 text-[clamp(36px,3.4vw,52px)] text-ink">{p.name}</h3>
      <p className="mt-3 text-[17px] leading-[1.5] text-ink">{p.subtitle}.</p>

      {shots.length > 1 && (
        <>
          <h4 className="mt-8 text-[15px] font-semibold text-ink">
            Screens <span className="font-normal text-ink-soft">({shots.length})</span>
          </h4>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {shots.map((s) => {
              const on = (screen ?? item.shot) === s.src;
              return (
                <li key={s.src}>
                  <button
                    type="button"
                    onClick={() => onScreen(s.src)}
                    aria-pressed={on}
                    aria-label={s.title}
                    title={s.title}
                    className={`relative block aspect-[16/10] w-full overflow-hidden rounded-[10px] transition-opacity ${
                      on ? "opacity-100 outline outline-2 outline-offset-2 outline-copper" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={s.src} alt="" fill sizes="120px" className="object-cover object-left-top" />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <h4 className="mt-8 text-[15px] font-semibold text-ink">In this build</h4>
      <ul className="mt-3 space-y-1.5">
        {item.pins.map((pt, k) => {
          const on = focus === k;
          return (
            <li key={pt.title}>
              <button
                type="button"
                onClick={() => onFeature(k)}
                aria-pressed={on}
                className={`group flex w-full items-start gap-3 rounded-[14px] p-3 text-left transition-colors duration-300 ${
                  on ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                    on ? "bg-copper text-ground" : "bg-ground-high text-ink-soft group-hover:text-ink"
                  }`}
                  aria-hidden
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    {on ? (
                      <path d="M4.5 7h5M7 4.5v0" />
                    ) : (
                      <path d="M4.5 7h5M7 4.5v5" />
                    )}
                    <circle cx="7" cy="7" r="4.6" />
                    <path d="M10.4 10.4L13.5 13.5" />
                  </svg>
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium text-ink">{pt.title}</span>
                  <span className="mt-0.5 block text-[14px] leading-snug text-ink-soft">{pt.text}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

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

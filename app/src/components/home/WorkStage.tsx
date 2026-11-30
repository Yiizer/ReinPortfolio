"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { STAGE, STAGE_SELECT_EVENT, type StageProject } from "@/data/stage";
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
  const maxW = stage.w * (mobile ? 0.92 : 0.8);
  const maxH = stage.h * (mobile ? 0.86 : 0.78);
  const w = Math.min(maxW, maxH * ratio);
  return { w, h: w / ratio };
}

export default function WorkStage() {
  const [active, setActive] = useState(0);
  const [pin, setPin] = useState<number | null>(null);
  const [screen, setScreen] = useState<string | null>(null);
  const [stage, setStage] = useState<Size>({ w: 960, h: 600 });
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const mobile = stage.w < 640;
  const current = STAGE[active];
  const zoomed = pin !== null && screen === null;
  const playing = !paused && !held && inView && !zoomed && !reduced;

  const go = useCallback((i: number) => {
    setActive(((i % N) + N) % N);
    setPin(null);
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
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (sectionRef.current) io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // the hero board's chips put a project in front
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPin(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed]);

  const openPin = (i: number) => {
    setScreen(null);
    setPin(i);
  };

  /* camera: move the pinned point to the middle of the stage, keeping the shot over the frame */
  const box = fit(stage, current, mobile);
  const left = (stage.w - box.w) / 2;
  const top = (stage.h - box.h) / 2;
  let cam = { x: 0, y: 0, s: 1 };
  if (zoomed && pin !== null) {
    const p = current.pins[pin];
    const s = mobile ? 2 : 2.3;
    const clampAxis = (want: number, size: number, frame: number, offset: number) => {
      const scaled = size * s;
      if (scaled <= frame) return (frame - scaled) / 2 - offset;
      return Math.min(-offset, Math.max(frame - offset - scaled, want));
    };
    const x = clampAxis(stage.w / 2 - left - s * (p.x / 100) * box.w, box.w, stage.w, left);
    const y = clampAxis(stage.h / 2 - top - s * (p.y / 100) * box.h, box.h, stage.h, top);
    cam = { x, y, s };
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (zoomed) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || zoomed) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) go(active + (dx < 0 ? 1 : -1));
  };

  const ease = reduced ? "none" : undefined;

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-title"
      className="frame scroll-mt-16 pt-32 md:pt-48"
    >
      <div className="grid gap-6 md:grid-cols-[1fr_minmax(320px,400px)] md:items-end md:gap-16">
        <h2 id="work-title" className="display text-[clamp(44px,6.4vw,104px)] text-ink" data-rise>
          Four builds, up close.
        </h2>
        <p className="max-w-[26rem] text-[18px] leading-[1.5] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
          Real screens from four projects. The numbered pins mark the parts I would point to if you were standing next
          to me.
        </p>
      </div>

      <div
        className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[1fr_380px] lg:gap-10"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
      >
        <div data-rise style={{ ["--rise-i" as string]: 2 }}>
          {/* the stage */}
          <div
            ref={stageRef}
            className="stage relative aspect-[4/3] w-full touch-pan-y overflow-clip bg-ground-raised sm:aspect-[16/10]"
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
              return (
                <figure
                  key={p.project.slug}
                  aria-hidden={!isActive}
                  className="absolute m-0 transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                  style={{
                    width: b.w,
                    height: b.h,
                    left: (stage.w - b.w) / 2,
                    top: (stage.h - b.h) / 2,
                    transform: `translateX(${d * shift}px) scale(${scale})`,
                    opacity: hidden ? 0 : isActive ? 1 : 0.42,
                    filter: isActive ? "none" : "blur(5px) saturate(0.6)",
                    zIndex: isActive ? 3 : 2 - Math.abs(d),
                    transitionProperty: ease,
                    pointerEvents: isActive ? "auto" : "none",
                  }}
                >
                  <div
                    className="relative h-full w-full origin-top-left transition-transform duration-[900ms] ease-[cubic-bezier(.65,0,.25,1)]"
                    style={{
                      transform: isActive ? `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` : "none",
                      transitionProperty: ease,
                    }}
                    onClick={(e) => {
                      if (zoomed && e.target === e.currentTarget.querySelector("img")) setPin(null);
                    }}
                  >
                    <Image
                      src={src}
                      alt={isActive ? (screen ? current.project.screenshots?.find((s) => s.src === screen)?.title ?? p.shotAlt : p.shotAlt) : ""}
                      fill
                      sizes="(min-width: 1024px) 62vw, 94vw"
                      className="object-contain"
                      priority={i === 0}
                      draggable={false}
                    />
                    {isActive && !screen &&
                      p.pins.map((pt, k) => (
                        <button
                          key={pt.title}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (pin === k) setPin(null);
                            else openPin(k);
                          }}
                          aria-label={`${k + 1}: ${pt.title}`}
                          aria-pressed={pin === k}
                          className={`pin absolute flex h-7 w-7 items-center justify-center text-[13px] font-semibold tabular-nums transition-[background-color,transform] duration-300 ${
                            pin === k ? "bg-ground text-copper-hi outline outline-2 outline-copper-hi" : "bg-copper text-ground hover:bg-copper-hi"
                          }`}
                          style={{
                            left: `${pt.x}%`,
                            top: `${pt.y}%`,
                            transform: `translate(-50%, -50%) scale(${1 / cam.s})`,
                          }}
                        >
                          {k + 1}
                        </button>
                      ))}
                  </div>
                </figure>
              );
            })}

            {/* caption and close while zoomed */}
            {zoomed && pin !== null && (
              <>
                <div className="absolute bottom-3 left-3 right-3 z-10 max-w-[30rem] bg-ground p-4 sm:bottom-5 sm:left-5" aria-live="polite">
                  <p className="text-[16px] font-semibold text-ink">
                    <span className="mr-2 text-copper-hi tabular-nums">{pin + 1}</span>
                    {current.pins[pin].title}
                  </p>
                  <p className="mt-1 text-[15px] leading-snug text-ink-soft">{current.pins[pin].text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPin(null)}
                  className="absolute right-3 top-3 z-10 bg-ground px-3 py-2 text-[14px] text-ink transition-colors hover:bg-ground-high sm:right-5 sm:top-5"
                >
                  Close <span aria-hidden>×</span>
                </button>
              </>
            )}
          </div>

          {/* controls */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous project"
              className="flex h-11 w-11 shrink-0 items-center justify-center bg-ground-raised text-ink transition-colors hover:bg-ground-high"
            >
              <span aria-hidden>←</span>
            </button>
            <div className="flex flex-1 items-center gap-2" role="group" aria-label="Choose a project">
              {STAGE.map((p, i) => (
                <button
                  key={p.project.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={p.project.name}
                  aria-current={i === active}
                  className="group relative h-11 flex-1 text-left"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-ground-high" />
                  <span
                    key={`${active}-${playing}`}
                    className={`tick absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-copper ${
                      i < active ? "w-full" : i === active ? (playing ? "tick-run" : "w-full") : "w-0"
                    }`}
                    style={{ ["--tick-ms" as string]: `${AUTOPLAY_MS}ms` }}
                  />
                  <span
                    className={`absolute left-0 top-0 hidden text-[13px] transition-colors sm:block ${
                      i === active ? "text-ink" : "text-ink-faint group-hover:text-ink-soft"
                    }`}
                  >
                    {p.project.name}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              disabled={reduced}
              className="flex h-11 w-11 shrink-0 items-center justify-center bg-ground-raised text-[13px] text-ink transition-colors hover:bg-ground-high disabled:opacity-40"
            >
              {paused || reduced ? (
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                  <path d="M2 1l9 5-9 5z" />
                </svg>
              ) : (
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                  <path d="M2 1h3v10H2zM7 1h3v10H7z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next project"
              className="flex h-11 w-11 shrink-0 items-center justify-center bg-ground-raised text-ink transition-colors hover:bg-ground-high"
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        {/* "In this build" panel */}
        <ProjectPanel
          key={current.project.slug}
          item={current}
          pin={zoomed ? pin : null}
          screen={screen}
          onPin={openPin}
          onScreen={(src) => {
            setPin(null);
            setScreen(src === current.shot ? null : src);
          }}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {`Showing ${current.project.name}, ${active + 1} of ${N}`}
      </p>
    </section>
  );
}

function ProjectPanel({
  item,
  pin,
  screen,
  onPin,
  onScreen,
}: {
  item: StageProject;
  pin: number | null;
  screen: string | null;
  onPin: (i: number) => void;
  onScreen: (src: string) => void;
}) {
  const p = item.project;
  const shots = p.screenshots ?? [];
  return (
    <aside aria-label={`${p.name} details`} className="panel-in lg:pt-1">
      <p className="text-[14px] text-ink-soft">
        {p.type} · {p.status}
      </p>
      <h3 className="display mt-2 text-[clamp(36px,3.4vw,52px)] text-ink">{p.name}</h3>
      <p className="mt-3 text-[17px] leading-[1.5] text-ink">{p.subtitle}.</p>

      <h4 className="mt-8 text-[15px] font-semibold text-ink">In this build</h4>
      <ol className="mt-3 space-y-1">
        {item.pins.map((pt, k) => (
          <li key={pt.title}>
            <button
              type="button"
              onClick={() => onPin(k)}
              aria-pressed={pin === k}
              className={`flex w-full gap-3 p-3 text-left transition-colors ${
                pin === k ? "bg-ground-high" : "bg-ground-raised hover:bg-ground-high"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center text-[12px] font-semibold tabular-nums ${
                  pin === k ? "bg-ink text-ground" : "bg-copper text-ground"
                }`}
              >
                {k + 1}
              </span>
              <span>
                <span className="block text-[15px] font-medium text-ink">{pt.title}</span>
                <span className="mt-0.5 block text-[14px] leading-snug text-ink-soft">{pt.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {p.role && (
        <>
          <h4 className="mt-8 text-[15px] font-semibold text-ink">My part</h4>
          <p className="mt-2 text-[15px] leading-[1.55] text-ink">{p.role}</p>
        </>
      )}

      <h4 className="mt-8 text-[15px] font-semibold text-ink">Built with</h4>
      <p className="mt-2 text-[15px] leading-[1.55] text-ink-soft">{p.stack.join(", ")}</p>

      {shots.length > 1 && (
        <>
          <h4 className="mt-8 text-[15px] font-semibold text-ink">More screens</h4>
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
                    className={`relative block aspect-[16/9] w-full overflow-hidden transition-opacity ${
                      on ? "opacity-100 outline outline-2 outline-offset-2 outline-copper" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={s.src} alt="" fill sizes="120px" className="object-cover object-top" />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="mt-8">
        {p.external ? (
          <a
            href={p.href}
            target="_blank"
            rel="noreferrer"
            className="inline-block bg-copper px-5 py-3 text-[15px] font-medium text-ground transition-colors hover:bg-copper-hi active:translate-y-px"
          >
            Open the live site <span aria-hidden>↗</span>
          </a>
        ) : (
          <Link
            href="/works"
            className="inline-block bg-ground-high px-5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-line active:translate-y-px"
          >
            See it on the Work page <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </aside>
  );
}

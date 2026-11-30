"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import ArrowButton from "@/components/ui/ArrowButton";
import Lightbox from "./Lightbox";
import { useReducedMotion } from "@/components/home/useReducedMotion";

const ease = "ease-[cubic-bezier(.22,1,.36,1)]";

export default function WorksIndex({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ slug: string; index: number } | null>(null);
  const reduced = useReducedMotion();
  const floatRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  // deep link: /works#slug opens that project
  useEffect(() => {
    const openFromHash = () => {
      const slug = decodeURIComponent(location.hash.slice(1));
      if (!projects.some((p) => p.slug === slug)) return;
      setOpen(slug);
      requestAnimationFrame(() =>
        document.getElementById(slug)?.scrollIntoView({ behavior: "auto", block: "start" })
      );
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [projects]);

  const toggle = (slug: string) => {
    const next = open === slug ? null : slug;
    setOpen(next);
    setPreview(null);
    history.replaceState(null, "", next ? `#${next}` : location.pathname);
  };

  /* cursor-following preview of the hovered row's screen (mouse only) */
  const follow = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return;
      const p = pos.current;
      p.tx = e.clientX;
      p.ty = e.clientY;
      if (p.raf) return;
      const step = () => {
        p.x += (p.tx - p.x) * 0.18;
        p.y += (p.ty - p.y) * 0.18;
        if (floatRef.current) floatRef.current.style.transform = `translate(${p.x + 28}px, ${p.y - 110}px)`;
        p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.3 ? requestAnimationFrame(step) : 0;
      };
      p.raf = requestAnimationFrame(step);
    },
    [reduced]
  );

  useEffect(() => () => cancelAnimationFrame(pos.current.raf), []);

  const previewProject = projects.find((p) => p.slug === preview);
  const viewerProject = viewer ? projects.find((p) => p.slug === viewer.slug) : null;

  return (
    <>
      <ol className="space-y-2" onPointerMove={follow} onPointerLeave={() => setPreview(null)}>
        {projects.map((p, i) => {
          const isOpen = open === p.slug;
          const shots = p.screenshots ?? [];
          return (
            <li
              key={p.slug}
              id={p.slug}
              className={`scroll-mt-24 rounded-[24px] transition-colors duration-500 ${isOpen ? "bg-ground-raised" : ""}`}
              data-rise
              style={{ ["--rise-i" as string]: i }}
            >
              <h2>
                <button
                  type="button"
                  onClick={() => toggle(p.slug)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && !isOpen && p.thumbnail) {
                      pos.current.x = pos.current.tx = e.clientX;
                      pos.current.y = pos.current.ty = e.clientY;
                      if (floatRef.current)
                        floatRef.current.style.transform = `translate(${e.clientX + 28}px, ${e.clientY - 110}px)`;
                      setPreview(p.slug);
                    }
                  }}
                  onPointerLeave={() => setPreview(null)}
                  aria-expanded={isOpen}
                  aria-controls={`${p.slug}-panel`}
                  className={`group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[24px] px-4 py-5 text-left transition-colors duration-300 sm:gap-6 sm:px-6 sm:py-7 md:grid-cols-[1fr_auto_auto] ${
                    isOpen ? "" : "hover:bg-ground-raised"
                  }`}
                >
                  {/* phones get the thumbnail inline, since there is no hover */}
                  <span className="relative block h-14 w-20 shrink-0 overflow-hidden rounded-[10px] bg-ground-high md:hidden">
                    {p.thumbnail ? (
                      <Image src={p.thumbnail} alt="" fill sizes="80px" className="object-cover object-left-top" />
                    ) : (
                      <span className="display flex h-full items-center justify-center text-[22px] text-ink-faint">
                        {p.name.slice(0, 2)}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="display block text-[clamp(30px,5.4vw,84px)] text-ink transition-colors duration-300 group-hover:text-copper-hi">
                      {p.name}
                    </span>
                    <span className="mt-1.5 block text-[15px] text-ink-soft sm:text-[17px]">{p.subtitle}</span>
                  </span>
                  <span className="hidden text-right text-[15px] leading-snug md:block">
                    <span className="block text-ink">{p.type}</span>
                    <span className="block text-ink-soft">{p.status}</span>
                  </span>
                  <span
                    aria-hidden
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 ${ease} ${
                      isOpen ? "rotate-45 bg-copper text-ground" : "bg-ground-high text-ink group-hover:bg-ink group-hover:text-ground"
                    }`}
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                      <path d="M8 3v10M3 8h10" />
                    </svg>
                  </span>
                </button>
              </h2>

              <div
                id={`${p.slug}-panel`}
                role="region"
                aria-label={`${p.name} details`}
                className={`grid transition-[grid-template-rows] duration-700 ${ease} ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                style={{ transitionProperty: reduced ? "none" : undefined }}
              >
                <div className="overflow-hidden" inert={!isOpen}>
                  <div className="grid gap-10 px-4 pb-8 pt-2 sm:px-6 lg:grid-cols-[minmax(280px,1fr)_1.6fr] lg:gap-14 lg:pb-10">
                    <div>
                      <p className="text-[14px] text-ink-soft md:hidden">
                        {p.type} · {p.status}
                      </p>
                      <p className="mt-3 text-[17px] leading-[1.6] text-ink md:mt-0">{p.blurb}</p>
                      {p.role && (
                        <>
                          <h3 className="mt-8 text-[15px] font-semibold text-ink">My part</h3>
                          <p className="mt-2 text-[15px] leading-[1.6] text-ink">{p.role}</p>
                        </>
                      )}
                      <h3 className="mt-8 text-[15px] font-semibold text-ink">Built with</h3>
                      <p className="mt-2 text-[15px] leading-[1.6] text-ink-soft">{p.stack.join(", ")}</p>
                      {p.external && (
                        <div className="mt-8">
                          <ArrowButton href={p.href} external icon="up-right">
                            Open the live site
                          </ArrowButton>
                        </div>
                      )}
                    </div>

                    {shots.length > 0 ? (
                      <Gallery shots={shots} onOpen={(index) => setViewer({ slug: p.slug, index })} />
                    ) : (
                      <div className="flex min-h-[220px] flex-col justify-end rounded-[18px] bg-ground-high p-6 sm:p-8">
                        <p className="display text-[clamp(36px,4vw,60px)] text-ink">{p.status}</p>
                        <p className="mt-3 max-w-[26rem] text-[16px] leading-[1.55] text-ink-soft">
                          Screens for this one aren&apos;t public yet. Ask me about it and I&apos;ll walk you through it.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* the floating preview: decorative, mouse only */}
      <div
        ref={floatRef}
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden w-[300px] overflow-hidden rounded-[14px] bg-ground-high p-1.5 transition-[opacity,scale] duration-300 md:block ${
          previewProject ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        {previewProject?.thumbnail && (
          <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px]">
            <Image src={previewProject.thumbnail} alt="" fill sizes="300px" className="object-cover object-left-top" />
          </span>
        )}
      </div>

      {viewerProject && (
        <Lightbox
          project={viewerProject.name}
          shots={viewerProject.screenshots ?? []}
          index={viewer?.index ?? null}
          onIndex={(index) => setViewer((v) => (v ? { ...v, index } : v))}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  );
}

function Gallery({ shots, onOpen }: { shots: NonNullable<Project["screenshots"]>; onOpen: (i: number) => void }) {
  const strip = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h3 className="text-[15px] font-semibold text-ink">
          Screens <span className="font-normal text-ink-soft">({shots.length})</span>
        </h3>
        {shots.length > 2 && (
          <div className="hidden gap-2 sm:flex">
            <StripButton label="Scroll screens left" onClick={() => scroll(-1)} d="M10 3L5 8l5 5" />
            <StripButton label="Scroll screens right" onClick={() => scroll(1)} d="M6 3l5 5-5 5" />
          </div>
        )}
      </div>
      <ul
        ref={strip}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {shots.map((s, i) => (
          <li key={s.src} className="w-[82%] shrink-0 snap-start sm:w-[360px]">
            <button type="button" onClick={() => onOpen(i)} className="group block w-full text-left" aria-label={`Open screenshot: ${s.title}`}>
              <span className="relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-ground-high">
                <Image
                  src={s.src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 360px, 82vw"
                  className="object-cover object-left-top transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                />
              </span>
              <span className="mt-2.5 block text-[14px] leading-snug text-ink-soft group-hover:text-ink">{s.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StripButton({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-ground-high text-ink transition-[background-color,transform] duration-200 hover:bg-line active:scale-95"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </button>
  );
}

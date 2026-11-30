"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Project } from "@/data/projects";
import ArrowButton from "@/components/ui/ArrowButton";
import Lightbox from "./Lightbox";
import { useReducedMotion } from "@/components/home/useReducedMotion";

/*
  Desktop: a big index; rows expand in place and a preview follows the cursor.
  Phones: each project is a card; tapping it opens a full-screen sheet with
  the screens first, a sticky header (close, previous, next) and the details,
  so the list never jumps and closing is always one tap away.
*/

const ease = "ease-[cubic-bezier(.22,1,.36,1)]";
const PHONE = "(max-width: 767px)";

function usePhone() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(PHONE);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(PHONE).matches,
    () => false
  );
}

export default function WorksIndex({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ slug: string; index: number } | null>(null);
  const reduced = useReducedMotion();
  const phone = usePhone();
  const floatRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  // deep link: /works#slug opens that project (inline on desktop, as a sheet on phones)
  useEffect(() => {
    const openFromHash = () => {
      const slug = decodeURIComponent(location.hash.slice(1));
      if (!projects.some((p) => p.slug === slug)) return;
      if (window.matchMedia(PHONE).matches) {
        setSheet(slug);
        return;
      }
      setOpen(slug);
      requestAnimationFrame(() => document.getElementById(slug)?.scrollIntoView({ behavior: "auto", block: "start" }));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [projects]);

  const setHash = (slug: string | null) => history.replaceState(null, "", slug ? `#${slug}` : location.pathname);

  const choose = (slug: string) => {
    setPreview(null);
    if (phone) {
      setSheet(slug);
      setHash(slug);
      return;
    }
    const next = open === slug ? null : slug;
    setOpen(next);
    setHash(next);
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
  const sheetIndex = projects.findIndex((p) => p.slug === sheet);

  return (
    <>
      <ol className="space-y-3 md:space-y-2" onPointerMove={follow} onPointerLeave={() => setPreview(null)}>
        {projects.map((p, i) => {
          const isOpen = open === p.slug;
          return (
            <li
              key={p.slug}
              id={p.slug}
              className={`scroll-mt-24 rounded-[24px] transition-colors duration-500 ${isOpen ? "md:bg-ground-raised" : ""}`}
              data-rise
              style={{ ["--rise-i" as string]: i }}
            >
              <h2>
                <button
                  type="button"
                  onClick={() => choose(p.slug)}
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
                  aria-expanded={phone ? undefined : isOpen}
                  aria-haspopup={phone ? "dialog" : undefined}
                  aria-controls={phone ? undefined : `${p.slug}-panel`}
                  className={`group flex w-full flex-col gap-3 rounded-[24px] bg-ground-raised p-2.5 text-left transition-colors duration-300 active:bg-ground-high md:grid md:grid-cols-[1fr_auto_auto] md:items-center md:gap-6 md:bg-transparent md:px-6 md:py-7 ${
                    isOpen ? "" : "md:hover:bg-ground-raised"
                  }`}
                >
                  {/* phones: the project's screen leads the card */}
                  <span className="relative block aspect-[16/9] w-full overflow-hidden rounded-[16px] bg-ground-high md:hidden">
                    {p.thumbnail ? (
                      <Image src={p.thumbnail} alt="" fill sizes="92vw" className="object-cover object-left-top" />
                    ) : (
                      <span className="flex h-full flex-col justify-end p-4">
                        <span className="text-[14px] text-ink-soft">{p.status}</span>
                        <span className="text-[14px] text-ink-faint">Screens on request</span>
                      </span>
                    )}
                  </span>

                  <span className="flex items-start justify-between gap-4 px-2 pb-1.5 md:contents">
                    <span className="min-w-0">
                      <span className="display block text-[clamp(30px,8vw,40px)] text-ink transition-colors duration-300 group-hover:text-copper-hi md:text-[clamp(30px,5.4vw,84px)]">
                        {p.name}
                      </span>
                      <span className="mt-1.5 block text-[15px] text-ink-soft md:text-[17px]">{p.subtitle}</span>
                      <span className="mt-1 block text-[14px] text-ink-faint md:hidden">
                        {p.type} · {p.status}
                      </span>
                    </span>
                    <span className="hidden text-right text-[15px] leading-snug md:block">
                      <span className="block text-ink">{p.type}</span>
                      <span className="block text-ink-soft">{p.status}</span>
                    </span>
                    <span
                      aria-hidden
                      className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 md:mt-0 ${ease} ${
                        isOpen ? "md:rotate-45 md:bg-copper md:text-ground" : "bg-ground-high text-ink md:group-hover:bg-ink md:group-hover:text-ground"
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path className="md:hidden" d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                        <path className="hidden md:block" d="M8 3v10M3 8h10" />
                      </svg>
                    </span>
                  </span>
                </button>
              </h2>

              {/* desktop: the case opens in place */}
              <div
                id={`${p.slug}-panel`}
                role="region"
                aria-label={`${p.name} details`}
                className={`hidden transition-[grid-template-rows] duration-700 md:grid ${ease} ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                style={{ transitionProperty: reduced ? "none" : undefined }}
              >
                <div className="overflow-hidden" inert={!isOpen || phone}>
                  <div className="grid gap-10 px-6 pb-10 pt-2 lg:grid-cols-[minmax(280px,1fr)_1.6fr] lg:gap-14">
                    <Details p={p} />
                    <Screens p={p} onOpen={(index) => setViewer({ slug: p.slug, index })} />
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

      <ProjectSheet
        project={sheetIndex >= 0 ? projects[sheetIndex] : null}
        onClose={() => {
          setSheet(null);
          setHash(null);
        }}
        onStep={(dir) => {
          const next = projects[(sheetIndex + dir + projects.length) % projects.length];
          setSheet(next.slug);
          setHash(next.slug);
        }}
        onOpenShot={(slug, index) => setViewer({ slug, index })}
      />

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

function Details({ p }: { p: Project }) {
  return (
    <div>
      <p className="text-[17px] leading-[1.6] text-ink">{p.blurb}</p>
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
  );
}

function Screens({ p, onOpen }: { p: Project; onOpen: (i: number) => void }) {
  const shots = p.screenshots ?? [];
  const strip = useRef<HTMLUListElement>(null);
  if (!shots.length) {
    return (
      <div className="flex min-h-[200px] flex-col justify-end rounded-[18px] bg-ground-high p-6 sm:p-8">
        <p className="display text-[clamp(32px,4vw,60px)] text-ink">{p.status}</p>
        <p className="mt-3 max-w-[26rem] text-[16px] leading-[1.55] text-ink-soft">
          Screens for this one aren&apos;t public yet. Ask me about it and I&apos;ll walk you through it.
        </p>
      </div>
    );
  }
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: "smooth" });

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
        className="-mx-[var(--margin)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--margin)] pb-2 [scrollbar-width:none] md:-mx-6 md:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {shots.map((s, i) => (
          <li key={s.src} className="w-[84%] shrink-0 snap-center sm:w-[360px] sm:snap-start">
            <button type="button" onClick={() => onOpen(i)} className="group block w-full text-left" aria-label={`Open screenshot: ${s.title}`}>
              <span className="relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-ground-high">
                <Image
                  src={s.src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 360px, 84vw"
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

/** Phones: a project opens as a full-screen sheet on a native <dialog> (focus trap and Esc included). */
function ProjectSheet({
  project,
  onClose,
  onStep,
  onOpenShot,
}: {
  project: Project | null;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  onOpenShot: (slug: string, i: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const open = project !== null;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    // the page behind stays put while the sheet is open
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // a new project starts at the top of the sheet
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [project?.slug]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={project ? `${project.name} details` : "Project details"}
      className="sheet m-0 h-[100dvh] max-h-none w-screen max-w-none bg-ground p-0 text-ink"
    >
      {project && (
        <div className="flex h-full flex-col">
          <div className="frame flex h-16 shrink-0 items-center gap-2 bg-ground">
            <p className="min-w-0 flex-1 truncate text-[16px] font-semibold">{project.name}</p>
            <SheetButton label="Previous project" onClick={() => onStep(-1)} d="M10 3L5 8l5 5" />
            <SheetButton label="Next project" onClick={() => onStep(1)} d="M6 3l5 5-5 5" />
            <SheetButton label="Close" onClick={onClose} d="M4 4l8 8M12 4l-8 8" strong />
          </div>
          <div ref={body} className="frame min-h-0 flex-1 overflow-y-auto overscroll-contain pb-12">
            <div key={project.slug} className="caption-in">
              <p className="pt-4 text-[14px] text-ink-soft">
                {project.type} · {project.status}
              </p>
              <h2 className="display mt-2 text-[clamp(40px,11vw,56px)] text-ink">{project.name}</h2>
              <p className="mt-2 text-[17px] leading-[1.5] text-ink-soft">{project.subtitle}</p>
              <div className="mt-8">
                <Screens p={project} onOpen={(i) => onOpenShot(project.slug, i)} />
              </div>
              <div className="mt-10">
                <Details p={project} />
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function SheetButton({ label, onClick, d, strong }: { label: string; onClick: () => void; d: string; strong?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-200 active:scale-95 ${
        strong ? "bg-ink text-ground" : "bg-ground-high text-ink"
      }`}
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </button>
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

"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Screenshot } from "@/data/projects";

interface Props {
  project: string;
  shots: Screenshot[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}

/** Full-screen screenshot viewer on a native <dialog>: focus trap and Esc come for free. */
export default function Lightbox({ project, shots, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const open = index !== null;
  const n = shots.length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open || index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, n, onIndex]);

  const shot = index !== null ? shots[index] : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={`${project} screenshots`}
      className="lightbox m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 text-ink"
    >
      {shot && index !== null && (
        <div className="flex h-full flex-col">
          <div className="frame flex h-16 shrink-0 items-center justify-between gap-4">
            <p className="truncate text-[15px] text-ink-soft">
              <span className="font-medium text-ink">{project}</span>
              <span className="tabular-nums">
                {" "}
                · {index + 1} of {n}
              </span>
            </p>
            <Round label="Close" onClick={onClose}>
              <path d="M4 4l8 8M12 4l-8 8" />
            </Round>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y"
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              const s = swipe.current;
              swipe.current = null;
              if (s === null) return;
              const dx = e.clientX - s;
              if (Math.abs(dx) > 48) onIndex((index + (dx < 0 ? 1 : -1) + n) % n);
            }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            <Image
              key={shot.src}
              src={shot.src}
              alt={shot.title}
              fill
              sizes="100vw"
              className="lightbox-img object-contain px-[var(--margin)]"
              draggable={false}
            />
          </div>

          <div className="frame flex shrink-0 items-center gap-4 py-5">
            <p className="min-w-0 flex-1 text-[16px] leading-snug text-ink">{shot.title}</p>
            {n > 1 && (
              <>
                <Round label="Previous screenshot" onClick={() => onIndex((index - 1 + n) % n)}>
                  <path d="M10 3L5 8l5 5" />
                </Round>
                <Round label="Next screenshot" onClick={() => onIndex((index + 1) % n)}>
                  <path d="M6 3l5 5-5 5" />
                </Round>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function Round({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ground-high text-ink transition-[background-color,transform] duration-200 hover:bg-line active:scale-95"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

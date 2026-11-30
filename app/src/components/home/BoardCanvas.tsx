"use client";

import { useEffect, useRef, useState } from "react";
import type { BoardHandle } from "./board/scene";

export interface BoardChip {
  label: string;
  name: string;
}

interface Props {
  chips: BoardChip[];
  onSelect: (index: number) => void;
}

type Status = "loading" | "live" | "fallback";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return coarse || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

export default function BoardCanvas({ chips, onSelect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleRef = useRef<BoardHandle | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let disposed = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    (async () => {
      if (!hasWebGL()) {
        setStatus("fallback");
        return;
      }
      const family =
        getComputedStyle(document.documentElement).getPropertyValue("--font-plex-mono").trim() ||
        "ui-monospace, monospace"; // taste-skill-ignore: chip silkscreen labels
      try {
        await document.fonts.load(`500 40px ${family}`);
      } catch {
        /* the chip labels fall back to the system mono face */
      }
      const { createBoardScene } = await import("./board/scene");
      if (disposed) return;

      let handle: BoardHandle;
      try {
        handle = createBoardScene(canvas, {
          chips: chips.map((c, i) => ({ label: c.label, ref: `U${i + 1}` })),
          reducedMotion,
          lowPower: isLowPower(),
          chipTargets: targetRefs.current,
          fontFamily: family,
        });
      } catch {
        setStatus("fallback");
        return;
      }
      handleRef.current = handle;
      setStatus("live");

      const ro = new ResizeObserver(() => handle.resize());
      ro.observe(wrap);
      cleanups.push(() => ro.disconnect());

      const io = new IntersectionObserver(([e]) => handle.setActive(e.isIntersecting && !document.hidden));
      io.observe(wrap);
      cleanups.push(() => io.disconnect());

      const onVis = () => handle.setActive(!document.hidden);
      document.addEventListener("visibilitychange", onVis);
      cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

      if (!reducedMotion) {
        // mouse: tilt toward the pointer anywhere over the hero
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = wrap.getBoundingClientRect();
          handle.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
        };
        const onLeave = () => handle.setPointer(0, 0);
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          window.removeEventListener("pointermove", onMove);
          document.documentElement.removeEventListener("pointerleave", onLeave);
        });

        // touch: a sideways drag turns the board; vertical swipes still scroll the page
        let startX = 0;
        let dragging = false;
        const onDown = (e: PointerEvent) => {
          if (e.pointerType === "mouse") return;
          dragging = true;
          startX = e.clientX;
        };
        const onTouchMove = (e: PointerEvent) => {
          if (!dragging) return;
          handle.setDrag(((e.clientX - startX) / wrap.clientWidth) * 2.4, 0);
        };
        const onUp = () => {
          dragging = false;
          handle.setDrag(0, 0);
        };
        wrap.addEventListener("pointerdown", onDown);
        window.addEventListener("pointermove", onTouchMove, { passive: true });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
        cleanups.push(() => {
          wrap.removeEventListener("pointerdown", onDown);
          window.removeEventListener("pointermove", onTouchMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        });
      }
    })();

    return () => {
      disposed = true;
      cleanups.forEach((f) => f());
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // chips are static data for the life of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the chip buttons mount after the scene starts; place them once they exist
  useEffect(() => {
    if (status === "live") handleRef.current?.resize();
  }, [status]);

  const hoverChip = (i: number | null) => {
    setHover(i);
    handleRef.current?.setHover(i);
  };

  return (
    <div ref={wrapRef} className="absolute inset-0 touch-pan-y select-none" aria-hidden={status === "fallback"}>
      {/* still render: shown while the scene loads and when WebGL is unavailable */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/board-still.jpg"
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          status === "live" ? "opacity-0" : "opacity-100"
        }`}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          status === "live" ? "opacity-100" : "opacity-0"
        }`}
      />

      {status === "live" &&
        chips.map((chip, i) => (
          <button
            key={chip.label}
            ref={(el) => {
              targetRefs.current[i] = el;
            }}
            type="button"
            onClick={() => onSelect(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && hoverChip(i)}
            onPointerLeave={() => hoverChip(null)}
            onFocus={() => hoverChip(i)}
            onBlur={() => hoverChip(null)}
            aria-label={`${chip.name}: show it on the stage`}
            className="group absolute left-0 top-0 cursor-pointer outline-none"
          >
            <span
              className={`pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap bg-ground-high px-3 py-1.5 text-[14px] text-ink transition-[opacity,transform] duration-200 ${
                hover === i ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
              } group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-copper-hi`}
            >
              {chip.name} <span className="text-copper-hi">↓</span>
            </span>
          </button>
        ))}
    </div>
  );
}

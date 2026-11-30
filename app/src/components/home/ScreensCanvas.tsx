"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SceneColors, ScreensHandle } from "./screens/scene";
import { useTheme } from "@/components/theme";

export interface HeroScreen {
  name: string;
  type: string;
  src: string;
  width: number;
  height: number;
}

interface Props {
  screens: HeroScreen[];
  /** Called when a screen is picked. Leave it out for a purely decorative scene (no labels, no buttons). */
  onSelect?: (index: number) => void;
  /** Accessible description of a decorative scene. */
  label?: string;
}

type Status = "loading" | "live" | "fallback";

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4
  );
}

function sceneColors(): SceneColors {
  const css = getComputedStyle(document.documentElement);
  const light = document.documentElement.classList.contains("light");
  return {
    ground: css.getPropertyValue("--ground").trim() || "#111214",
    warm: light ? "#ded6cc" : "#4a2e1c",
    light,
  };
}

/** Optimised copy of a screenshot, sized for a texture. */
function textureUrl(src: string) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;
}

export default function ScreensCanvas({ screens, onSelect, label }: Props) {
  const decorative = !onSelect;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleRef = useRef<ScreensHandle | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [hover, setHover] = useState<number | null>(null);
  const hoverRef = useRef<number | null>(null);
  const onSelectRef = useRef(onSelect);
  const theme = useTheme();

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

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
      let handle: ScreensHandle;
      try {
        const { createScreensScene } = await import("./screens/scene");
        if (disposed) return;
        handle = await createScreensScene(canvas, {
          screens: screens.map((s) => ({ src: textureUrl(s.src), aspect: s.width / s.height })),
          colors: sceneColors(),
          reducedMotion,
          lowPower: isLowPower(),
          targets: targetRefs.current,
        });
      } catch {
        if (!disposed) setStatus("fallback");
        return;
      }
      if (disposed) {
        handle.dispose();
        return;
      }
      handleRef.current = handle;
      setStatus("live");

      const ro = new ResizeObserver(() => handle.resize());
      ro.observe(wrap);
      const io = new IntersectionObserver(([e]) => handle.setActive(e.isIntersecting && !document.hidden));
      io.observe(wrap);
      const onVis = () => handle.setActive(!document.hidden);
      document.addEventListener("visibilitychange", onVis);
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
      });

      // pointer picking: a ray against the real screens, so overlapping cards pick the one you see
      const local = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
      };
      const onHoverMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const p = local(e);
        const i = p ? handle.pick(p.x, p.y) : null;
        if (i !== hoverRef.current) {
          hoverRef.current = i;
          setHover(i);
          handle.setHover(i);
        }
        wrap.style.cursor = i === null || !onSelectRef.current ? "" : "pointer";
      };
      let downAt: { x: number; y: number } | null = null;
      const onPickDown = (e: PointerEvent) => {
        downAt = { x: e.clientX, y: e.clientY };
      };
      const onPickUp = (e: PointerEvent) => {
        const d = downAt;
        downAt = null;
        if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
        const p = local(e);
        const i = p ? handle.pick(p.x, p.y) : null;
        if (i !== null) onSelectRef.current?.(i);
      };
      window.addEventListener("pointermove", onHoverMove, { passive: true });
      wrap.addEventListener("pointerdown", onPickDown);
      wrap.addEventListener("pointerup", onPickUp);
      cleanups.push(() => {
        window.removeEventListener("pointermove", onHoverMove);
        wrap.removeEventListener("pointerdown", onPickDown);
        wrap.removeEventListener("pointerup", onPickUp);
      });

      if (reducedMotion) return;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = wrap.getBoundingClientRect();
        handle.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      };
      let startX = 0;
      let dragging = false;
      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        dragging = true;
        startX = e.clientX;
      };
      const onTouchMove = (e: PointerEvent) => {
        if (dragging) handle.setDrag(((e.clientX - startX) / wrap.clientWidth) * 1.6);
      };
      const onUp = () => {
        dragging = false;
        handle.setDrag(0);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      wrap.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onTouchMove, { passive: true });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        wrap.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onTouchMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      });
    })();

    return () => {
      disposed = true;
      cleanups.forEach((f) => f());
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // screens are static data for the life of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // recolour the studio when the theme changes
  useEffect(() => {
    handleRef.current?.setColors(sceneColors());
  }, [theme, status]);

  // the screen buttons mount after the scene starts; place them once they exist
  useEffect(() => {
    if (status === "live") handleRef.current?.resize();
  }, [status]);

  const hoverScreen = (i: number | null) => {
    hoverRef.current = i;
    setHover(i);
    handleRef.current?.setHover(i);
  };

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 touch-pan-y select-none"
      {...(decorative ? { role: "img", "aria-label": label } : {})}
    >
      {/* Flat fan of the same screens: shown while the scene loads and when WebGL is unavailable. */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 [perspective:1600px] ${
          status === "live" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        aria-hidden={status === "live"}
      >
        {decorative ? (
          <span
            className="relative block h-[78%] overflow-hidden rounded-[14px] bg-[#16181b] p-[6px]"
            style={{ aspectRatio: `${screens[0].width} / ${screens[0].height}` }}
          >
            <span className="relative block h-full w-full overflow-hidden rounded-[9px]">
              <Image src={screens[0].src} alt="" fill sizes="40vw" className="object-cover" priority />
            </span>
          </span>
        ) : (
        <ul className="flex w-[92%] max-w-[1080px] items-start justify-center md:w-[72%]">
          {screens.map((s, i) => {
            const k = i - (screens.length - 1) / 2;
            return (
              <li
                key={s.src}
                className="-mx-[3%] w-[34%] md:mx-[0.6%] md:w-[24%]"
                style={{ transform: `rotateY(${-k * 10}deg) translateZ(${-Math.abs(k) * 40}px)` }}
              >
                <button
                  type="button"
                  onClick={() => onSelect?.(i)}
                  tabIndex={status === "live" ? -1 : 0}
                  className="block w-full overflow-hidden rounded-[10px] bg-[#16181b] p-[5px] text-left"
                  aria-label={`${s.name}: show it in the projects`}
                >
                  <span className="relative block overflow-hidden rounded-[6px]" style={{ aspectRatio: `${s.width} / ${s.height}` }}>
                    <Image src={s.src} alt="" fill sizes="(min-width: 768px) 18vw, 34vw" className="object-cover" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        )}
      </div>

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${
          status === "live" ? "opacity-100" : "opacity-0"
        }`}
      />

      {status === "live" &&
        !decorative &&
        screens.map((s, i) => (
          <button
            key={s.src}
            ref={(el) => {
              targetRefs.current[i] = el;
            }}
            type="button"
            onClick={() => onSelect?.(i)}
            onFocus={() => hoverScreen(i)}
            onBlur={() => hoverScreen(null)}
            aria-label={`${s.name}, ${s.type}: show it in the projects`}
            className="group pointer-events-none absolute left-0 top-0 rounded-[8px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper-hi"
          >
            <span
              className={`pointer-events-none absolute left-1/2 top-full mt-3 hidden -translate-x-1/2 whitespace-nowrap text-center transition-[opacity,transform] duration-300 md:block ${
                hover === i ? "translate-y-0 opacity-100" : hover === null ? "opacity-70" : "opacity-30"
              }`}
            >
              <span className="block text-[15px] font-medium text-ink">{s.name}</span>
              <span className="block text-[13px] text-ink-soft">{s.type}</span>
            </span>
          </button>
        ))}
    </div>
  );
}

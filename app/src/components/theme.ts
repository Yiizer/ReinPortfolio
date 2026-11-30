import { useSyncExternalStore } from "react";
import { STORAGE_KEY } from "./themeScript";

export type Theme = "dark" | "light";

function read(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

/** The theme currently on <html>; "dark" during server render. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

function apply(next: Theme) {
  const html = document.documentElement;
  html.classList.remove("light", "dark");
  html.classList.add(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}

/** Switch theme; the new one opens as a circle from (x, y) where supported. */
export function setTheme(next: Theme, origin?: { x: number; y: number }) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce || !origin) {
    apply(next);
    return;
  }
  const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
  const t = doc.startViewTransition(() => apply(next));
  t.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 560, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" }
      );
    })
    .catch(() => {});
}

"use client";

import { useEffect } from "react";

/**
 * Reveals [data-rise] elements as they scroll into view. Starts after
 * hydration so React never sees the attributes it adds; the inline script in
 * the layout reveals everything if this never runs.
 */
export default function RiseObserver() {
  useEffect(() => {
    const w = window as Window & { __riseReady?: boolean };
    w.__riseReady = true;
    const show = (el: Element) => el.setAttribute("data-in", "");

    if (!document.documentElement.classList.contains("can-animate")) return;
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-rise]").forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    const scan = () => document.querySelectorAll("[data-rise]:not([data-in])").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}

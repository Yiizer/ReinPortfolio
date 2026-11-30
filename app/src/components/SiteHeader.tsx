"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT_EMAIL } from "@/data/site";

const NAV = [
  { href: "/works", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      // Hide while scrolling down past the first screen, show again on any scroll up.
      setHidden(y > 240 && y > lastY + 2);
      if (y < lastY - 2 || y <= 240) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-300 ease-out ${
        solid ? "bg-ground" : "bg-transparent"
      } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="frame flex h-14 items-center justify-between gap-6 sm:h-16">
        <Link
          href="/"
          className="text-[17px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-copper-hi"
        >
          Rein Gavino
        </Link>

        <nav aria-label="Main" className="flex items-center gap-5 sm:gap-8">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[15px] transition-colors ${
                  active ? "text-copper-hi" : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="hidden bg-copper px-4 py-2 text-[15px] font-medium text-ground transition-colors hover:bg-copper-hi active:translate-y-px sm:inline-block"
        >
          Email me
        </a>
      </div>
    </header>
  );
}

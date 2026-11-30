"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/works", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);

  // the bar always stays in place; it only gains a solid ground once the page has scrolled
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ease-out ${
        solid ? "bg-ground" : "bg-transparent"
      }`}
    >
      <div className="frame flex h-14 items-center gap-4 sm:h-16 sm:gap-8">
        <Link
          href="/"
          className="text-[17px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-copper-hi"
        >
          Rein Gavino
        </Link>

        <nav aria-label="Main" className="ml-auto flex items-center gap-4 sm:gap-8">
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

        <ThemeToggle />
      </div>
    </header>
  );
}

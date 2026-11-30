"use client";

import { setTheme, useTheme } from "./theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ground-high text-ink transition-[background-color,transform] duration-300 hover:bg-line active:scale-95"
    >
      {/* one glyph that morphs: a sun whose rays fold away into a crescent */}
      <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px] overflow-visible">
        <mask id="moon-cut">
          <rect x="-4" y="-4" width="32" height="32" fill="white" />
          <circle
            cx={theme === "dark" ? 17 : 30}
            cy={theme === "dark" ? 7 : -6}
            r="6.5"
            fill="black"
            className="transition-[cx,cy,r] duration-500 ease-[cubic-bezier(.65,0,.25,1)]"
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={theme === "dark" ? 8 : 4.6}
          fill="currentColor"
          mask="url(#moon-cut)"
          className="transition-[cx,cy,r] duration-500 ease-[cubic-bezier(.65,0,.25,1)]"
        />
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`origin-center transition-[opacity,transform] duration-500 ${
            theme === "dark" ? "scale-50 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
          }`}
        >
          <path d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5" />
        </g>
      </svg>
    </button>
  );
}

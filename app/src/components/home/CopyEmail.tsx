"use client";

import { useState } from "react";
import { CONTACT_EMAIL } from "@/data/site";

/** A quiet text action beside the main button: copies the address, confirms in place. */
export default function CopyEmail({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`group inline-flex h-12 items-center gap-2 px-2 text-[15px] font-medium ${className}`}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {copied ? (
          <path d="M3 8.5l3 3 7-7" />
        ) : (
          <>
            <rect x="5" y="5" width="8" height="8" rx="1.5" />
            <path d="M11 3H4.5A1.5 1.5 0 003 4.5V11" />
          </>
        )}
      </svg>
      <span
        aria-live="polite"
        className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]" /* taste-skill-ignore: hover underline */
      >
        {copied ? "Copied" : "Copy email"}
      </span>
    </button>
  );
}

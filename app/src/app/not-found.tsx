import type { Metadata } from "next";
import ArrowButton from "@/components/ui/ArrowButton";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "The requested route does not exist.",
};

export default function NotFound() {
  return (
    <main id="main" className="frame flex min-h-[100svh] flex-col justify-end pb-16 pt-32">
      <p aria-hidden className="display text-[clamp(140px,30vw,420px)] leading-[0.8] text-ground-high">
        404
      </p>
      <h1 className="display mt-6 text-[clamp(40px,5vw,72px)] text-ink">This page doesn&apos;t exist.</h1>
      <p className="mt-4 max-w-[30rem] text-[18px] leading-[1.55] text-ink">
        It may have moved, or the link was mistyped.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ArrowButton href="/">Back to home</ArrowButton>
        <ArrowButton href="/works" tone="soft">
          See the work
        </ArrowButton>
      </div>
    </main>
  );
}

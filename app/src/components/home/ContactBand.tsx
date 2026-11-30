import Link from "next/link";
import CopyEmail from "./CopyEmail";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/data/site";

export default function ContactBand() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mt-32 scroll-mt-16 bg-copper text-ground md:mt-48"
    >
      <div className="frame grid gap-10 py-20 md:grid-cols-[1.4fr_1fr] md:items-end md:gap-16 md:py-28">
        <div>
          <h2 id="contact-title" className="display text-[clamp(44px,6.6vw,112px)]" data-rise>
            Got a system that needs building?
          </h2>
          <p className="mt-6 max-w-[30rem] text-[18px] leading-[1.5]" data-rise style={{ ["--rise-i" as string]: 1 }}>
            I&apos;m open to junior software roles and contract work. Email is the fastest way to reach me.
          </p>
        </div>

        <div data-rise style={{ ["--rise-i" as string]: 2 }}>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="block break-all text-[clamp(20px,2vw,28px)] font-semibold underline decoration-2 underline-offset-[6px] transition-colors hover:text-ground-high"
          >
            {CONTACT_EMAIL}
          </a>
          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="bg-ground px-5 py-3 text-[15px] font-medium text-copper-hi transition-colors hover:bg-ground-high active:translate-y-px"
            >
              Email me
            </a>
            <CopyEmail className="!bg-copper-hi !px-5 !py-3 !text-ground hover:!bg-[#efb88d]" />
            <Link
              href="/contact"
              className="bg-copper-hi px-5 py-3 text-[15px] font-medium text-ground transition-colors hover:bg-[#efb88d] active:translate-y-px"
            >
              Send a message
            </Link>
          </div>
          <ul className="mt-8 flex gap-6 text-[15px] font-medium">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  {s.name} <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

import CopyEmail from "./CopyEmail";
import ArrowButton from "@/components/ui/ArrowButton";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/data/site";

export default function ContactBand() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="frame mt-32 scroll-mt-16 md:mt-48"
    >
      <div className="grid gap-10 rounded-[28px] bg-band px-6 py-14 text-band-ink sm:px-10 md:grid-cols-[1.4fr_1fr] md:items-end md:gap-16 md:px-14 md:py-20">
        <div>
          <h2 id="contact-title" className="display text-[clamp(44px,6.2vw,104px)]" data-rise>
            Got a system that needs building?
          </h2>
          <p className="mt-6 max-w-[30rem] text-[18px] leading-[1.5]" data-rise style={{ ["--rise-i" as string]: 1 }}>
            Just getting started or improving what you have, I&apos;ll help you find, set up and build the right tools. Email is the fastest way to reach me.
          </p>
        </div>

        <div data-rise style={{ ["--rise-i" as string]: 2 }}>
          <p className="break-all text-[clamp(20px,1.9vw,26px)] font-semibold">{CONTACT_EMAIL}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <ArrowButton href={`mailto:${CONTACT_EMAIL}`} tone="band" icon="up-right">
              Start a conversation
            </ArrowButton>
            <CopyEmail />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
            <li>
              <a href="/contact" className="underline-offset-4 hover:underline">
                Send a message
              </a>
            </li>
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

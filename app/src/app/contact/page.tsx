import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import CopyEmail from "@/components/home/CopyEmail";
import ArrowButton from "@/components/ui/ArrowButton";
import Footer from "@/components/Footer";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Rein Gavino about a website, a POS, business software or an operational system for your business.",
};

export default function ContactPage() {
  return (
    <>
      <main id="main" className="pt-32 md:pt-44">
        <div className="frame grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h1 className="display text-[clamp(64px,11vw,184px)] text-ink" data-rise>
              Contact
            </h1>
            <p className="mt-8 max-w-[30rem] text-[clamp(20px,1.8vw,24px)] leading-[1.4] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
              Starting a business, or fixing the setup you have? Tell me what you need here, or email me directly.
            </p>

            <div className="mt-12" data-rise style={{ ["--rise-i" as string]: 2 }}>
              <h2 className="text-[15px] text-ink-soft">Email</h2>
              <p className="mt-1 break-all text-[clamp(20px,1.9vw,26px)] font-semibold text-ink">{CONTACT_EMAIL}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <ArrowButton href={`mailto:${CONTACT_EMAIL}`} icon="up-right">
                  Open in your email app
                </ArrowButton>
                <CopyEmail className="text-ink-soft hover:text-ink" />
              </div>
            </div>

            <div className="mt-12" data-rise style={{ ["--rise-i" as string]: 3 }}>
              <h2 className="text-[15px] text-ink-soft">Elsewhere</h2>
              <ul className="mt-2">
                {SOCIAL_LINKS.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-4 rounded-[14px] py-3 text-[clamp(22px,2vw,28px)] font-semibold text-ink transition-colors hover:text-copper-hi"
                    >
                      {s.name}
                      <span
                        aria-hidden
                        className="text-[20px] text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-copper-hi"
                      >
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-[24px] bg-ground-raised p-5 sm:p-8 lg:mt-4 lg:self-start lg:p-10" data-rise style={{ ["--rise-i" as string]: 2 }}>
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

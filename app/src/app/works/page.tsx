import type { Metadata } from "next";
import WorksIndex from "@/components/works/WorksIndex";
import ContactBand from "@/components/home/ContactBand";
import Footer from "@/components/Footer";
import { ALL_PROJECTS } from "@/data/projects";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Production web applications, internal tools, and engineering projects built by Rein Gavino.",
};

export default function WorksPage() {
  return (
    <>
      <main id="main" className="pt-32 md:pt-44">
        <header className="frame grid gap-6 md:grid-cols-[1fr_minmax(300px,420px)] md:items-end md:gap-16">
          <h1 className="display text-[clamp(64px,11vw,184px)] text-ink" data-rise>
            Work
          </h1>
          <p className="max-w-[28rem] text-[18px] leading-[1.55] text-ink md:pb-4" data-rise style={{ ["--rise-i" as string]: 1 }}>
            Six projects: ordering systems for a café and a restaurant, an AR thesis, an e-commerce build and two web
            platforms. Open one to read what it does and see every screen.
          </p>
        </header>

        <div className="frame mt-14 md:mt-20">
          <WorksIndex projects={ALL_PROJECTS} />
        </div>

        <ContactBand />
      </main>
      <Footer />
    </>
  );
}

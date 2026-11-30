import Link from "next/link";

const ROWS = [
  {
    discipline: "Web development",
    work: "Full-stack web apps with typed APIs and relational data, built to stay correct when two people press the same button.",
    tools: "Next.js · TypeScript · PostgreSQL · Prisma · Tailwind",
  },
  {
    discipline: "Operations & POS",
    work: "Ordering systems that keep tables, kitchen tickets and payments in sync across the counter, the floor and the admin desk.",
    tools: "Live queues · Firebase Realtime DB · role-gated access",
  },
  {
    discipline: "Hardware & 3D",
    work: "Unity simulations and Android AR for teaching circuits, from breadboard LEDs to an L298N-driven RC car.",
    tools: "Unity 6 · C# · AR Foundation · Vuforia · ATmega328P",
  },
];

export default function SpecSheet() {
  return (
    <section id="about" aria-labelledby="spec-title" className="frame scroll-mt-16 pt-32 md:pt-48">
      <div className="grid gap-10 lg:grid-cols-[minmax(280px,1fr)_2fr] lg:gap-16">
        <div>
          <h2 id="spec-title" className="display text-[clamp(44px,5.2vw,88px)] text-ink" data-rise>
            What I work on
          </h2>
          <p className="mt-6 max-w-[26rem] text-[18px] leading-[1.55] text-ink" data-rise style={{ ["--rise-i" as string]: 1 }}>
            I&apos;m a fourth-year Computer Engineering student in the Philippines. I work across the stack because
            the problems I like cross it.
          </p>
          <Link
            href="/about"
            className="mt-8 inline-block bg-ground-high px-5 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-line active:translate-y-px"
            data-rise
            style={{ ["--rise-i" as string]: 2 }}
          >
            More about me <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="overflow-x-auto" data-rise style={{ ["--rise-i" as string]: 2 }}>
          <table className="w-full min-w-[560px] border-collapse text-left">
            <caption className="sr-only">Disciplines, the work in each and the tools used</caption>
            <thead>
              <tr className="text-[14px] text-ink-soft">
                <th scope="col" className="pb-4 pr-6 font-normal">Discipline</th>
                <th scope="col" className="pb-4 pr-6 font-normal">What I do</th>
                <th scope="col" className="pb-4 font-normal">Tools</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                // taste-skill-ignore: real table rows keep their rules
                <tr key={r.discipline} className="border-t border-line align-top">
                  <th scope="row" className="display py-6 pr-6 text-[28px] font-bold text-ink md:text-[34px]">
                    {r.discipline}
                  </th>
                  <td className="py-6 pr-6 text-[16px] leading-[1.55] text-ink">{r.work}</td>
                  <td className="py-6 font-mono text-[13px] leading-[1.7] text-copper-hi">{r.tools}</td>{/* taste-skill-ignore */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

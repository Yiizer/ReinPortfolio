import ArrowButton from "@/components/ui/ArrowButton";

const ROWS = [
  {
    discipline: "Web applications",
    work: "Full-stack apps with typed APIs and relational data, built to stay correct when two people press the same button.",
    tools: "Next.js · React · TypeScript · PostgreSQL · SQLite · Prisma · Tailwind",
  },
  {
    discipline: "Point of sale & operations",
    work: "Ordering, payment and inventory flows that keep the counter, the kitchen and the admin desk in step. One runs a coffee shop every day.",
    tools: "Live queues · Inventory · Firebase Realtime DB · Role-based access",
  },
  {
    discipline: "Business workflows",
    work: "Inquiry-to-proposal systems: staff roles and permissions, Excel intake, Word and PDF generation, supervisor review, email and an audit trail.",
    tools: "pdf-lib · ExcelJS · Nodemailer / IMAP · Zod · React Hook Form · Playwright",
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
            I&apos;m a fourth-year Computer Engineering student in the Philippines, building software that real
            businesses use: a coffee shop&apos;s POS today, a franchising workflow next.
          </p>
          <div className="mt-8" data-rise style={{ ["--rise-i" as string]: 2 }}>
            <ArrowButton href="/about" tone="soft">
              More about me
            </ArrowButton>
          </div>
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

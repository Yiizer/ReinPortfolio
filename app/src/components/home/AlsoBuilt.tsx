import { ALSO_BUILT } from "@/data/stage";

export default function AlsoBuilt() {
  return (
    <section aria-labelledby="also-title" className="frame pt-24 md:pt-32">
      <div className="grid gap-6 md:grid-cols-[minmax(220px,1fr)_3fr] md:gap-16">
        <h2 id="also-title" className="display text-[clamp(32px,3.2vw,48px)] text-ink" data-rise>
          Also built
        </h2>
        <ul className="space-y-1">
          {ALSO_BUILT.map((p, i) => (
            <li
              key={p.slug}
              className="grid gap-x-8 gap-y-2 bg-ground-raised p-5 md:grid-cols-[1.2fr_1.6fr_1fr] md:p-6"
              data-rise
              style={{ ["--rise-i" as string]: i + 1 }}
            >
              <div>
                <h3 className="text-[19px] font-semibold text-ink">{p.name}</h3>
                <p className="mt-1 text-[14px] text-ink-soft">
                  {p.type} · {p.status}
                </p>
              </div>
              <p className="text-[16px] leading-[1.5] text-ink">{p.subtitle}.</p>
              <p className="text-[14px] leading-[1.5] text-ink-soft md:text-right">{p.stack.join(", ")}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

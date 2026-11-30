import { SOCIAL_LINKS } from "@/data/site";

export default function Footer() {
  return (
    <footer className="frame overflow-hidden pb-8 pt-16 md:pt-24">
      <p
        aria-hidden
        className="display select-none whitespace-nowrap text-[23.2vw] leading-[0.8] text-ground-high"
      >
        Rein Gavino
      </p>
      <div className="mt-8 flex flex-col gap-4 text-[14px] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Rein Gavino · Philippines</p>
        <ul className="flex gap-6">
          {SOCIAL_LINKS.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noreferrer" className="transition-colors hover:text-ink">
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

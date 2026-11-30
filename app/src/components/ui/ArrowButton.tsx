import Link from "next/link";
import type { ReactNode } from "react";

/*
  The site's one button: a full-round pill with the label on the left and a
  round "well" on the right holding an arrow. On hover the arrow leaves
  through the corner it points to and a second one slides in behind it.
  Pass `href` for a link; leave it out for a <button> (forms, actions).
*/

type Tone = "solid" | "soft" | "band";
type Icon = "right" | "up-right" | "down";

const TONES: Record<Tone, { body: string; well: string }> = {
  solid: { body: "bg-ink text-ground hover:bg-ink/90", well: "bg-copper text-ground" },
  soft: { body: "bg-ground-high text-ink hover:bg-line", well: "bg-ink text-ground" },
  band: { body: "bg-band-ink text-band hover:bg-band-ink/90", well: "bg-band text-band-ink" },
};

const PATHS: Record<Icon, string> = {
  right: "M3 8h10M9 4l4 4-4 4",
  "up-right": "M4.5 11.5l7-7M5.5 4.5h6v6",
  down: "M8 3v10M4 9l4 4 4-4",
};

const MOVE: Record<Icon, { out: string; in: string }> = {
  right: { out: "group-hover:translate-x-[140%]", in: "-translate-x-[140%] group-hover:translate-x-0" },
  "up-right": {
    out: "group-hover:translate-x-[140%] group-hover:-translate-y-[140%]",
    in: "-translate-x-[140%] translate-y-[140%] group-hover:translate-x-0 group-hover:translate-y-0",
  },
  down: { out: "group-hover:translate-y-[140%]", in: "-translate-y-[140%] group-hover:translate-y-0" },
};

interface Common {
  children: ReactNode;
  tone?: Tone;
  icon?: Icon;
  className?: string;
}

type Props = Common &
  (
    | { href: string; external?: boolean; type?: never; disabled?: never; onClick?: never }
    | { href?: undefined; external?: never; type?: "button" | "submit"; disabled?: boolean; onClick?: () => void }
  );

export default function ArrowButton(props: Props) {
  const { children, tone = "solid", icon = "right", className = "" } = props;
  const t = TONES[tone];
  const m = MOVE[icon];
  const cls = `group inline-flex h-12 items-center gap-4 rounded-full pl-6 pr-1.5 text-[15px] font-medium transition-[background-color,transform,opacity] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 ${t.body} ${className}`;
  const arrow = (extra: string) => (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`absolute h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none ${extra}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[icon]} />
    </svg>
  );
  const inner = (
    <>
      <span>{children}</span>
      <span className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ${t.well}`}>
        {arrow(m.out)}
        {arrow(m.in)}
      </span>
    </>
  );

  if (props.href === undefined) {
    return (
      <button type={props.type ?? "button"} disabled={props.disabled} onClick={props.onClick} className={cls}>
        {inner}
      </button>
    );
  }
  const { href, external } = props;
  if (external || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

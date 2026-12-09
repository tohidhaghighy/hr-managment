import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * The «هم‌مسیر» mark: two paths, each starting from a person, merge into one
 * road that heads upward. Drawn on a 64×64 grid with round strokes so it
 * stays readable down to favicon size. `src/app/icon.svg` uses the same shapes.
 */
export const LOGO_VIEWBOX = "0 0 64 64";
export const LOGO_STROKES = [
  "M19 49C19 38 32 40 32 28V16", // one traveller's path, continuing up as the shared road
  "M45 49C45 38 32 40 32 28", // the other traveller joins it
  "M23 24l9-9 9 9", // the shared direction
];
export const LOGO_DOTS: [number, number][] = [
  [19, 49],
  [45, 49],
];

export function LogoGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="none" aria-hidden className={className}>
      {LOGO_STROKES.map((d) => (
        <path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {LOGO_DOTS.map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={5.5} fill="currentColor" />
      ))}
    </svg>
  );
}

/** The mark on its rounded tile. `inverted` is for use on an orange background. */
export function LogoMark({
  inverted,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl shadow-sm",
        inverted
          ? "bg-white text-orange-600 shadow-orange-900/20"
          : "bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-900/30",
        className,
      )}
    >
      <LogoGlyph className="size-[72%]" />
    </span>
  );
}

/** Wordmark: the «هم» ("together") half of the name carries the brand colour. */
function Wordmark({ inverted }: { inverted?: boolean }) {
  const [together, ...rest] = SITE.name.split("‌");
  if (rest.length === 0) return <>{SITE.name}</>;
  return (
    <>
      <span className={inverted ? "text-orange-100" : "text-orange-600"}>{together}</span>
      {"‌"}
      {rest.join("‌")}
    </>
  );
}

export function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark inverted={inverted} />
      <span
        className={cn(
          "text-lg font-extrabold whitespace-nowrap",
          inverted ? "text-white" : "text-zinc-900",
        )}
      >
        <Wordmark inverted={inverted} />
        {!inverted && (
          <span className="ms-2 hidden text-sm font-normal text-zinc-500 sm:inline">
            {SITE.tagline}
          </span>
        )}
      </span>
    </span>
  );
}

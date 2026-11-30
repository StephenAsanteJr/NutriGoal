// NutriGoal's illustrated icon set: 24×24 line icons in one consistent style (1.75 stroke, round
// ends) with small built-in motions defined in globals.css:
//   ng-draw   strokes draw in when the icon scrolls into view (inside a [data-reveal] block)
//   ng-float  gentle bob        ng-spin  slow turn (clock hands, refresh)
//   ng-pulse  soft heartbeat    ng-steam rising steam    ng-trace looping line (pulse, charts)
// All motion stops for people who prefer reduced motion. Server-safe: no hooks.

export type IconName =
  | "ticket" | "stethoscope" | "clipboard" | "clock" | "bowl" | "heart" | "shield" | "lock" | "phone" | "coin"
  | "person" | "sliders" | "users" | "building" | "trophy" | "chart" | "cart" | "bag" | "pill" | "dumbbell"
  | "pencil" | "upload" | "check" | "leaf" | "apple" | "calendar" | "repeat" | "scale" | "target" | "globe"
  | "chat" | "send" | "spark" | "star" | "card";

const P = (d: string, cls?: string) => <path d={d} className={cls} />;

const ICONS: Record<IconName, React.ReactNode> = {
  ticket: (
    <>
      {P("M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z")}
      <path d="M14.5 6.5v11" strokeDasharray="1.6 2.2" />
      {P("M7.5 10.5h3.5M7.5 13.5h2", "ng-draw")}
    </>
  ),
  stethoscope: (
    <>
      {P("M6 3.5v4.5a4 4 0 0 0 8 0V3.5")}
      {P("M10 12v2.5a5 5 0 0 0 10 0V13", "ng-draw")}
      <circle cx="20" cy="11" r="2" className="ng-pulse" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2" />
      {P("M9 4.5V3.5h6v1")}
      {P("M8 10l1.4 1.4L12 8.8", "ng-draw")}
      {P("M8 15.5l1.4 1.4L12 14.3", "ng-draw")}
      {P("M14.5 10.2h2M14.5 15.7h2")}
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <g className="ng-spin">{P("M12 12V7")}</g>
      {P("M12 12l3 1.8")}
    </>
  ),
  bowl: (
    <>
      {P("M3.5 12h17a8.5 8.5 0 0 1-17 0z")}
      {P("M9 20.5h6")}
      <g>
        {P("M9 8.5c0-1 1-1.6 1-2.8", "ng-steam")}
        {P("M12 8.5c0-1 1-1.6 1-2.8", "ng-steam")}
        {P("M15 8.5c0-1 1-1.6 1-2.8", "ng-steam")}
      </g>
    </>
  ),
  heart: (
    <>
      <g className="ng-pulse">{P("M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z")}</g>
      {P("M6 12.5h3l1.5-2.5 2 4.5 1.5-2h4", "ng-trace")}
    </>
  ),
  shield: (
    <>
      {P("M12 3l7.5 3v5.2c0 4.9-3.4 8.4-7.5 9.8-4.1-1.4-7.5-4.9-7.5-9.8V6z")}
      {P("M8.8 12.2l2.2 2.2 4.2-4.4", "ng-draw")}
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      {P("M8 10.5V7.5a4 4 0 0 1 8 0v3", "ng-draw")}
      <circle cx="12" cy="15.5" r="1.4" className="ng-pulse" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.2" />
      {P("M11 18h2")}
      <circle cx="17.5" cy="5" r="2.4" className="ng-pulse ng-fill-accent" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      {P("M14.6 9.3c-.6-.8-1.6-1.3-2.6-1.3-1.4 0-2.5.8-2.5 2s1.1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.4-2.6-1.2M12 6.5V8M12 16v1.5", "ng-draw")}
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      {P("M5 20.5a7 7 0 0 1 14 0", "ng-draw")}
    </>
  ),
  sliders: (
    <>
      {P("M4 7h16M4 12h16M4 17h16")}
      <circle cx="15" cy="7" r="2" className="ng-slide ng-fill-bg" />
      <circle cx="9" cy="12" r="2" className="ng-slide-rev ng-fill-bg" />
      <circle cx="14" cy="17" r="2" className="ng-slide ng-fill-bg" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      {P("M3.5 19.5a5.5 5.5 0 0 1 11 0", "ng-draw")}
      <circle cx="17" cy="9" r="2.5" />
      {P("M15.2 14.3a4.5 4.5 0 0 1 6.3 4.7", "ng-draw")}
    </>
  ),
  building: (
    <>
      {P("M4 21V6.5l8-3.5 8 3.5V21")}
      {P("M9 9.5h1.2M13.8 9.5H15M9 13.5h1.2M13.8 13.5H15", "ng-draw")}
      {P("M10 21v-4h4v4M2.5 21h19")}
    </>
  ),
  trophy: (
    <>
      {P("M8 4h8v5a4 4 0 0 1-8 0z")}
      {P("M8 6H5.2a3 3 0 0 0 3 4.2M16 6h2.8a3 3 0 0 1-3 4.2", "ng-draw")}
      {P("M12 13v3.5M8.5 20.5h7M10 16.5h4")}
      <path d="M12 1.5v1" className="ng-pulse" />
    </>
  ),
  chart: (
    <>
      {P("M4 20h16M4 20V4")}
      {P("M7 15.5l3.8-4 3 2.8 5-5.8", "ng-trace")}
      {P("M16.2 8.5h2.6v2.6")}
    </>
  ),
  cart: (
    <>
      {P("M3 4h2.2l2.3 10a1.6 1.6 0 0 0 1.6 1.2h7.6a1.6 1.6 0 0 0 1.5-1.1L20 7.6H6.4", "ng-draw")}
      <circle cx="10" cy="19.4" r="1.5" />
      <circle cx="17" cy="19.4" r="1.5" />
    </>
  ),
  bag: (
    <>
      {P("M5 8h14l-1.2 12.5H6.2z")}
      {P("M9 8V7a3 3 0 0 1 6 0v1", "ng-draw")}
    </>
  ),
  pill: (
    <>
      <g className="ng-float">
        {P("M10.6 4.6a4.9 4.9 0 0 1 7 7l-6 6a4.9 4.9 0 0 1-7-7z")}
        {P("M7.6 7.6l8.8 8.8", "ng-draw")}
      </g>
    </>
  ),
  dumbbell: (
    <>
      <g className="ng-float">{P("M6 7.5v9M3.5 10v4M18 7.5v9M20.5 10v4M6 12h12")}</g>
    </>
  ),
  pencil: (
    <>
      {P("M4.5 19.5l1-4.2L16 4.8l3.2 3.2L8.7 18.5z")}
      {P("M14 7l3 3", "ng-draw")}
      {P("M13 20h7", "ng-trace")}
    </>
  ),
  upload: (
    <>
      <g className="ng-float">{P("M12 15V4.5M8 8.5l4-4 4 4")}</g>
      {P("M5 14.5v3.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3.5", "ng-draw")}
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      {P("M8.3 12.3l2.5 2.5 5-5.1", "ng-draw")}
    </>
  ),
  leaf: (
    <>
      <g className="ng-sway">
        {P("M5 19c0-8 5.2-13 14-14-1 8.8-6 14-14 14z")}
        {P("M5 19l7-7", "ng-draw")}
      </g>
    </>
  ),
  apple: (
    <>
      {P("M12 7.3c-1.6-1-5-1.4-6.4 1.6-1.4 3-.2 8.4 2.6 10.3 1.4.9 2.6.5 3.8 0 1.2.5 2.4.9 3.8 0 2.8-1.9 4-7.3 2.6-10.3C17 5.9 13.6 6.3 12 7.3z")}
      <g className="ng-sway">{P("M12 7.3c0-2 1-3.3 2.6-3.8", "ng-draw")}</g>
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15.5" rx="2" />
      {P("M4 10h16M8.5 3v4M15.5 3v4")}
      {P("M9 15l2 2 4-4", "ng-draw")}
    </>
  ),
  repeat: (
    <>
      <g className="ng-spin-slow">
        {P("M5 11a7 7 0 0 1 12.2-4.6L19 8.2M19 13a7 7 0 0 1-12.2 4.6L5 15.8")}
        {P("M19 4v4.2h-4.2M5 20v-4.2h4.2")}
      </g>
    </>
  ),
  scale: (
    <>
      <rect x="4" y="4.5" width="16" height="16" rx="3" />
      {P("M8 11a4 4 0 0 1 8 0")}
      <g className="ng-needle">{P("M12 11l2-2.2")}</g>
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" className="ng-pulse" />
      <circle cx="12" cy="12" r="1.5" className="ng-fill-accent" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <g className="ng-spin-slow">{P("M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5c-2.4-2.3-3.5-5.2-3.5-8.5S9.6 5.8 12 3.5z")}</g>
      {P("M3.8 9.5h16.4M3.8 14.5h16.4")}
    </>
  ),
  chat: (
    <>
      {P("M4 5.5h16v11H9.5L4.5 20.5z")}
      <g>
        <circle cx="8.5" cy="11" r="1" className="ng-dot ng-fill-current" />
        <circle cx="12" cy="11" r="1" className="ng-dot ng-fill-current" />
        <circle cx="15.5" cy="11" r="1" className="ng-dot ng-fill-current" />
      </g>
    </>
  ),
  send: (
    <>
      <g className="ng-float">{P("M20.5 3.5L3.5 11l6.5 2.5L12.5 20z")}{P("M20.5 3.5L10 13.5", "ng-draw")}</g>
    </>
  ),
  spark: (
    <>
      <g className="ng-pulse">{P("M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6")}</g>
    </>
  ),
  star: (
    <>
      <g className="ng-pulse">{P("M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z")}</g>
    </>
  ),
  card: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      {P("M3.5 10h17")}
      {P("M7 14.5h4", "ng-draw")}
    </>
  ),
};

/** The raw strokes of an icon, for placing inside a larger illustration. */
export const iconParts = (name: IconName) => ICONS[name];

/** One icon. Colour comes from `currentColor`, so set it with a text colour class. */
export function Icon({ name, className = "h-6 w-6", title }: { name: IconName; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={`ng-icon ${className}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      {ICONS[name]}
    </svg>
  );
}

const TONES = {
  green: "bg-bcg-tint text-bcg-deep",
  red: "bg-bain-tint text-bain",
  ink: "bg-mist text-ink",
  dark: "bg-white/10 text-bcg-fresh",
} as const;

/** An icon in a soft circular tile, used for feature cards and steps. */
export function IconBadge({ name, tone = "green", size = "md", className = "" }: { name: IconName; tone?: keyof typeof TONES; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = { sm: "h-9 w-9", md: "h-12 w-12", lg: "h-16 w-16" }[size];
  const ic = { sm: "h-5 w-5", md: "h-6 w-6", lg: "h-8 w-8" }[size];
  return (
    <span className={`ng-badge inline-flex shrink-0 items-center justify-center rounded-full ${box} ${TONES[tone]} ${className}`}>
      <Icon name={name} className={ic} />
    </span>
  );
}

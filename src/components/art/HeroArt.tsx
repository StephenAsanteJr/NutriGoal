import { iconParts, type IconName } from "./Icons";

/** A food or care icon in a white circle, drifting gently. */
function Chip({ x, y, name, color, delay }: { x: number; y: number; name: IconName; color: string; delay: string }) {
  return (
    <g className="ng-hero-float" style={{ animationDelay: delay }}>
      <circle cx={x} cy={y} r="24" fill="#ffffff" />
      <g className="ng-icon" transform={`translate(${x - 12} ${y - 12})`} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {iconParts(name)}
      </g>
    </g>
  );
}

const ROWS = [
  { y: 226, a: 178, b: 120, delay: "0s" },
  { y: 258, a: 150, b: 96, delay: "0.6s" },
  { y: 290, a: 166, b: 110, delay: "1.2s" },
];

/**
 * Homepage hero illustration: a member's goal ticket and the clinician's signed plan, whose steps check
 * themselves off in a loop, with a 48-hour badge and drifting food icons. Pure SVG + CSS animation.
 */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 390" className={className} role="img" aria-label="A goal ticket and the signed plan a clinician sends back within 48 hours">
      <defs>
        <filter id="ng-hero-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* the member's goal ticket */}
      <g transform="rotate(-7 150 115)" filter="url(#ng-hero-shadow)">
        <rect x="30" y="42" width="236" height="142" rx="14" fill="#ffffff" />
        <text x="52" y="72" fontSize="11" letterSpacing="2" fill="#77847b">GOAL TICKET · NG-1042</text>
        <text x="52" y="102" fontSize="20" fontWeight="600" fill="#0c2b15">Lose 10 lb by June</text>
        <rect x="52" y="117" width="176" height="7" rx="3.5" fill="#dfe6e1" />
        <rect x="52" y="133" width="132" height="7" rx="3.5" fill="#dfe6e1" />
        <rect x="52" y="152" width="78" height="21" rx="10.5" fill="#fdecec" />
        <text x="91" y="166.5" fontSize="10.5" textAnchor="middle" fill="#cc0000">Fat loss</text>
      </g>

      {/* the clinician's plan */}
      <g filter="url(#ng-hero-shadow)">
        <rect x="132" y="128" width="276" height="232" rx="16" fill="#ffffff" />
      </g>
      <circle cx="166" cy="164" r="17" fill="#e3fddb" />
      <g className="ng-icon" transform="translate(154 152)" fill="none" stroke="#197a56" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {iconParts("stethoscope")}
      </g>
      <text x="192" y="160" fontSize="14" fontWeight="600" fill="#0c2b15">Your dietitian, RD</text>
      <text x="192" y="177" fontSize="11" fill="#77847b">Plan ready in 31 hours</text>
      <text x="154" y="208" fontSize="11" letterSpacing="2" fill="#cc0000">YOUR PLAN</text>
      {ROWS.map((r) => (
        <g key={r.y} className="ng-hero-row" style={{ animationDelay: r.delay }}>
          <circle cx="164" cy={r.y} r="9.5" fill="#197a56" />
          <path d={`M159.5 ${r.y} l3.2 3.2 l5.6 -6.2`} fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="ng-hero-check" style={{ animationDelay: r.delay }} />
          <rect x="184" y={r.y - 9} width={r.a} height="7" rx="3.5" fill="#dfe6e1" />
          <rect x="184" y={r.y + 3} width={r.b} height="5" rx="2.5" fill="#eef2ef" />
        </g>
      ))}
      <path d="M156 336c9-15 17 6 27-6s14 11 24 0 12-9 22 2 8 4 14-3" fill="none" stroke="#0c2b15" strokeWidth="1.8" strokeLinecap="round" className="ng-hero-sign" />
      <text x="396" y="340" fontSize="10.5" textAnchor="end" fill="#77847b">Signed and delivered</text>

      {/* 48-hour badge */}
      <g filter="url(#ng-hero-shadow)">
        <circle cx="92" cy="300" r="44" fill="#cc0000" />
      </g>
      <circle cx="92" cy="300" r="35" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 6" className="ng-hero-hand" style={{ transformOrigin: "92px 300px", transformBox: "view-box" }} />
      <text x="92" y="305" fontSize="25" fontWeight="600" textAnchor="middle" fill="#ffffff">48h</text>
      <text x="92" y="322" fontSize="9" letterSpacing="1.5" textAnchor="middle" fill="#ffffff" fillOpacity="0.85">TO YOUR PLAN</text>

      {/* drifting food and care icons */}
      <Chip x={404} y={74} name="apple" color="#cc0000" delay="0s" />
      <Chip x={322} y={36} name="leaf" color="#197a56" delay="1.2s" />
      <Chip x={432} y={200} name="heart" color="#cc0000" delay="0.6s" />
      <Chip x={34} y={222} name="bowl" color="#197a56" delay="1.8s" />
    </svg>
  );
}

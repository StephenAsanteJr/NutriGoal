import { iconParts, type IconName } from "./Icons";

function Chip({ x, y, name, color, delay }: { x: number; y: number; name: IconName; color: string; delay: string }) {
  return (
    <g className="ng-hero-float" style={{ animationDelay: delay }}>
      <circle cx={x} cy={y} r="23" fill="#ffffff" />
      <g className="ng-icon" transform={`translate(${x - 12} ${y - 12})`} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {iconParts(name)}
      </g>
    </g>
  );
}

/**
 * Enterprise header illustration: a de-identified wellness card (people getting closer to their goals,
 * a rising trend) with drifting champion and nutrition icons. Pure SVG + CSS animation.
 */
export function OrgArt({ className = "" }: { className?: string }) {
  const bar = [
    { w: 150, c: "#197a56" },
    { w: 62, c: "#a3ada6" },
    { w: 25, c: "#cc0000" },
    { w: 13, c: "#e6ece8" },
  ];
  let x = 70;
  return (
    <svg viewBox="0 0 420 320" className={className} role="img" aria-label="An organization's de-identified wellness report showing more people getting closer to their goals">
      <defs>
        <filter id="ng-org-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter="url(#ng-org-shadow)">
        <rect x="46" y="40" width="318" height="236" rx="16" fill="#ffffff" />
      </g>
      <text x="70" y="74" fontSize="11" letterSpacing="2" fill="#cc0000">ORGANIZATIONAL WELLNESS</text>
      <text x="70" y="104" fontSize="34" fontWeight="600" fill="#197a56">60%</text>
      <text x="142" y="98" fontSize="12" fill="#0c2b15">getting closer</text>
      <text x="142" y="113" fontSize="11" fill="#77847b">to their own goals</text>
      <g>
        {bar.map((b, i) => {
          const el = <rect key={i} x={x} y="128" width={b.w - 3} height="14" rx="3" fill={b.c} className="ng-grow" style={{ animationDelay: `${i * 0.15}s` }} />;
          x += b.w;
          return el;
        })}
      </g>
      <path d="M70 246h270" stroke="#dfe6e1" />
      <path d="M70 236 L120 222 L170 226 L220 204 L270 196 L320 172" fill="none" stroke="#197a56" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ng-line" />
      {[120, 170, 220, 270, 320].map((cx, i) => (
        <circle key={cx} cx={cx} cy={[222, 226, 204, 196, 172][i]} r="3.5" fill="#ffffff" stroke="#197a56" strokeWidth="2" />
      ))}
      <text x="70" y="264" fontSize="10.5" fill="#77847b">Groups of 5+ only · no names, no health data</text>
      <Chip x={372} y={46} name="trophy" color="#cc0000" delay="0s" />
      <Chip x={38} y={196} name="leaf" color="#197a56" delay="1.4s" />
      <Chip x={392} y={210} name="users" color="#197a56" delay="0.7s" />
    </svg>
  );
}

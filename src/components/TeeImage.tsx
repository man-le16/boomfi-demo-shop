import type { Design } from "@/types";

const BODY =
  "M105 38 L58 58 L18 112 L54 140 L76 118 L76 262 Q76 270 84 270 L216 270 Q224 270 224 262 L224 118 L246 140 L282 112 L242 58 L195 38 Q150 78 105 38 Z";

interface Props {
  color: string;
  ink: string;
  accent: string;
  design: Design;
  className?: string;
}

// Each design is drawn around (0,0) in roughly a 100x70 box, then moved onto the chest.
function Motif({ design, ink, accent }: Pick<Props, "design" | "ink" | "accent">) {
  switch (design) {
    case "mountain":
      return (
        <g>
          <path d="M-50 30 L-14 -30 L4 -6 L18 -24 L50 30 Z" fill={ink} />
          <path d="M-14 -30 L-26 -8 L-16 -13 L-9 -4 L-1 -13 L4 -6 Z" fill={accent} opacity=".9" />
          <path d="M-50 30 H50" stroke={accent} strokeWidth="2" />
        </g>
      );
    case "waves":
      return (
        <g>
          <path d="M-24 6 A24 24 0 0 1 24 6 Z" fill={ink} />
          <path d="M-50 6 Q-37 -2 -25 6 T0 6 T25 6 T50 6 V16 H-50 Z" fill={accent} />
          <path d="M-50 20 Q-37 12 -25 20 T0 20 T25 20 T50 20 V28 H-50 Z" fill={accent} opacity=".75" />
          <path d="M-50 32 Q-37 24 -25 32 T0 32 T25 32 T50 32 V38 H-50 Z" fill={accent} opacity=".5" />
        </g>
      );
    case "trees": {
      const pine = (x: number, top: number, s: number) => (
        <g transform={`translate(${x} ${top}) scale(${s})`}>
          <path d="M0 0 L14 26 H-14 Z" fill={ink} />
          <path d="M0 14 L18 42 H-18 Z" fill={ink} />
          <path d="M0 30 L22 62 H-22 Z" fill={ink} />
          <rect x="-3" y="62" width="6" height="8" fill={accent} />
        </g>
      );
      return (
        <g transform="translate(0 -32)">
          {pine(-30, 14, 0.7)}
          {pine(30, 10, 0.75)}
          {pine(0, 0, 0.95)}
        </g>
      );
    }
    case "desert":
      return (
        <g>
          <circle cx="22" cy="-16" r="13" fill={ink} />
          <path d="M-50 32 V8 H-30 L-24 -4 H-8 L-2 12 H10 L18 0 H36 L42 16 H50 V32 Z" fill={accent} />
          <path d="M-50 32 V24 Q-20 10 0 24 T50 22 V32 Z" fill={ink} opacity=".85" />
        </g>
      );
    case "drift":
      return (
        <g fill="none" strokeLinecap="round" strokeWidth="5">
          <path d="M-46 -16 Q-30 -32 -15 -16 T15 -16 T46 -16" stroke={ink} />
          <path d="M-46 0 Q-30 -16 -15 0 T15 0 T46 0" stroke={accent} strokeWidth="3" />
          <path d="M-46 16 Q-30 0 -15 16 T15 16 T46 16" stroke={ink} />
        </g>
      );
    case "moon":
      return (
        <g>
          <path d="M10 -38 A32 32 0 1 0 10 38 A25 25 0 1 1 10 -38 Z" fill={ink} />
          <circle cx="30" cy="-18" r="2.6" fill={accent} />
          <circle cx="42" cy="4" r="1.8" fill={accent} />
          <circle cx="24" cy="22" r="2.2" fill={accent} />
          <circle cx="-4" cy="-4" r="0" fill={accent} />
        </g>
      );
    case "sunrise":
      return (
        <g>
          <path d="M-46 24 A46 46 0 0 1 46 24" fill="none" stroke={ink} strokeWidth="9" />
          <path d="M-34 24 A34 34 0 0 1 34 24" fill="none" stroke={accent} strokeWidth="9" />
          <path d="M-22 24 A22 22 0 0 1 22 24" fill="none" stroke={ink} strokeWidth="9" />
          <path d="M-10 24 A10 10 0 0 1 10 24 Z" fill={accent} />
          <path d="M-50 30 H50" stroke={ink} strokeWidth="3" />
        </g>
      );
    case "peaks":
      return (
        <g>
          <path d="M-50 32 L-18 -28 L14 32 Z" fill={ink} />
          <path d="M-14 32 L18 -14 L50 32 Z" fill={accent} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case "volcano":
      return (
        <g>
          <circle cx="-6" cy="-34" r="9" fill={accent} opacity=".45" />
          <circle cx="8" cy="-44" r="6" fill={accent} opacity=".3" />
          <path d="M-46 34 L-12 -20 H12 L46 34 Z" fill={ink} />
          <path d="M-12 -20 L-4 -6 L-9 6 L2 20 L-2 34 H12 L8 18 L14 4 L10 -8 L12 -20 Z" fill={accent} />
        </g>
      );
    case "bloom":
      return (
        <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-18" rx="8" ry="16" transform={`rotate(${deg} 0 -4)`} />
          ))}
          <circle cx="0" cy="-4" r="5" fill={accent} stroke="none" />
          <path d="M0 14 Q-6 30 0 46" />
          <path d="M0 32 Q-16 26 -20 14 Q-4 14 0 32" />
        </g>
      );
    default:
      return null;
  }
}

export function TeeImage({ color, ink, accent, design, className }: Props) {
  // Same design and colour draw identical defs, so a shared id is harmless and needs no hook.
  const uid = `tee-${design}-${color.replace("#", "")}`;
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label="T-shirt" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={BODY} />
        </clipPath>
        <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <ellipse cx="150" cy="282" rx="86" ry="7" fill="#000" opacity=".16" filter={`url(#${uid}-blur)`} />
      <path d={BODY} fill={color} />
      {design === "stripes" && (
        <g clipPath={`url(#${uid}-clip)`}>
          {[96, 132, 168, 204, 240].map((y) => (
            <rect key={y} x="0" y={y} width="300" height="13" fill={ink} />
          ))}
        </g>
      )}
      <path d={BODY} fill={`url(#${uid}-shade)`} />
      <path d="M76 118 L98 50 M224 118 L202 50" stroke="#000" strokeOpacity=".1" strokeWidth="1.500" />
      <path d="M105 38 Q150 78 195 38" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="5" strokeLinecap="round" />
      <path d="M110 40 Q150 70 190 40" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="1.500" />
      {design !== "plain" && design !== "stripes" && (
        <g transform="translate(150 168) scale(1.02)">
          <Motif design={design} ink={ink} accent={accent} />
        </g>
      )}
    </svg>
  );
}

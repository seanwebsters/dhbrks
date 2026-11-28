const INK = '#2b160f';

type P = { size?: number; className?: string; style?: React.CSSProperties };

export function Coin({ size = 28, className, style }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={className} style={style}>
      <circle r="44" fill="#e0900f" stroke={INK} strokeWidth="7" />
      <circle r="36" fill="#ffc53d" />
      <circle r="27" fill="none" stroke="#e0900f" strokeWidth="5" />
      <text x="0" y="15" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="40" fill="#e0900f">D</text>
      <text x="-2" y="12" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="40" fill="#fff4dd">D</text>
      <path d="M-26 -18 A32 32 0 0 1 -4 -32" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".85" />
    </svg>
  );
}

export function Heart({ size = 28, className, style }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={className} style={style}>
      <path d="M0 40 C-30 20 -46 4 -46 -14 C-46 -32 -32 -42 -18 -42 C-8 -42 -2 -36 0 -30 C2 -36 8 -42 18 -42 C32 -42 46 -32 46 -14 C46 4 30 20 0 40Z" fill="#e2382b" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <path d="M-30 -18 C-30 -28 -22 -32 -14 -30" stroke="#ff9a8a" strokeWidth="8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Star({ size = 28, className, style, dim = false }: P & { dim?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={className} style={style}>
      <path d="M0 -44 L13 -15 L44 -12 L20 9 L27 40 L0 24 L-27 40 L-20 9 L-44 -12 L-13 -15Z" fill={dim ? '#b6927a' : '#ffc53d'} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      {!dim && <path d="M0 -28 L7 -12 L-6 -6Z" fill="#fff6c8" />}
      {!dim && <path d="M20 9 L27 40 L0 24Z" fill="#e0900f" opacity=".6" />}
    </svg>
  );
}

export function Plus({ size = 22 }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size}>
      <circle r="44" fill="#3fa34d" stroke={INK} strokeWidth="8" />
      <path d="M0 -22 V22 M-22 0 H22" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
    </svg>
  );
}

export function Points({ size = 28 }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size}>
      <circle r="44" fill="#e2382b" stroke={INK} strokeWidth="7" />
      <path d="M-22 -18 C-8 -26 8 -26 22 -18 L2 26Z" fill="#ffc53d" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="-4" cy="-8" r="5" fill="#e2382b" />
      <circle cx="8" cy="2" r="4" fill="#e2382b" />
    </svg>
  );
}

// ---- Nav icons --------------------------------------------------------------
export function NavIcon({ name, size = 30, active }: { name: string; size?: number; active?: boolean }) {
  const fill = active ? '#ffc53d' : '#fff4dd';
  const common = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size}>
      {name === 'home' && (
        <g>
          <path d="M-38 -2 L0 -36 L38 -2 L30 -2 L30 36 L-30 36 L-30 -2Z" fill={fill} {...common} />
          <path d="M-44 -4 L0 -42 L44 -4" fill="none" stroke="#e2382b" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-10" y="10" width="20" height="26" rx="3" fill="#e2382b" stroke={INK} strokeWidth="5" />
        </g>
      )}
      {name === 'map' && (
        <g>
          <path d="M-40 -30 L-14 -38 L14 -28 L40 -36 L40 32 L14 40 L-14 30 L-40 38Z" fill={fill} {...common} />
          <path d="M-14 -38 V30 M14 -28 V40" stroke={INK} strokeWidth="4" />
          <path d="M-28 10 C-16 -6 2 18 22 -8" fill="none" stroke="#e2382b" strokeWidth="5" strokeDasharray="6 5" strokeLinecap="round" />
          <circle cx="24" cy="-12" r="7" fill="#e2382b" stroke={INK} strokeWidth="4" />
        </g>
      )}
      {name === 'collection' && (
        <g>
          <path d="M-36 -34 C-20 -40 -8 -38 0 -30 C8 -38 20 -40 36 -34 L36 34 C20 28 8 30 0 38 C-8 30 -20 28 -36 34Z" fill={fill} {...common} />
          <path d="M0 -30 V38" stroke={INK} strokeWidth="5" />
          <path d="M-28 -18 C-18 -22 -10 -20 -6 -16 L-14 8Z" fill="#ffc53d" stroke={INK} strokeWidth="3.5" />
          <circle cx="-15" cy="-12" r="3" fill="#e2382b" />
          <path d="M8 -18 H28 M8 -6 H28 M8 6 H22" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {name === 'rewards' && (
        <g>
          <rect x="-38" y="-14" width="76" height="52" rx="6" fill={fill} {...common} />
          <rect x="-42" y="-28" width="84" height="18" rx="5" fill="#e2382b" {...common} />
          <rect x="-8" y="-28" width="16" height="66" fill="#e2382b" stroke={INK} strokeWidth="5" />
          <path d="M0 -28 C-10 -46 -32 -44 -26 -32 C-22 -26 -8 -28 0 -28 C8 -28 22 -26 26 -32 C32 -44 10 -46 0 -28Z" fill="#ffc53d" stroke={INK} strokeWidth="5" />
        </g>
      )}
      {name === 'shop' && (
        <g>
          <path d="M-36 -10 L36 -10 L30 38 L-30 38Z" fill={fill} {...common} />
          <path d="M-42 -26 L42 -26 L36 -6 L-36 -6Z" fill="#e2382b" {...common} />
          <path d="M-20 -26 L-16 -6 M0 -26 V-6 M20 -26 L16 -6" stroke="#fff4dd" strokeWidth="6" />
          <path d="M-14 -26 C-14 -46 14 -46 14 -26" fill="none" stroke={INK} strokeWidth="6" />
          <circle cx="0" cy="14" r="10" fill="#ffc53d" stroke={INK} strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

// ---- Boosters ---------------------------------------------------------------
export function BoosterIcon({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ overflow: 'visible' }}>
      {name === 'pin' && (
        <g transform="rotate(-35)">
          <rect x="-46" y="-9" width="16" height="18" rx="7" fill="#c9792d" stroke={INK} strokeWidth="5" />
          <rect x="30" y="-9" width="16" height="18" rx="7" fill="#c9792d" stroke={INK} strokeWidth="5" />
          <rect x="-32" y="-16" width="64" height="32" rx="14" fill="#f2c27a" stroke={INK} strokeWidth="5" />
          <path d="M-24 -8 H22" stroke="#fff3d6" strokeWidth="6" strokeLinecap="round" />
          <circle cx="10" cy="22" r="0" />
        </g>
      )}
      {name === 'cutter' && (
        <g>
          <rect x="-7" y="6" width="14" height="44" rx="7" fill="#e2382b" stroke={INK} strokeWidth="5" transform="rotate(35 0 6)" />
          <circle cx="0" cy="-8" r="28" fill="#dfe6ec" stroke={INK} strokeWidth="5" />
          <circle cx="0" cy="-8" r="19" fill="none" stroke="#9aa6b2" strokeWidth="3" />
          <circle cx="0" cy="-8" r="7" fill="#e2382b" stroke={INK} strokeWidth="4" />
          <path d="M-18 -22 A22 22 0 0 1 4 -30" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {name === 'shuffle' && (
        <g>
          <ellipse cx="0" cy="10" rx="40" ry="16" fill="#8a4a24" stroke={INK} strokeWidth="5" />
          <ellipse cx="0" cy="2" rx="40" ry="16" fill="#c9792d" stroke={INK} strokeWidth="5" />
          <circle cx="-16" cy="0" r="8" fill="#e2382b" stroke={INK} strokeWidth="3" />
          <circle cx="14" cy="-2" r="8" fill="#45a046" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="8" r="7" fill="#fff4dd" stroke={INK} strokeWidth="3" />
          <path d="M-34 -24 A40 26 0 0 1 30 -26" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M-34 -24 A40 26 0 0 1 30 -26" fill="none" stroke="#ffc53d" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 -36 L34 -26 L20 -20" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function Gear({ size = 28 }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size}>
      <path d="M-8 -44 H8 L11 -32 L22 -27 L33 -34 L44 -23 L37 -12 L41 -1 L44 8 V-8 Z" fill="none" />
      <g fill="#fff4dd" stroke={INK} strokeWidth="6" strokeLinejoin="round">
        <path d="M-9 -44 L9 -44 L12 -31 L24 -25 L35 -33 L46 -20 L37 -9 L40 4 L44 9 L44 -9 Z" opacity="0" />
        <path d={gearPath(8, 40, 29)} />
      </g>
      <circle r="12" fill="#e2382b" stroke={INK} strokeWidth="6" />
    </svg>
  );
}
function gearPath(teeth: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    pts.push(`${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)}`, `${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)}`);
  }
  return `M${pts.join(' L')}Z`;
}

export function Lock({ size = 28 }: P) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size}>
      <path d="M-20 -6 V-20 C-20 -46 20 -46 20 -20 V-6" fill="none" stroke={INK} strokeWidth="16" />
      <path d="M-20 -6 V-20 C-20 -46 20 -46 20 -20 V-6" fill="none" stroke="#c9d3dc" strokeWidth="8" />
      <rect x="-32" y="-8" width="64" height="50" rx="10" fill="#ffc53d" stroke={INK} strokeWidth="6" />
      <circle cx="0" cy="12" r="7" fill={INK} />
      <rect x="-3" y="12" width="6" height="16" fill={INK} />
    </svg>
  );
}

export function SideIcon({ name, size = 40 }: { name: string; size?: number }) {
  const s = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ overflow: 'visible' }}>
      {name === 'gift' && (
        <g>
          <rect x="-34" y="-10" width="68" height="46" rx="6" fill="#e2382b" {...s} />
          <rect x="-38" y="-24" width="76" height="18" rx="5" fill="#ff5a48" {...s} />
          <rect x="-7" y="-24" width="14" height="60" fill="#ffc53d" {...s} />
          <path d="M0 -24 C-12 -44 -34 -40 -26 -28 C-20 -22 -8 -24 0 -24 C8 -24 20 -22 26 -28 C34 -40 12 -44 0 -24Z" fill="#ffc53d" {...s} />
        </g>
      )}
      {name === 'missions' && (
        <g>
          <rect x="-30" y="-36" width="60" height="76" rx="8" fill="#c9792d" {...s} />
          <rect x="-22" y="-26" width="44" height="58" rx="4" fill="#fff4dd" {...s} />
          <rect x="-12" y="-42" width="24" height="12" rx="4" fill="#9aa6b2" {...s} />
          <path d="M-14 -10 l5 5 9 -10 M-14 10 l5 5 9 -10" fill="none" stroke="#3fa34d" strokeWidth="5" strokeLinecap="round" />
          <path d="M6 -8 H14 M6 12 H14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {name === 'trophy' && (
        <g>
          <path d="M-26 -36 H26 V-10 C26 10 12 20 0 20 C-12 20 -26 10 -26 -10Z" fill="#ffc53d" {...s} />
          <path d="M-26 -28 C-46 -28 -44 0 -22 0 M26 -28 C46 -28 44 0 22 0" fill="none" stroke={INK} strokeWidth="6" />
          <rect x="-8" y="18" width="16" height="12" fill="#e0900f" {...s} />
          <rect x="-22" y="28" width="44" height="12" rx="3" fill="#e2382b" {...s} />
          <path d="M-14 -28 V-8" stroke="#fff6c8" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {name === 'friends' && (
        <g>
          <circle cx="-14" cy="-14" r="14" fill="#ffe3c6" {...s} />
          <path d="M-40 34 C-40 6 12 6 12 34Z" fill="#e2382b" {...s} />
          <circle cx="18" cy="-8" r="12" fill="#ffe3c6" {...s} />
          <path d="M-2 36 C-2 12 40 12 40 36Z" fill="#3c8fd8" {...s} />
          <path d="M-28 -24 C-24 -32 -4 -32 0 -22" fill={INK} />
        </g>
      )}
      {name === 'calendar' && (
        <g>
          <rect x="-34" y="-30" width="68" height="66" rx="8" fill="#fff4dd" {...s} />
          <rect x="-34" y="-30" width="68" height="20" rx="8" fill="#e2382b" {...s} />
          <path d="M-18 -38 V-22 M18 -38 V-22" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M-14 4 L-4 0 L-4 24 M6 4 C20 0 20 14 8 20 L20 24" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {name === 'build' && (
        <g transform="rotate(-30)">
          <rect x="-6" y="-14" width="12" height="54" rx="5" fill="#c9792d" {...s} />
          <path d="M-30 -30 H24 C32 -30 34 -14 24 -14 H-30Z" fill="#9aa6b2" {...s} />
          <path d="M-24 -24 H20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {name === 'event' && (
        <g>
          <path d="M-20 -30 C-22 -40 22 -40 20 -30 L28 24 C28 40 -28 40 -28 24Z" fill="#ffb21e" {...s} />
          <rect x="-24" y="-40" width="48" height="14" rx="5" fill="#e2382b" {...s} />
          <path d="M-8 0 C-4 -10 10 -8 12 2 C14 14 2 20 -4 14 C-10 10 -10 4 -8 0Z" fill="#e2382b" stroke={INK} strokeWidth="3" />
          <path d="M-14 -20 V10" stroke="#fff6c8" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {name === 'creator' && (
        <g>
          <rect x="-36" y="-26" width="72" height="52" rx="10" fill="#8b4fd1" {...s} />
          <path d="M-8 -12 L16 0 L-8 12Z" fill="#fff4dd" {...s} />
          <path d="M26 -36 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#ffc53d" stroke={INK} strokeWidth="3" />
        </g>
      )}
      {name === 'lab' && (
        <g>
          <circle r="34" fill="#c9792d" {...s} />
          <circle r="26" fill="#ffc53d" />
          <circle cx="-10" cy="-8" r="6" fill="#e2382b" />
          <circle cx="10" cy="6" r="6" fill="#e2382b" />
          <circle cx="8" cy="-12" r="4" fill="#45a046" />
          <path d="M18 -40 L40 -18 L10 12 L-4 14 L-2 0Z" fill="#fff4dd" {...s} />
          <path d="M14 -30 L30 -14" stroke="#e2382b" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}

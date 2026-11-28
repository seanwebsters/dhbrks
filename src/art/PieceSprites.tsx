/**
 * One hidden SVG sprite sheet holding every board piece as a <symbol>.
 * Tiles render <use href="#pc-N"/> so 64 animated tiles stay cheap.
 */
const INK = '#2b160f';

export function PieceSprites() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <radialGradient id="g-pep" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#d2503e" />
          <stop offset=".55" stopColor="#a8231c" />
          <stop offset="1" stopColor="#6a0f0b" />
        </radialGradient>
        <radialGradient id="g-mozz" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f7efdd" />
          <stop offset="1" stopColor="#d9c7a3" />
        </radialGradient>
        <radialGradient id="g-tom" cx="35%" cy="35%" r="78%">
          <stop offset="0" stopColor="#ff7a5c" />
          <stop offset=".5" stopColor="#e5322a" />
          <stop offset="1" stopColor="#9c1610" />
        </radialGradient>
        <linearGradient id="g-basil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8ee05b" />
          <stop offset=".5" stopColor="#3fa33a" />
          <stop offset="1" stopColor="#1d6a25" />
        </linearGradient>
        <radialGradient id="g-mush" cx="40%" cy="25%" r="85%">
          <stop offset="0" stopColor="#f4dcb6" />
          <stop offset=".6" stopColor="#c9976a" />
          <stop offset="1" stopColor="#8a5a37" />
        </radialGradient>
        <linearGradient id="g-stem" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff6e6" />
          <stop offset="1" stopColor="#dcc39d" />
        </linearGradient>
        <linearGradient id="g-cheese" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe27a" />
          <stop offset="1" stopColor="#f5a623" />
        </linearGradient>
        <linearGradient id="g-crust" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c071" />
          <stop offset="1" stopColor="#c9792d" />
        </linearGradient>
        <radialGradient id="g-honey" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#ffe9a0" />
          <stop offset=".5" stopColor="#ffb21e" />
          <stop offset="1" stopColor="#c46a00" />
        </radialGradient>
        <radialGradient id="g-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6c8" stopOpacity="1" />
          <stop offset=".5" stopColor="#ffcf4a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ff9a1a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#c9d3dc" />
          <stop offset="1" stopColor="#7d8a96" />
        </linearGradient>
        <linearGradient id="g-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d6a2" />
          <stop offset="1" stopColor="#c99a5c" />
        </linearGradient>

        {/* 0 Pepperoni */}
        <symbol id="pc-0" viewBox="-50 -50 100 100">
          <ellipse cx="0" cy="6" rx="38" ry="36" fill="rgba(0,0,0,.25)" />
          <circle r="37" fill="url(#g-pep)" stroke={INK} strokeWidth="4" />
          <circle r="30" fill="none" stroke="#a51d16" strokeWidth="3" opacity=".6" />
          {[[-14, -10, 6], [10, -16, 5], [14, 8, 7], [-6, 14, 5], [-18, 6, 4], [2, -2, 4]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r * 0.8} ry={r * 0.6} fill="#ffb4a0" opacity=".85" />
          ))}
          <ellipse cx="-13" cy="-19" rx="12" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 -13 -19)" />
          <circle cx="-22" cy="-6" r="2.5" fill="#fff" opacity=".7" />
        </symbol>

        {/* 1 Mozzarella */}
        <symbol id="pc-1" viewBox="-50 -50 100 100">
          <ellipse cx="0" cy="8" rx="38" ry="32" fill="rgba(0,0,0,.22)" />
          <path d="M-36 4 C-38 -26 -14 -38 2 -37 C24 -36 39 -20 37 4 C35 26 18 36 0 36 C-20 36 -35 24 -36 4Z" fill="url(#g-mozz)" stroke={INK} strokeWidth="4" />
          <path d="M-18 -32 C-10 -22 -2 -24 6 -36" fill="none" stroke="#d8c4a0" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-14" cy="-14" rx="12" ry="8" fill="#fff" opacity=".95" transform="rotate(-25 -14 -14)" />
          <ellipse cx="18" cy="18" rx="10" ry="5" fill="#cdb48a" opacity=".5" transform="rotate(-35 18 18)" />
        </symbol>

        {/* 2 Tomato */}
        <symbol id="pc-2" viewBox="-50 -50 100 100">
          <ellipse cx="0" cy="9" rx="39" ry="33" fill="rgba(0,0,0,.25)" />
          <path d="M-38 4 C-40 -22 -20 -30 0 -27 C20 -30 40 -22 38 4 C36 28 18 37 0 37 C-18 37 -36 28 -38 4Z" fill="url(#g-tom)" stroke={INK} strokeWidth="4" />
          <path d="M0 -27 C-4 -10 -3 10 0 37" fill="none" stroke="#a81a12" strokeWidth="2.5" opacity=".45" />
          <path d="M0 -26 L-15 -34 L-7 -24 L-20 -20 L-5 -19 L0 -10 L5 -19 L20 -20 L7 -24 L15 -34 Z" fill="#3e9b35" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M0 -26 C1 -34 4 -38 8 -40" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M0 -26 C1 -34 4 -38 8 -40" fill="none" stroke="#3e9b35" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="-17" cy="-6" rx="9" ry="13" fill="#fff" opacity=".5" transform="rotate(25 -17 -6)" />
          <circle cx="-24" cy="12" r="3" fill="#fff" opacity=".6" />
        </symbol>

        {/* 3 Basil */}
        <symbol id="pc-3" viewBox="-50 -50 100 100">
          <path d="M-30 34 C-44 4 -30 -32 30 -38 C40 2 16 34 -30 34Z" fill="rgba(0,0,0,.25)" transform="translate(2 6)" />
          <path d="M-30 34 C-44 4 -30 -32 30 -38 C40 2 16 34 -30 34Z" fill="url(#g-basil)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-30 34 C-10 10 8 -10 28 -36" fill="none" stroke="#1f6a24" strokeWidth="3.5" strokeLinecap="round" />
          {[[-16, 14, -26, -4], [-6, 2, -14, -18], [4, -10, -2, -28], [-12, 18, 4, 22], [0, 4, 16, 6], [10, -8, 24, -12]].map(([x1, y1, x2, y2], i) => (
            <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 2} ${(y1 + y2) / 2 + 2} ${x2} ${y2}`} fill="none" stroke="#2a7d2d" strokeWidth="2" strokeLinecap="round" opacity=".8" />
          ))}
          <path d="M-24 10 C-26 -10 -8 -26 14 -30" fill="none" stroke="#d4ffb0" strokeWidth="5" strokeLinecap="round" opacity=".6" />
          <path d="M-30 34 L-38 42" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M-30 34 L-38 42" stroke="#2f8a2f" strokeWidth="3" strokeLinecap="round" />
        </symbol>

        {/* 4 Mushroom */}
        <symbol id="pc-4" viewBox="-50 -50 100 100">
          <ellipse cx="0" cy="34" rx="28" ry="7" fill="rgba(0,0,0,.25)" />
          <path d="M-13 2 C-14 18 -16 28 -12 34 C-4 38 4 38 12 34 C16 28 14 18 13 2Z" fill="url(#g-stem)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-40 4 C-42 -24 -20 -38 0 -38 C20 -38 42 -24 40 4 C30 10 -30 10 -40 4Z" fill="url(#g-mush)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-34 4 C-20 9 20 9 34 4" fill="none" stroke="#7a4a2a" strokeWidth="2.5" opacity=".6" />
          <ellipse cx="-14" cy="-22" rx="13" ry="6" fill="#fff" opacity=".55" transform="rotate(-20 -14 -22)" />
          <circle cx="14" cy="-18" r="4" fill="#f4dfc0" opacity=".8" />
          <circle cx="24" cy="-6" r="3" fill="#f4dfc0" opacity=".7" />
          <circle cx="-4" cy="-8" r="3" fill="#f4dfc0" opacity=".6" />
        </symbol>

        {/* 5 Pizza slice */}
        <symbol id="pc-5" viewBox="-50 -50 100 100">
          <path d="M-36 -28 C-12 -40 12 -40 36 -28 L2 40 Z" fill="rgba(0,0,0,.25)" transform="translate(2 6)" />
          <path d="M-36 -26 C-12 -38 12 -38 36 -26 L2 40 Z" fill="url(#g-cheese)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-38 -26 C-14 -40 14 -40 38 -26 C40 -20 36 -14 32 -16 C10 -26 -10 -26 -32 -16 C-38 -14 -40 -20 -38 -26Z" fill="url(#g-crust)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M-14 -4 C-16 6 -10 10 -8 18" fill="none" stroke="#f08a1c" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          <circle cx="-10" cy="-8" r="8" fill="#d0352a" stroke={INK} strokeWidth="2.5" />
          <circle cx="12" cy="-10" r="7" fill="#d0352a" stroke={INK} strokeWidth="2.5" />
          <circle cx="3" cy="12" r="6" fill="#d0352a" stroke={INK} strokeWidth="2.5" />
          <circle cx="-12" cy="-10" r="2.5" fill="#fff" opacity=".6" />
          <circle cx="10" cy="-12" r="2" fill="#fff" opacity=".6" />
          <path d="M-26 -30 C-12 -36 8 -36 20 -33" fill="none" stroke="#fff3c2" strokeWidth="3.5" strokeLinecap="round" opacity=".8" />
        </symbol>

        {/* Specials ------------------------------------------------ */}
        <symbol id="sp-cut" viewBox="-50 -50 100 100">
          <circle r="44" fill="url(#g-glow)" />
          <path d="M-46 -6 H-30 M-46 6 H-30 M30 -6 H46 M30 6 H46" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" />
          <rect x="-6" y="4" width="12" height="40" rx="6" fill="#e2382b" stroke={INK} strokeWidth="4" transform="rotate(35 0 4)" />
          <circle r="24" fill="url(#g-steel)" stroke={INK} strokeWidth="4" />
          <circle r="17" fill="none" stroke="#8b98a5" strokeWidth="2" />
          <circle r="6" fill="#e2382b" stroke={INK} strokeWidth="3" />
          <path d="M-14 -14 A20 20 0 0 1 8 -20" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </symbol>
        <symbol id="sp-bomb" viewBox="-50 -50 100 100">
          <circle r="46" fill="url(#g-glow)" />
          <path d="M-24 -18 C-30 -18 -32 -10 -30 0 C-28 24 -20 36 0 36 C20 36 28 24 30 0 C32 -10 30 -18 24 -18Z" fill="url(#g-honey)" stroke={INK} strokeWidth="4" />
          <rect x="-20" y="-30" width="40" height="14" rx="5" fill="#e2382b" stroke={INK} strokeWidth="4" />
          <path d="M-16 -24 H16" stroke="#ff8a7a" strokeWidth="3" strokeLinecap="round" />
          <path d="M-10 4 C-6 -4 8 -4 12 4 C16 14 8 22 0 22 C-8 22 -14 12 -10 4Z" fill="#e2382b" stroke={INK} strokeWidth="3" transform="rotate(-20)" />
          <path d="M6 -6 C10 -12 14 -12 16 -16" fill="none" stroke="#2f8a2f" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="-16" cy="-2" rx="5" ry="12" fill="#fff" opacity=".55" />
          <path d="M-26 -30 L-34 -40 M0 -32 L0 -46 M26 -30 L34 -40" stroke="#ffd24a" strokeWidth="4" strokeLinecap="round" />
        </symbol>
        <symbol id="sp-supreme" viewBox="-50 -50 100 100">
          <circle r="48" fill="url(#g-glow)" />
          <circle r="36" fill="url(#g-crust)" stroke={INK} strokeWidth="4" />
          <circle r="28" fill="url(#g-cheese)" />
          {[[-12, -12, '#d0352a'], [12, -8, '#d0352a'], [-4, 12, '#d0352a'], [14, 14, '#3fa33a'], [-16, 6, '#3fa33a'], [2, -18, '#8a5a37'], [18, 0, '#2b2b2b'], [-6, -2, '#ffffff']].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={i < 3 ? 6.5 : 4.5} fill={c as string} stroke={INK} strokeWidth="2" />
          ))}
          <path d="M0 -36 V36 M-36 0 H36 M-25 -25 L25 25 M25 -25 L-25 25" stroke="#c9792d" strokeWidth="1.5" opacity=".5" />
          <path d="M-22 -26 A34 34 0 0 1 14 -33" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          <path d="M34 -40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#fff6c8" stroke={INK} strokeWidth="1.5" />
        </symbol>
        <symbol id="sp-double" viewBox="-50 -50 100 100">
          <circle r="44" fill="url(#g-glow)" />
          <g transform="translate(-10 0) rotate(-22) scale(.72)">
            <use href="#pc-5" x="-50" y="-50" width="100" height="100" />
          </g>
          <g transform="translate(12 2) rotate(24) scale(.72)">
            <use href="#pc-5" x="-50" y="-50" width="100" height="100" />
          </g>
          <circle cx="26" cy="-28" r="12" fill="#e2382b" stroke={INK} strokeWidth="3" />
          <text x="26" y="-23" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="14" fill="#fff">x2</text>
        </symbol>

        {/* Obstacles */}
        <symbol id="ob-box" viewBox="-50 -50 100 100">
          <rect x="-42" y="-40" width="84" height="84" rx="8" fill="rgba(0,0,0,.3)" transform="translate(0 4)" />
          <rect x="-42" y="-42" width="84" height="84" rx="8" fill="url(#g-box)" stroke={INK} strokeWidth="4" />
          <rect x="-34" y="-34" width="68" height="68" rx="5" fill="none" stroke="#b07d42" strokeWidth="2.5" />
          <circle r="17" fill="#e2382b" stroke={INK} strokeWidth="3" />
          <text x="0" y="8" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="24" fill="#fff4dd">D</text>
          <path d="M-36 -36 L-24 -36" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        </symbol>
        <symbol id="ob-tape" viewBox="-50 -50 100 100">
          <path d="M-44 -26 L26 44 M-26 -44 L44 26" stroke="#c99a5c" strokeWidth="0" />
          <path d="M-44 -30 L30 44 L44 30 L-30 -44Z" fill="#e2382b" stroke={INK} strokeWidth="3" opacity=".92" />
          <path d="M-36 -34 L34 36" stroke="#ff8a7a" strokeWidth="3" />
        </symbol>
        <symbol id="ob-sauce" viewBox="-50 -50 100 100">
          <path d="M-40 -8 C-46 -30 -24 -46 -4 -40 C10 -50 36 -42 40 -20 C50 -6 44 20 30 28 C26 44 4 48 -10 40 C-30 46 -46 30 -40 12 C-48 6 -46 -4 -40 -8Z" fill="#c8261c" />
          <path d="M-28 -14 C-30 -26 -18 -34 -6 -30" fill="none" stroke="#ff7a5c" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <circle cx="34" cy="38" r="5" fill="#c8261c" />
          <circle cx="-40" cy="-36" r="4" fill="#c8261c" />
        </symbol>
      </defs>
    </svg>
  );
}

export const KIND_NAMES = ['Pepperoni', 'Mozzarella', 'Tomato', 'Basil', 'Mushroom', 'Pizza Slice'];
export const KIND_COLORS = ['#e0402f', '#fff6e6', '#ff4a3a', '#5cc24a', '#c9976a', '#ffc53d'];

export function PieceIcon({ kind, size = 36, special }: { kind: number; size?: number; special?: string }) {
  const href = special && special !== 'none' ? specialHref(special) : `#pc-${kind}`;
  const rot = special === 'cutV' ? 90 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible' }}>
      <use href={href} width="100" height="100" transform={rot ? `rotate(${rot} 50 50)` : undefined} />
    </svg>
  );
}

export function specialHref(s: string) {
  if (s === 'cutH' || s === 'cutV') return '#sp-cut';
  if (s === 'bomb') return '#sp-bomb';
  if (s === 'supreme') return '#sp-supreme';
  return '#sp-double';
}

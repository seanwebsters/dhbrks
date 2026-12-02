/**
 * The isometric Doughbrik's diorama. Every upgrade level changes what is drawn,
 * so the restaurant visibly evolves as the player builds.
 */
import { memo, type ReactNode } from 'react';
import type { CityId } from '../game/levels';
import { cityById } from '../game/catalog';
import { BRAND, Mascot } from './Mascot';

const INK = '#2b160f';
const TW = 22, TH = 11, OX = 200, OY = 168;
type V = [number, number];
const P = (x: number, y: number, z = 0): V => [OX + (x - y) * TW, OY + (x + y) * TH - z];
const pts = (...a: V[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0')}`;
}

const LIT = 'url(#r-lit)';
const AO = 'url(#r-ao)';

/** an isometric block with lit/shaded faces, a soft contact shadow and a rim highlight */
function Box({ x, y, z = 0, w, d, h, c, top, sw = 2, shadow = true, rim = true }: { x: number; y: number; z?: number; w: number; d: number; h: number; c: string; top?: string; sw?: number; shadow?: boolean; rim?: boolean }) {
  const L = pts(P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h));
  const R = pts(P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h));
  const T = pts(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h));
  return (
    <g>
      {shadow && z === 0 && <polygon points={pts(P(x - 0.06, y + 0.1), P(x + w + 0.12, y + 0.1), P(x + w + 0.18, y + d + 0.16), P(x - 0.02, y + d + 0.16))} fill="rgba(43,22,15,.2)" />}
      <polygon points={L} fill={shade(c, 0.9)} />
      <polygon points={L} fill={AO} />
      <polygon points={R} fill={shade(c, 0.72)} />
      <polygon points={R} fill={AO} />
      <polygon points={T} fill={top ?? shade(c, 1.14)} />
      <polygon points={T} fill={LIT} />
      <g fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round"><polygon points={L} /><polygon points={R} /><polygon points={T} /></g>
      {rim && <polyline points={pts(P(x + 0.04, y + d, z + h - 0.6), P(x + w, y + d, z + h - 0.6), P(x + w, y + 0.04, z + h - 0.6))} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.1" strokeLinecap="round" />}
    </g>
  );
}

function Shadow({ x, y, rx, ry }: { x: number; y: number; rx: number; ry?: number }) {
  const [sx, sy] = P(x, y);
  return <ellipse cx={sx + 2} cy={sy + 1.5} rx={rx} ry={ry ?? rx / 2} fill="rgba(43,22,15,.22)" />;
}

/** local drawing space on the front-left face of a block (the y = y0 plane), X → +x, Y up is negative */
const faceL = (x0: number, y0: number, z0 = 0) => { const [sx, sy] = P(x0, y0, z0); return `matrix(1 .5 0 1 ${sx} ${sy})`; };
/** local drawing space on the front-right face (the x = x0 plane), starting at its front corner, X → −y */
const faceR = (x0: number, y1: number, z0 = 0) => { const [sx, sy] = P(x0, y1, z0); return `matrix(1 -.5 0 1 ${sx} ${sy})`; };

export interface SceneState { upgrades: Record<string, number>; city: CityId; rating: number }

interface Props extends SceneState {
  onItem?: (id: string) => void;
  markers?: string[];
  tips?: number;
  onTips?: () => void;
  highlight?: string;
  still?: boolean;
  viewBox?: string;
  only?: string;
}

export const Restaurant = memo(function Restaurant({ upgrades: u, city, rating, onItem, markers = [], tips = 0, onTips, highlight, still, viewBox, only }: Props) {
  const pal = cityById(city).palette;
  const lv = (id: string) => u[id] ?? 0;
  const item = (id: string, node: ReactNode) => only && only !== id.split('-')[0] && id !== 'floor' ? null : (
    <g key={id} className={`scene-item ${highlight === id ? 'hl' : ''}`} onClick={onItem ? (e) => { e.stopPropagation(); onItem(id); } : undefined} style={onItem ? { cursor: 'pointer' } : undefined}>
      {node}
    </g>
  );
  const uni = ['#9a8f86', '#e2382b', '#1f4d3a', '#2a3a6a'][lv('uniform')];
  const seated = Math.min(6, 1 + Math.floor(rating / 3));

  return (
    <svg viewBox={viewBox ?? "35 -178 335 650"} className={`restaurant ${still ? "still" : ""}`} preserveAspectRatio="xMidYMin slice">
      <defs>
        <linearGradient id="r-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky[0]} />
          <stop offset=".55" stopColor={pal.sky[1]} />
          <stop offset="1" stopColor={pal.sky[2]} />
        </linearGradient>
        <linearGradient id="r-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky[1]} />
          <stop offset="1" stopColor={pal.sky[2]} />
        </linearGradient>
        <radialGradient id="r-fire" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff3a0" />
          <stop offset=".5" stopColor="#ff9a1a" />
          <stop offset="1" stopColor="#d0351a" />
        </radialGradient>
        <radialGradient id="r-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd36b" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        <filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="r-lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="r-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#2b160f" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id="r-wallao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b160f" stopOpacity=".12" />
          <stop offset=".25" stopColor="#2b160f" stopOpacity="0" />
          <stop offset=".8" stopColor="#2b160f" stopOpacity="0" />
          <stop offset="1" stopColor="#2b160f" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id="r-floorao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b160f" stopOpacity=".34" />
          <stop offset=".5" stopColor="#2b160f" stopOpacity=".08" />
          <stop offset="1" stopColor="#2b160f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="r-spill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="r-domeshade" cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#2b160f" stopOpacity=".35" />
        </radialGradient>
        <pattern id="r-brick" width="12" height="6" patternUnits="userSpaceOnUse">
          <rect width="12" height="6" fill="#b8492c" />
          <path d="M0 0 H12 M0 3 H12 M3 0 V3 M9 3 V6" stroke="#e9b58e" strokeWidth=".8" />
          <rect x="4" y=".6" width="4" height="1" fill="#c95a3a" />
        </pattern>
        <pattern id="r-stone" width="14" height="8" patternUnits="userSpaceOnUse">
          <rect width="14" height="8" fill="#9a8e84" />
          <path d="M0 0 H14 M0 4 H14 M5 0 V4 M11 4 V8" stroke="#6e645c" strokeWidth=".9" />
        </pattern>
        <pattern id="r-terra" width="8" height="5" patternUnits="userSpaceOnUse">
          <rect width="8" height="5" fill="#c96a3a" />
          <path d="M0 5 a4 4 0 0 1 8 0" fill="#d9804a" stroke="#8a3a1a" strokeWidth=".7" />
        </pattern>
        <pattern id="r-gold" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#e0a020" />
          <rect x=".5" y=".5" width="2.4" height="2.4" fill="#ffd34a" />
          <rect x="3.3" y="3.3" width="2.2" height="2.2" fill="#f5c030" />
          <rect x="3.3" y=".5" width="2.2" height="2.4" fill="#c98a10" />
        </pattern>
        <pattern id="r-cloth" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .5 -1 .5 0 0)">
          <rect width="8" height="8" fill="#fff4dd" />
          <rect width="4" height="4" fill="#e2382b" />
          <rect x="4" y="4" width="4" height="4" fill="#e2382b" />
        </pattern>
        <pattern id="r-stripes" width="12" height="10" patternUnits="userSpaceOnUse">
          <rect width="12" height="10" fill="#fff1d6" />
          <rect width="5" height="10" fill="#f8e2bf" />
        </pattern>
        <pattern id="r-stripes2" width="12" height="10" patternUnits="userSpaceOnUse">
          <rect width="12" height="10" fill="#fff1d6" />
          <rect width="3" height="10" fill="#f3c8b8" />
          <circle cx="8" cy="5" r="1" fill="#e8b0a0" />
        </pattern>
        <pattern id="r-checker" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .5 -1 .5 0 0)">
          <rect width="22" height="22" fill="#fff4dd" />
          <rect width="11" height="11" fill="#e2382b" />
          <rect x="11" y="11" width="11" height="11" fill="#e2382b" />
        </pattern>
        <pattern id="r-tiles" width="10" height="8" patternUnits="userSpaceOnUse">
          <rect width="10" height="8" fill="#e2382b" />
          <path d="M0 0 H10 M0 4 H10 M5 0 V4 M0 4 V8 M10 4 V8" stroke="#b8231b" strokeWidth=".8" />
        </pattern>
      </defs>

      <Backdrop city={city} />

      {/* ground: sidewalk + street */}
      <rect x="-50" y="180" width="500" height="700" fill={shade(pal.ground, 0.92)} />
      <polygon points={pts(P(-6, -2), P(12, -2), P(12, 7.2), P(-6, 7.2))} fill={pal.ground} />
      <polygon points={pts(P(-8, 7.2), P(16, 7.2), P(16, 11), P(-8, 11))} fill={pal.street} />
      <polygon points={pts(P(-8, 11), P(16, 11), P(16, 11.4), P(-8, 11.4))} fill="#cdb48a" stroke={INK} strokeWidth="1" />
      {Array.from({ length: 10 }).map((_, i) => (
        <polygon key={i} points={pts(P(-6 + i * 2.2, 9), P(-5 + i * 2.2, 9), P(-5 + i * 2.2, 9.2), P(-6 + i * 2.2, 9.2))} fill="#ffe08a" opacity=".85" />
      ))}
      <polygon points={pts(P(-8, 7.2), P(14, 7.2), P(14, 7.5), P(-8, 7.5))} fill="#cdb48a" stroke={INK} strokeWidth="1" />
      {/* sidewalk tile lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={i} x1={P(-6 + i * 2.4, 5.5)[0]} y1={P(-6 + i * 2.4, 5.5)[1]} x2={P(-6 + i * 2.4, 7.2)[0]} y2={P(-6 + i * 2.4, 7.2)[1]} stroke={shade(pal.ground, 0.85)} strokeWidth="1" />
      ))}

      {/* warm light spilling onto the sidewalk */}
      <ellipse cx={P(7, 6)[0]} cy={P(7, 6)[1]} rx="150" ry="46" fill="url(#r-glow)" opacity=".55" />
      {/* the diorama slab */}
      <Base />
      {/* floor */}
      {item('floor', <Floor level={lv('floor')} />)}
      <FloorLight level={lv('floor')} />

      {/* back walls */}
      <Walls level={lv('floor')} signLevel={lv('sign')} />

      {/* --- interior, back to front --- */}
      {item('decor-jukebox', lv('decor') >= 2 ? <Jukebox /> : null)}
      {item('oven', <Oven level={lv('oven')} />)}
      {item('counter', <Counter level={lv('counter')} />)}
      {(!only || only === 'uniform') && <Staff x={2.4} y={1.75} color={uni} level={lv('uniform')} chef animated={!still} />}
      {item('seating', <Seating level={lv('seating')} seated={seated} animated={!still} />)}
      {item('arcade', <Arcade level={lv('arcade')} />)}
      {item('decor', <Decor level={lv('decor')} />)}
      {!only && lv('seating') > 0 && <Waiter color={uni} level={lv('uniform')} animated={!still} />}

      {/* --- outside --- */}
      {item('patio', <Patio level={lv('patio')} animated={!still} />)}
      {item('roof', <RoofSign level={lv('roof')} />)}

      {/* passers-by */}
      {!still && !only && <Walkers count={2 + Math.min(4, Math.floor(rating / 4))} />}
      {!still && !only && <Car color={pal.accent} />}

      {/* foreground palms */}
      {!only && <Palm x={-0.6} y={6.9} s={1.0} />}
      {!only && <Palm x={10.6} y={6.9} s={0.85} />}

      {/* upgrade markers */}
      {onItem && markers.map((id) => {
        const at = MARKER_AT[id];
        if (!at) return null;
        const [sx, sy] = P(at[0], at[1], at[2]);
        return (
          <g key={`m-${id}`} className="marker" transform={`translate(${sx} ${sy})`} onClick={(e) => { e.stopPropagation(); onItem(id); }}>
            <g className="marker-bob">
              <path d="M0 0 L-6 -10 L6 -10Z" fill={INK} />
              <circle cx="0" cy="-22" r="14" fill="#3fa34d" stroke={INK} strokeWidth="2.5" />
              <path d="M0 -31 L9 -21 H4 V-13 H-4 V-21 H-9Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}

      {/* tips bubble */}
      {tips > 0 && onTips && (() => {
        const [sx, sy] = P(3.2, 0.7, 62);
        return (
          <g className="marker" transform={`translate(${sx} ${sy})`} onClick={(e) => { e.stopPropagation(); onTips(); }}>
            <g className="marker-bob">
              <rect x="-30" y="-32" width="60" height="28" rx="14" fill="#fff4dd" stroke={INK} strokeWidth="2.5" />
              <path d="M-5 -4 L0 4 L5 -4Z" fill="#fff4dd" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="-14" cy="-18" r="9" fill="#ffc53d" stroke={INK} strokeWidth="2.2" />
              <text x="-14" y="-14" textAnchor="middle" fontFamily="Lilita One" fontSize="11" fill="#e0900f">D</text>
              <text x="8" y="-12" textAnchor="middle" fontFamily="Lilita One" fontSize="15" fill={INK}>{tips}</text>
            </g>
          </g>
        );
      })()}
    </svg>
  );
});

const MARKER_AT: Record<string, [number, number, number]> = {
  oven: [5, 0.8, 70], counter: [2.6, 0.6, 50], seating: [2.2, 3.4, 40], arcade: [5.3, 3.6, 70], decor: [0.8, 4.4, 60],
  floor: [3.6, 4.6, 6], sign: [4.4, 0, 96], patio: [8, 2.4, 40], roof: [1.2, 0, 150], uniform: [1.8, 1.9, 52],
};

// ------------------------------------------------------------------ backdrop per city
function Backdrop({ city, sky = 'r-sky' }: { city: CityId; sky?: string }) {
  const pal = cityById(city).palette;
  return (
    <g>
      <rect x="-50" y="-400" width="500" height="400" fill={pal.sky[0]} />
      <rect x="-50" y="0" width="500" height="470" fill={`url(#${sky})`} />
      {/* sun */}
      <circle cx="300" cy="110" r="46" fill="#ffe7a0" opacity=".85" />
      <circle cx="300" cy="110" r="64" fill="#ffe7a0" opacity=".25" />
      {[0, 1, 2].map((i) => <rect key={i} x="240" y={120 + i * 12} width="120" height={4 + i} fill={pal.sky[2]} opacity=".9" />)}
      {/* clouds */}
      <g fill="#fff" opacity=".35">
        <ellipse cx="80" cy="60" rx="40" ry="10" /><ellipse cx="110" cy="52" rx="26" ry="10" />
        <ellipse cx="330" cy="40" rx="34" ry="8" />
      </g>
      {city === 'hollywood' && (
        <g>
          <path d="M0 170 C40 120 80 110 130 130 C170 100 230 90 280 120 C320 104 370 110 400 130 L400 240 L0 240Z" fill="#7b4f86" />
          <path d="M0 200 C60 160 120 170 170 180 C230 150 300 160 400 180 L400 260 L0 260Z" fill="#5e3a70" />
          <g transform="translate(150 118) rotate(-4)">
            {'HOLLYWOOD'.split('').map((ch, i) => (
              <text key={i} x={i * 13} y={i % 2 ? 1 : 0} fontFamily="Lilita One" fontSize="17" fill="#fff4dd" stroke={INK} strokeWidth=".6">{ch}</text>
            ))}
          </g>
        </g>
      )}
      {city === 'beverly' && (
        <g>
          <path d="M0 190 C80 160 160 170 240 160 C300 150 360 160 400 170 L400 260 L0 260Z" fill="#9a6fa8" />
          <rect x="60" y="150" width="110" height="60" fill="#fff1d6" stroke={INK} strokeWidth="1.5" />
          <path d="M50 152 L115 120 L180 152Z" fill="#e2382b" stroke={INK} strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={72 + i * 24} y="166" width="12" height="30" rx="6" fill="#7fb7e0" stroke={INK} strokeWidth="1" />)}
          {[230, 270, 310, 350].map((x) => <TallPalm key={x} x={x} y={200} h={80} />)}
        </g>
      )}
      {city === 'santamonica' && (
        <g>
          <rect x="0" y="170" width="400" height="80" fill="#3f9fd8" />
          <path d="M0 176 Q20 172 40 176 T80 176 T120 176 T160 176 T200 176 T240 176 T280 176 T320 176 T360 176 T400 176" stroke="#bfe8ff" strokeWidth="2" fill="none" />
          <g transform="translate(90 150)">
            <circle r="50" fill="none" stroke="#fff4dd" strokeWidth="4" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <g key={i}><line x1="0" y1="0" x2={Math.cos(a) * 50} y2={Math.sin(a) * 50} stroke="#fff4dd" strokeWidth="1.5" /><circle cx={Math.cos(a) * 50} cy={Math.sin(a) * 50} r="5" fill={['#e2382b', '#ffc53d', '#3fa34d'][i % 3]} stroke={INK} strokeWidth="1" /></g>;
            })}
            <path d="M-20 60 L0 0 L20 60" stroke="#fff4dd" strokeWidth="4" fill="none" />
          </g>
          <rect x="0" y="206" width="220" height="8" fill="#8a5a37" />
          {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 22 + 4} y="206" width="4" height="30" fill="#6a4027" />)}
        </g>
      )}
      {city === 'vegas' && (
        <g>
          {[[20, 90, 40, '#ff4fd8'], [70, 60, 36, '#ffc53d'], [120, 110, 50, '#2fd6ff'], [190, 70, 34, '#ff6a55'], [240, 100, 44, '#ff4fd8'], [300, 50, 40, '#ffc53d'], [350, 120, 46, '#2fd6ff']].map(([x, y, w, c], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={w as number} height={260 - (y as number)} fill="#2a1e48" stroke={INK} strokeWidth="1.5" />
              {Array.from({ length: 6 }).map((_, j) => <rect key={j} x={(x as number) + 6} y={(y as number) + 10 + j * 18} width={(w as number) - 12} height="4" fill={c as string} opacity=".85" filter="url(#neon)" />)}
            </g>
          ))}
          <rect x="0" y="210" width="400" height="50" fill="#c98a55" />
        </g>
      )}
      {city === 'newyork' && (
        <g>
          {[[0, 110, 40], [40, 80, 30], [70, 130, 36], [106, 50, 28], [134, 100, 44], [178, 70, 30], [208, 120, 40], [248, 40, 34], [282, 90, 46], [328, 60, 30], [358, 110, 42]].map(([x, y, w], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={260 - y} fill={i % 2 ? '#4a4a6a' : '#3a3a58'} stroke={INK} strokeWidth="1.2" />
              {Array.from({ length: Math.floor((260 - y) / 14) }).map((_, j) => (
                <g key={j}>{Array.from({ length: Math.floor(w / 10) }).map((_, k) => (
                  <rect key={k} x={x + 4 + k * 10} y={y + 6 + j * 14} width="5" height="6" fill={(i + j + k) % 3 ? '#ffd36b' : '#5a5a7a'} opacity=".85" />
                ))}</g>
              ))}
            </g>
          ))}
          <path d="M262 40 L265 14 L268 40" fill="#3a3a58" stroke={INK} strokeWidth="1" />
        </g>
      )}
      {city === 'miami' && (
        <g>
          {[[20, 140, 70, '#ff9ccf'], [96, 120, 64, '#7fe0d8'], [166, 150, 70, '#ffd98a'], [242, 130, 66, '#c9a8ff'], [314, 146, 80, '#ff9ccf']].map(([x, y, w, c], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={w as number} height={250 - (y as number)} fill={c as string} stroke={INK} strokeWidth="1.5" />
              <rect x={(x as number) + (w as number) / 2 - 6} y={(y as number) - 16} width="12" height="16" fill={c as string} stroke={INK} strokeWidth="1.5" />
              {[0, 1, 2].map((j) => <rect key={j} x={(x as number) + 8} y={(y as number) + 14 + j * 22} width={(w as number) - 16} height="8" fill="#fff" opacity=".6" />)}
            </g>
          ))}
          {[60, 200, 360].map((x) => <TallPalm key={x} x={x} y={230} h={90} />)}
        </g>
      )}
      {city === 'london' && (
        <g>
          <path d="M0 200 L400 190 L400 260 L0 260Z" fill="#7a8098" />
          <g transform="translate(110 40)">
            <rect x="0" y="40" width="40" height="180" fill="#c9b48a" stroke={INK} strokeWidth="1.5" />
            <path d="M-4 40 L20 0 L44 40Z" fill="#5a5a6a" stroke={INK} strokeWidth="1.5" />
            <circle cx="20" cy="70" r="14" fill="#fff4dd" stroke={INK} strokeWidth="2" />
            <path d="M20 70 L20 60 M20 70 L27 74" stroke={INK} strokeWidth="2" />
            {[0, 1, 2, 3, 4].map((j) => <rect key={j} x="8" y={100 + j * 22} width="24" height="10" fill="#8a7650" />)}
          </g>
          <g transform="translate(240 176)">
            <rect x="0" y="0" width="90" height="44" rx="6" fill="#e2382b" stroke={INK} strokeWidth="2" />
            <rect x="0" y="20" width="90" height="4" fill="#fff4dd" />
            {[0, 1, 2, 3, 4].map((j) => <rect key={j} x={6 + j * 17} y="5" width="12" height="11" fill="#bfe0ff" stroke={INK} strokeWidth="1" />)}
            <circle cx="18" cy="46" r="7" fill="#222" /><circle cx="72" cy="46" r="7" fill="#222" />
          </g>
        </g>
      )}
      {city === 'tokyo' && (
        <g>
          <path d="M180 150 L260 60 L340 150Z" fill="#8a7aa8" />
          <path d="M240 82 L260 60 L280 82 L270 78 L260 86 L250 78Z" fill="#fff" />
          <g transform="translate(70 70)">
            {[0, 1, 2, 3].map((j) => (
              <g key={j} transform={`translate(0 ${j * 36})`}>
                <path d={`M${-30 - j * 6} 30 L${70 + j * 6} 30 L${55 + j * 4} 18 L${-15 - j * 4} 18Z`} fill="#b8231b" stroke={INK} strokeWidth="1.5" />
                <rect x={-8 - j * 2} y="30" width={56 + j * 4} height="10" fill="#3a2030" />
              </g>
            ))}
          </g>
          {[[230, 150, '#ff5a8a'], [280, 130, '#2fd6ff'], [330, 160, '#ffc53d']].map(([x, y, c], i) => (
            <g key={i}><rect x={x as number} y={y as number} width="40" height={260 - (y as number)} fill="#2a2040" stroke={INK} strokeWidth="1.2" />
              <rect x={(x as number) + 8} y={(y as number) + 12} width="8" height="40" fill={c as string} filter="url(#neon)" /></g>
          ))}
        </g>
      )}
      {/* distant palms (all cities except london/tokyo/newyork) */}
      {!['london', 'tokyo', 'newyork', 'vegas'].includes(city) && [[20, 230, 70], [370, 220, 60]].map(([x, y, h]) => <TallPalm key={x} x={x} y={y} h={h} />)}
    </g>
  );
}

function TallPalm({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g fill="#3a2a4a" opacity=".9">
      <path d={`M${x} ${y} C${x + 3} ${y - h * 0.5} ${x - 2} ${y - h * 0.8} ${x + 2} ${y - h}`} stroke="#3a2a4a" strokeWidth="3.5" fill="none" />
      {[-60, -20, 20, 60, 100, 140].map((a) => (
        <path key={a} d={`M${x + 2} ${y - h} q${Math.cos((a * Math.PI) / 180) * 10} ${-8} ${Math.cos((a * Math.PI) / 180) * 22} ${Math.abs(Math.sin((a * Math.PI) / 180)) * 10 - 2}`} stroke="#3a2a4a" strokeWidth="4" fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

// ------------------------------------------------------------------ base slab, floor + walls
/** the diorama slab: tiled floor edge, a band of brick, then soil — a cut-away dollhouse base */
function Base() {
  const D = 24;
  const left = pts(P(0, 5), P(6, 5), P(6, 5, -D), P(0, 5, -D));
  const right = pts(P(6, 0), P(6, 5), P(6, 5, -D), P(6, 0, -D));
  const band = (w: number) => (
    <g>
      <rect x="0" y="0" width={w} height="5" fill="#f3dcb4" />
      <rect x="0" y="5" width={w} height="12" fill="url(#r-brick)" />
      <rect x="0" y="17" width={w} height="7" fill="#5a3020" />
      {Array.from({ length: Math.floor(w / 9) }).map((_, i) => <circle key={i} cx={4 + i * 9 + (i % 3) * 2} cy={20 + (i % 2) * 2} r={1 + (i % 3) * 0.4} fill="#7a4a30" />)}
      <rect x="0" y="16.4" width={w} height="1.2" fill="#3a1e12" opacity=".5" />
    </g>
  );
  return (
    <g>
      <ellipse cx={P(3, 2.5)[0] + 8} cy={P(6, 5)[1] - 18} rx="190" ry="70" fill="rgba(43,22,15,.18)" />
      <g transform={faceL(0, 5)}>{band(132)}</g>
      <g transform={faceR(6, 5)}>{band(110)}<rect x="0" y="0" width="110" height={D} fill="rgba(20,8,4,.22)" /></g>
      <polygon points={left} fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points={right} fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  );
}

function Floor({ level }: { level: number }) {
  const poly = pts(P(0, 0), P(6, 0), P(6, 5), P(0, 5));
  const tiles: ReactNode[] = [];
  if (level === 0) {
    return (
      <g>
        <polygon points={poly} fill="#b9ab97" />
        {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={P(i, 0)[0]} y1={P(i, 0)[1]} x2={P(i, 5)[0]} y2={P(i, 5)[1]} stroke="#a3947f" strokeWidth="1" />)}
        {[[1.5, 2, 3, 2.5], [4, 3.5, 4.8, 4.2], [2, 4, 2.6, 4.6]].map(([a, b, c, d], i) => (
          <polyline key={i} points={pts(P(a, b), P((a + c) / 2 + 0.2, (b + d) / 2), P(c, d))} fill="none" stroke="#7d705f" strokeWidth="1.3" />
        ))}
        <ellipse cx={P(3.2, 2.8)[0]} cy={P(3.2, 2.8)[1]} rx="22" ry="9" fill="#a1937f" opacity=".8" />
        <ellipse cx={P(1.2, 1.2)[0]} cy={P(1.2, 1.2)[1]} rx="10" ry="4" fill="#a1937f" opacity=".6" />
        <polygon points={poly} fill="none" stroke={INK} strokeWidth="2.4" />
      </g>
    );
  }
  for (let x = 0; x < 12; x++) for (let y = 0; y < 10; y++) {
    const red = (x + y) % 2 === 0;
    tiles.push(<polygon key={`${x}-${y}`} points={pts(P(x / 2, y / 2), P(x / 2 + 0.5, y / 2), P(x / 2 + 0.5, y / 2 + 0.5), P(x / 2, y / 2 + 0.5))} fill={red ? '#d8362a' : '#fff1d8'} stroke="rgba(43,22,15,.16)" strokeWidth=".7" />);
  }
  return (
    <g>
      {tiles}
      {level >= 2 && (
        <g fill="#fff" opacity=".28">
          <polygon points={pts(P(1, 0.5), P(1.5, 0.5), P(3.4, 4.6), P(2.9, 4.6))} />
          <polygon points={pts(P(3.4, 0.5), P(3.65, 0.5), P(5.6, 4.6), P(5.35, 4.6))} />
        </g>
      )}
      <polygon points={poly} fill="none" stroke={INK} strokeWidth="2.4" />
    </g>
  );
}

/** soft ambient-occlusion where floor meets the back walls, plus warm window light on the floor */
function FloorLight({ level }: { level: number }) {
  return (
    <g pointerEvents="none">
      <polygon points={pts(P(0, 0), P(6, 0), P(6, 0.9), P(0.9, 0.9), P(0.9, 5), P(0, 5))} fill="url(#r-floorao)" />
      {level >= 0 && <polygon points={pts(P(0, 1.0), P(0, 4.2), P(2.3, 4.7), P(2.3, 1.5))} fill="url(#r-spill)" style={{ mixBlendMode: 'screen' }} />}
    </g>
  );
}

function Wainscot({ w, level }: { w: number; level: number }) {
  if (level === 0) return <rect x="0" y="-6" width={w} height="6" fill="#9a8a72" />;
  return (
    <g>
      <rect x="0" y="-96" width={w} height="62" fill={level >= 2 ? 'url(#r-stripes2)' : 'url(#r-stripes)'} />
      {level >= 2
        ? <rect x="0" y="-34" width={w} height="34" fill="url(#r-tiles)" />
        : <g><rect x="0" y="-34" width={w} height="34" fill="#c8352a" />{Array.from({ length: Math.floor(w / 22) }).map((_, i) => <rect key={i} x={i * 22 + 3} y="-29" width="16" height="22" rx="2" fill="none" stroke="#8e1f17" strokeWidth="1.4" />)}</g>}
      <rect x="0" y="-37" width={w} height="5" fill="#8a4a24" />
      <rect x="0" y="-37" width={w} height="1.4" fill="#c98a55" />
      <rect x="0" y="-5" width={w} height="5" fill="#6a3018" />
    </g>
  );
}

function Scallops({ n, w }: { n: number; w: number }) {
  const s = w / n;
  return (
    <g>
      <rect x="0" y="-100" width={w} height="5" fill="#b8231b" />
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M${i * s} -96 h${s} v7 a${s / 2} ${s / 2} 0 0 1 ${-s} 0z`} fill={i % 2 ? '#fff4dd' : '#e2382b'} stroke={INK} strokeWidth="1.2" />
      ))}
      <rect x="0" y="-96" width={w} height="2" fill="rgba(0,0,0,.18)" />
    </g>
  );
}

function Walls({ level, signLevel }: { level: number; signLevel: number }) {
  const H = 100;
  const wall = level === 0 ? '#e2d0b4' : '#fff1d6';
  const L = pts(P(0, 0), P(0, 5), P(0, 5, H), P(0, 0, H));
  const R = pts(P(0, 0), P(6, 0), P(6, 0, H), P(0, 0, H));
  return (
    <g>
      <polygon points={L} fill={shade(wall, 0.92)} />
      <polygon points={R} fill={wall} />
      {/* left wall: window onto the boulevard */}
      <g transform="matrix(1 -.5 0 1 90 223)">
        <Wainscot w={110} level={level} />
        {level === 0 && <g><path d="M14 -64 l6 10 -4 8 M80 -30 l8 6 M40 -80 l4 6" stroke="#b39d7e" strokeWidth="1.6" fill="none" /><ellipse cx="66" cy="-70" rx="12" ry="7" fill="#d6c19f" opacity=".7" /></g>}
        <rect x="14" y="-90" width="80" height="50" rx="5" fill="#7a3a1a" stroke={INK} strokeWidth="2" />
        <rect x="19" y="-85" width="70" height="40" rx="3" fill="url(#r-window)" />
        <path d="M23 -82 L36 -48 M44 -82 L52 -62" stroke="#fff" strokeWidth="4" opacity=".35" strokeLinecap="round" />
        <path d="M54 -85 V-45 M19 -65 H89" stroke="#7a3a1a" strokeWidth="3.4" />
        <rect x="10" y="-43" width="88" height="5" rx="2" fill="#a8592c" stroke={INK} strokeWidth="1.4" />
        {level >= 1 && (
          <g>
            <rect x="18" y="-39" width="72" height="8" rx="2" fill="#e2382b" stroke={INK} strokeWidth="1.4" />
            {[24, 34, 44, 54, 64, 74, 84].map((x, i) => <circle key={x} cx={x} cy={-42} r={3.4} fill={['#45a046', '#ff6aa8', '#ffc53d'][i % 3]} stroke={INK} strokeWidth="1" />)}
          </g>
        )}
        <Scallops n={11} w={110} />
      </g>
      {/* right wall: menu board, neon, sconces */}
      <g transform="matrix(1 .5 0 1 200 168)">
        <Wainscot w={132} level={level} />
        {level === 0 && <path d="M40 -72 l5 8 -3 6 M104 -52 l6 5" stroke="#b39d7e" strokeWidth="1.6" fill="none" />}
        <rect x="12" y="-90" width="50" height="36" rx="4" fill="#8a4a24" stroke={INK} strokeWidth="2" />
        <rect x="16" y="-86" width="42" height="28" rx="2" fill="#1f3d30" />
        <text x="37" y="-76" textAnchor="middle" fontFamily="Lilita One" fontSize="7.5" fill="#fff4dd">MENU</text>
        <path d="M21 -70 h18 M21 -65 h24 M21 -60 h14" stroke="#fff4dd" strokeWidth="1.4" opacity=".85" strokeLinecap="round" />
        <path d="M44 -71 l6 -3 l6 3 -6 3z" fill="#ffc53d" opacity=".9" />
        {signLevel >= 1 && (
          <g className="neon-flicker" filter="url(#neon)">
            <text x="100" y="-62" textAnchor="middle" fontFamily="Yellowtail" fontSize="20" fill="#ffe3f1" stroke="#ff3d8e" strokeWidth="1.2">Doughbrik's</text>
          </g>
        )}
        {signLevel >= 2 && (
          <g filter="url(#neon)" className="neon-flicker slow">
            <circle cx="100" cy="-85" r="10" fill="none" stroke="#ffd36b" strokeWidth="2" />
            <path d="M90 -87 C92 -97 108 -97 110 -87" stroke="#ff3d3d" strokeWidth="3" fill="none" />
            <path d="M95 -81 Q100 -77 105 -81" stroke="#ffd36b" strokeWidth="1.6" fill="none" />
          </g>
        )}
        {signLevel === 0 && (
          <g>
            <rect x="76" y="-80" width="50" height="17" rx="2" fill="#c9a06a" stroke={INK} strokeWidth="1.6" transform="rotate(-3 100 -72)" />
            <text x="101" y="-68" textAnchor="middle" fontFamily="Lilita One" fontSize="9" fill={INK} transform="rotate(-3 100 -72)">PIZZA</text>
          </g>
        )}
        {level >= 1 && [70, 128].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-56" r="16" fill="url(#r-glow)" />
            <path d={`M${x - 4} -60 h8 l-2 7 h-4z`} fill="#ffc53d" stroke={INK} strokeWidth="1.2" />
            <rect x={x - 1} y="-53" width="2" height="5" fill="#7a3a1a" />
          </g>
        ))}
        <Scallops n={14} w={132} />
      </g>
      {/* wall thickness at the cut-away ends + wooden caps */}
      <polygon points={pts(P(-0.32, 5, 0), P(0, 5, 0), P(0, 5, H), P(-0.32, 5, H))} fill="#d9764a" stroke={INK} strokeWidth="2" />
      <g transform={faceL(-0.32, 5, 0)}><rect x="0" y="-30" width="7" height="30" fill="url(#r-brick)" /></g>
      <polygon points={pts(P(6, -0.32, 0), P(6, 0, 0), P(6, 0, H), P(6, -0.32, H))} fill="#b85a34" stroke={INK} strokeWidth="2" />
      <polygon points={pts(P(-0.32, -0.32, H), P(6, -0.32, H), P(6, 0, H), P(0, 0, H), P(0, 5, H), P(-0.32, 5, H))} fill="#8a4a24" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <polyline points={pts(P(0, 5, H), P(0, 0, H), P(6, 0, H))} fill="none" stroke="#c98a55" strokeWidth="1.4" />
      <polygon points={L} fill="url(#r-wallao)" />
      <polygon points={R} fill="url(#r-wallao)" />
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"><polygon points={L} /><polygon points={R} /></g>
    </g>
  );
}

// ------------------------------------------------------------------ furniture
function Fire({ cx, cy, s = 1 }: { cx: number; cy: number; s?: number }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ellipse cx="0" cy="-2" rx="14" ry="8" fill="url(#r-glow)" />
      <g className="fire">
        <path d="M-8 0 C-9 -7 -4 -9 -3 -14 C0 -9 3 -10 2 -16 C7 -11 9 -6 8 0Z" fill="#ff8a1a" />
        <path d="M-4 0 C-4 -5 -1 -6 0 -10 C2 -6 4 -5 4 0Z" fill="#ffe27a" />
      </g>
      <path d="M-9 0 L9 0" stroke="#5a2a14" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Dome({ cx, cy, rx, h, fill, lines = '#9a4a24' }: { cx: number; cy: number; rx: number; h: number; fill: string; lines?: string }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={rx / 2} fill={shade('#7a3a1a', 1)} stroke={INK} strokeWidth="2" />
      <path d={`M${cx - rx} ${cy} C${cx - rx} ${cy - h * 1.2} ${cx + rx} ${cy - h * 1.2} ${cx + rx} ${cy} A${rx} ${rx / 2} 0 0 1 ${cx - rx} ${cy}Z`} fill={fill} />
      <path d={`M${cx - rx} ${cy} C${cx - rx} ${cy - h * 1.2} ${cx + rx} ${cy - h * 1.2} ${cx + rx} ${cy} A${rx} ${rx / 2} 0 0 1 ${cx - rx} ${cy}Z`} fill="url(#r-domeshade)" />
      {[0.35, 0.65].map((k) => <path key={k} d={`M${cx - rx * (1 - k * 0.5)} ${cy - h * k} Q${cx} ${cy - h * k + rx * 0.25} ${cx + rx * (1 - k * 0.5)} ${cy - h * k}`} fill="none" stroke={lines} strokeWidth="1.3" opacity=".7" />)}
      <path d={`M${cx - rx} ${cy} C${cx - rx} ${cy - h * 1.2} ${cx + rx} ${cy - h * 1.2} ${cx + rx} ${cy}`} fill="none" stroke={INK} strokeWidth="2.2" />
      <path d={`M${cx - rx * 0.7} ${cy - h * 0.55} C${cx - rx * 0.6} ${cy - h * 0.85} ${cx - rx * 0.3} ${cy - h * 0.95} ${cx - rx * 0.05} ${cy - h * 0.98}`} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Oven({ level }: { level: number }) {
  if (level === 0)
    return (
      <g>
        <Box x={4.6} y={0.15} w={1} d={0.9} h={30} c="#a7adb3" />
        <g transform={faceL(4.6, 1.05, 0)}>
          <rect x="3" y="-24" width="16" height="13" rx="2" fill="#3a3a40" stroke={INK} strokeWidth="1.3" />
          <rect x="5" y="-22" width="12" height="9" rx="1" fill="#ff9a1a" opacity=".35" />
          <rect x="4" y="-29" width="14" height="2" rx="1" fill="#7d858c" />
          {[6, 11, 16].map((x) => <circle key={x} cx={x} cy="-6" r="1.6" fill="#2b2b33" />)}
        </g>
      </g>
    );
  const [cx, cy] = P(5.0, 0.85, level === 1 ? 22 : 20);
  if (level === 1)
    return (
      <g>
        <Box x={4.2} y={0.15} w={1.6} d={1.3} h={22} c="#c0603a" />
        <g transform={faceL(4.2, 1.45, 0)}><rect x="0" y="-22" width="35.2" height="22" fill="url(#r-brick)" opacity=".9" /><path d="M10 -2 v-10 a8 8 0 0 1 16 0 v10z" fill="#2b120a" stroke={INK} strokeWidth="1.6" /></g>
        <g transform={faceR(5.8, 1.45, 0)}><rect x="0" y="-22" width="28.6" height="22" fill="url(#r-brick)" opacity=".75" /></g>
        <Fire cx={P(4.98, 1.45, 4)[0] + 0} cy={P(4.98, 1.45, 4)[1]} s={0.8} />
        <Dome cx={cx} cy={cy} rx={26} h={26} fill="#c96a3a" />
        <Box x={4.88} y={0.45} z={42} w={0.28} d={0.28} h={26} c="#8a4a2a" />
      </g>
    );
  const gold = level >= 3;
  return (
    <g>
      <Box x={3.95} y={0.1} w={1.95} d={1.55} h={18} c="#8c8178" />
      <g transform={faceL(3.95, 1.65, 0)}><rect x="0" y="-18" width="42.9" height="18" fill="url(#r-stone)" /></g>
      <g transform={faceR(5.9, 1.65, 0)}><rect x="0" y="-18" width="34.1" height="18" fill="url(#r-stone)" opacity=".8" /></g>
      <Dome cx={cx} cy={cy} rx={gold ? 38 : 34} h={gold ? 38 : 32} fill={gold ? 'url(#r-gold)' : 'url(#r-terra)'} lines={gold ? '#a86a10' : '#8a3a1a'} />
      {/* mouth */}
      <path d={`M${cx - 16} ${cy + 12} v-12 a16 14 0 0 1 32 0 v12z`} transform={`translate(-10 2)`} fill="#2b120a" stroke={INK} strokeWidth="2" />
      <Fire cx={cx - 10} cy={cy + 13} s={1.1} />
      {gold && <g transform={`translate(${cx + 8} ${cy - 22})`}><circle r="8" fill="#e2382b" stroke={INK} strokeWidth="1.6" /><text y="4" textAnchor="middle" fontFamily="Lilita One" fontSize="11" fill="#fff4dd">D</text></g>}
      <Box x={5.1} y={0.35} z={46} w={0.26} d={0.26} h={30} c={gold ? '#d98a3a' : '#b06a3a'} />
      {gold && <Box x={4.55} y={0.3} z={46} w={0.22} d={0.22} h={22} c="#d98a3a" />}
      {/* wood pile */}
      <g transform={`translate(${P(3.7, 1.55)[0]} ${P(3.7, 1.55)[1]})`}>
        {[[-6, -3], [2, -3], [-2, -9], [6, -9], [2, -15]].map(([x, y], i) => (
          <g key={i}><rect x={x - 5} y={y - 2.6} width="10" height="5.2" rx="2.6" fill="#a8672e" stroke={INK} strokeWidth="1.2" /><circle cx={x + 5} cy={y} r="2.6" fill="#e9c08a" stroke={INK} strokeWidth="1" /></g>
        ))}
      </g>
      <circle cx={P(5.23, 0.48, 82)[0]} cy={P(5.23, 0.48, 82)[1]} r="6" fill="#fff" opacity=".45" className="smoke" />
    </g>
  );
}

function PizzaTop({ sx, sy, r = 8 }: { sx: number; sy: number; r?: number }) {
  return (
    <g>
      <ellipse cx={sx} cy={sy} rx={r} ry={r / 2} fill="#e9a85a" stroke={INK} strokeWidth="1.2" />
      <ellipse cx={sx} cy={sy} rx={r * 0.78} ry={r * 0.36} fill="#ffc847" />
      {[[-0.35, -0.05], [0.3, -0.1], [0, 0.15]].map(([a, b], i) => <ellipse key={i} cx={sx + a * r} cy={sy + b * r} rx={r * 0.16} ry={r * 0.09} fill="#d0352a" />)}
    </g>
  );
}

function Counter({ level }: { level: number }) {
  if (level === 0)
    return (
      <g>
        <Box x={1.4} y={0.15} w={2.2} d={0.8} h={20} c="#a8784a" />
        <g transform={faceL(1.4, 0.95, 0)}>{[5, 11, 17].map((y) => <rect key={y} x="0" y={-y} width="48.4" height="1.2" fill="#7a5230" opacity=".6" />)}</g>
        <Box x={2.6} y={0.3} z={20} w={0.6} d={0.45} h={8} c="#c9a06a" shadow={false} />
      </g>
    );
  if (level === 1)
    return (
      <g>
        <Box x={1.1} y={0.15} w={2.8} d={1} h={24} c="#e2382b" top="#f4ecdf" />
        <g transform={faceL(1.1, 1.15, 0)}>{[0, 1, 2].map((i) => <rect key={i} x={4 + i * 20} y="-20" width="16" height="15" rx="2" fill="none" stroke="#8e1f17" strokeWidth="1.6" />)}<rect x="0" y="-24" width="61.6" height="2" fill="#ffc53d" /></g>
        {[[1.6, 0.55], [2.0, 0.7], [2.4, 0.5]].map(([x, y], i) => { const [sx, sy] = P(x, y, 24); return <g key={i}><ellipse cx={sx} cy={sy - 2} rx="6" ry="4" fill="#fff1d6" stroke={INK} strokeWidth="1.2" /><ellipse cx={sx - 2} cy={sy - 3.5} rx="2" ry="1" fill="#fff" /></g>; })}
        {(() => { const [sx, sy] = P(3.0, 0.6, 24); return <PizzaTop sx={sx} sy={sy} r={11} />; })()}
        <Box x={3.35} y={0.3} z={24} w={0.45} d={0.45} h={10} c="#4a4a52" shadow={false} />
      </g>
    );
  return (
    <g>
      <Box x={0.9} y={0.15} w={3.1} d={1.1} h={26} c="#1f4d3a" top="#f4f0ea" />
      <g transform={faceL(0.9, 1.25, 0)}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={4 + i * 17} y="-21" width="13" height="15" rx="2" fill="#2b6a4f" stroke="#133226" strokeWidth="1.4" />)}
        <rect x="0" y="-26" width="68.2" height="3" fill="#ffc53d" stroke={INK} strokeWidth=".8" />
      </g>
      {/* glass sneeze guard */}
      <polygon points={pts(P(1.15, 1.2, 26), P(2.6, 1.2, 26), P(2.6, 1.2, 40), P(1.15, 1.2, 40))} fill="rgba(191,232,255,.32)" stroke={INK} strokeWidth="1.2" />
      <line x1={P(1.3, 1.2, 38)[0]} y1={P(1.3, 1.2, 38)[1]} x2={P(1.7, 1.2, 28)[0]} y2={P(1.7, 1.2, 28)[1]} stroke="#fff" strokeWidth="1.6" opacity=".7" />
      {[[1.5, 0.65], [2.2, 0.6]].map(([x, y], i) => { const [sx, sy] = P(x, y, 26); return <PizzaTop key={i} sx={sx} sy={sy} r={10} />; })}
      {(() => { const [sx, sy] = P(3.0, 0.6, 26); return <PizzaTop sx={sx} sy={sy} r={12} />; })()}
      <Box x={3.45} y={0.3} z={26} w={0.45} d={0.5} h={11} c="#e2382b" shadow={false} />
      <g transform={faceL(3.45, 0.8, 26)}><rect x="2" y="-9" width="6" height="5" fill="#bfe8ff" stroke={INK} strokeWidth=".8" /></g>
      {/* stack of pizza boxes */}
      {[0, 1, 2].map((i) => <Box key={i} x={0.35} y={0.55} z={i * 4} w={0.5} d={0.5} h={4} c="#f6e3bd" shadow={i === 0} rim={false} sw={1.4} />)}
      <circle cx={P(0.6, 0.8, 12)[0]} cy={P(0.6, 0.8, 12)[1]} r="2.6" fill="#e2382b" />
    </g>
  );
}

function Chair({ x, y, c = '#e2382b', back = 'y' }: { x: number; y: number; c?: string; back?: 'x' | 'y' }) {
  const legs = [[x + 0.04, y + 0.04], [x + 0.3, y + 0.04], [x + 0.3, y + 0.3], [x + 0.04, y + 0.3]];
  return (
    <g>
      <Shadow x={x + 0.17} y={y + 0.2} rx={7} />
      {legs.map(([lx, ly], i) => <line key={i} x1={P(lx, ly)[0]} y1={P(lx, ly)[1]} x2={P(lx, ly, 8)[0]} y2={P(lx, ly, 8)[1]} stroke={INK} strokeWidth="2.2" strokeLinecap="round" />)}
      {back === 'y'
        ? <Box x={x} y={y - 0.02} z={8} w={0.34} d={0.07} h={14} c="#8a4a24" shadow={false} rim={false} sw={1.4} />
        : <Box x={x - 0.02} y={y} z={8} w={0.07} d={0.34} h={14} c="#8a4a24" shadow={false} rim={false} sw={1.4} />}
      <Box x={x} y={y} z={8} w={0.34} d={0.34} h={3} c={c} shadow={false} rim={false} sw={1.4} />
    </g>
  );
}

function RoundTable({ x, y, cloth, r = 17, candle }: { x: number; y: number; cloth?: boolean; r?: number; candle?: boolean }) {
  const [sx, sy] = P(x, y, 15);
  const [bx, by] = P(x, y);
  return (
    <g>
      <Shadow x={x} y={y} rx={r * 0.8} />
      <ellipse cx={bx} cy={by} rx="7" ry="3.4" fill="#3a2a22" stroke={INK} strokeWidth="1.4" />
      <line x1={bx} y1={by} x2={sx} y2={sy} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <line x1={bx} y1={by} x2={sx} y2={sy} stroke="#6a4a3a" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx={sx} cy={sy + 3} rx={r} ry={r / 2} fill={cloth ? '#c8352a' : '#8a4a24'} stroke={INK} strokeWidth="1.8" />
      <ellipse cx={sx} cy={sy} rx={r} ry={r / 2} fill={cloth ? 'url(#r-cloth)' : '#c98a4a'} stroke={INK} strokeWidth="1.8" />
      {!cloth && <ellipse cx={sx - 4} cy={sy - 2} rx={r * 0.45} ry={r * 0.14} fill="#fff" opacity=".25" />}
      <PizzaTop sx={sx + 2} sy={sy} r={8} />
      {candle && <g><rect x={sx - 9} y={sy - 10} width="3" height="7" fill="#fff4dd" stroke={INK} strokeWidth=".8" /><ellipse cx={sx - 7.5} cy={sy - 11.5} rx="1.6" ry="2.6" fill="#ffc53d" /><circle cx={sx - 7.5} cy={sy - 11} r="6" fill="url(#r-glow)" /></g>}
    </g>
  );
}

function Seating({ level, seated, animated }: { level: number; seated: number; animated: boolean }) {
  if (level === 0)
    return (
      <g>
        <Box x={2.6} y={3} w={0.8} d={0.8} h={14} c="#b08a5a" />
        <g transform={faceL(2.6, 3.8, 0)}>{[4, 9].map((y) => <rect key={y} x="0" y={-y - 1} width="17.6" height="2" fill="#7a5a34" />)}</g>
        <Box x={2.15} y={3.95} w={0.42} d={0.42} h={8} c="#9a744a" />
        <Customer x={2.36} y={4.16} z={8} seat shirt="#3c8fd8" animated={animated} n={0} />
      </g>
    );
  const tables: [number, number][] = level === 1 ? [[2, 2.9], [3.9, 3.7]] : level === 2 ? [[2.5, 2.6], [4.0, 3.7], [2.3, 4.15]] : [[2.4, 2.4], [4.0, 2.95], [2.2, 3.95], [3.9, 4.35]];
  const shirts = ['#3c8fd8', '#8b4fd1', '#3fa34d', '#ff9a1a', '#ff6aa8', '#2fd6c8'];
  let n = 0;
  return (
    <g>
      {level >= 2 && (
        <g>
          <Box x={0.12} y={1.35} w={0.72} d={2.9} h={11} c="#e2382b" />
          <Box x={0.12} y={1.35} w={0.24} d={2.9} h={34} c="#c0302a" shadow={false} />
          <g transform={faceR(0.36, 4.25, 11)}>{Array.from({ length: 6 }).map((_, i) => <line key={i} x1={6 + i * 10.6} y1="-2" x2={6 + i * 10.6} y2="-21" stroke="#8e1f17" strokeWidth="1.4" />)}</g>
          <Box x={0.95} y={2.3} w={0.65} d={1.15} h={17} c="#f4f0ea" />
          {(() => { const [sx, sy] = P(1.28, 2.85, 17); return <PizzaTop sx={sx} sy={sy} r={9} />; })()}
          <Customer x={0.6} y={2.45} z={11} seat shirt="#ff6aa8" animated={animated} n={1} />
          <Customer x={0.6} y={3.4} z={11} seat shirt="#2fd6c8" animated={animated} n={2} />
        </g>
      )}
      {tables.map(([x, y], i) => {
        const show = n++ < seated;
        return (
          <g key={i}>
            <Chair x={x - 0.17} y={y - 0.75} />
            {show && <Customer x={x} y={y - 0.55} z={11} seat shirt={shirts[i % shirts.length]} animated={animated} n={i + 3} />}
            <RoundTable x={x} y={y} cloth={level >= 3} candle={level >= 3} />
            <Chair x={x + 0.42} y={y - 0.12} back="x" c={level >= 2 ? '#1f4d3a' : '#e2382b'} />
          </g>
        );
      })}
    </g>
  );
}

function Cabinet({ x, y, c, screen }: { x: number; y: number; c: string; screen: string }) {
  return (
    <g>
      <Box x={x} y={y} w={0.62} d={0.62} h={44} c={c} />
      <g transform={faceL(x, y + 0.62, 0)}>
        <path d="M0 -10 L13.6 -26 L13.6 -18 L0 -2Z" fill="#ffc53d" opacity=".9" />
        <path d="M0 -24 L13.6 -40 L13.6 -34 L0 -18Z" fill="#2fd6ff" opacity=".8" />
      </g>
      <g transform={faceR(x + 0.62, y + 0.62, 0)}>
        <rect x="1.5" y="-46" width="10.6" height="8" rx="1.5" fill="#ffe08a" stroke={INK} strokeWidth="1" className="arcade-screen" />
        <rect x="1.5" y="-35" width="10.6" height="11" rx="1.5" fill={screen} stroke={INK} strokeWidth="1.2" className="arcade-screen" />
        <path d="M2.5 -32 h8.6 M2.5 -29 h8.6" stroke="#fff" strokeWidth=".6" opacity=".4" />
        <rect x="0" y="-22" width="13.6" height="4" fill="#2b2b33" stroke={INK} strokeWidth="1" />
        <circle cx="4" cy="-21" r="1.4" fill="#e2382b" /><circle cx="9" cy="-21" r="1.4" fill="#ffc53d" />
      </g>
    </g>
  );
}

function Arcade({ level }: { level: number }) {
  if (level === 0) return null;
  return (
    <g>
      <Cabinet x={5.2} y={2.85} c="#8b4fd1" screen="#2fd6ff" />
      {level >= 2 && <Cabinet x={5.2} y={3.55} c="#e2382b" screen="#7dff8a" />}
      {level >= 2 && (
        <g>
          <Box x={5.1} y={4.3} w={0.72} d={0.62} h={18} c="#ffc53d" />
          <polygon points={pts(P(5.12, 4.92, 18), P(5.82, 4.92, 18), P(5.82, 4.92, 40), P(5.12, 4.92, 40))} fill="rgba(191,232,255,.35)" stroke={INK} strokeWidth="1.4" />
          <polygon points={pts(P(5.82, 4.3, 18), P(5.82, 4.92, 18), P(5.82, 4.92, 40), P(5.82, 4.3, 40))} fill="rgba(150,200,235,.3)" stroke={INK} strokeWidth="1.4" />
          <Box x={5.1} y={4.3} z={40} w={0.72} d={0.62} h={5} c="#e2382b" shadow={false} />
          {[[5.35, 4.65, '#ff6aa8'], [5.55, 4.55, '#ffc847'], [5.45, 4.78, '#7dd36b']].map(([px, py, c], i) => {
            const [sx, sy] = P(px as number, py as number, 20);
            return <g key={i}><circle cx={sx} cy={sy} r="4" fill={c as string} stroke={INK} strokeWidth="1" /><circle cx={sx - 1.3} cy={sy - 0.6} r=".7" fill={INK} /><circle cx={sx + 1.3} cy={sy - 0.6} r=".7" fill={INK} /></g>;
          })}
          <path d={`M${P(5.45, 4.6, 39)[0]} ${P(5.45, 4.6, 39)[1]} v8 m-3 4 l3 -4 l3 4`} stroke="#9aa6b2" strokeWidth="1.6" fill="none" />
        </g>
      )}
    </g>
  );
}

function Decor({ level }: { level: number }) {
  return (
    <g>
      {level >= 1 && <PottedPalm x={0.48} y={4.55} />}
      {level >= 1 && <PottedPalm x={5.5} y={1.95} small />}
      {level >= 3 && (
        <g>
          <Box x={1.2} y={5.7} w={0.7} d={0.7} h={14} c="#5a3020" top="#8a4a24" />
          <g transform={faceL(1.2, 6.4, 0)}><rect x="3" y="-10" width="9" height="5" rx="1" fill="#ffc53d" stroke={INK} strokeWidth=".8" /></g>
          <g transform={`translate(${P(1.55, 6.05, 14)[0] - 20} ${P(1.55, 6.05, 14)[1] - 44})`}><g className="statue">
            <circle cx="20" cy="22" r="26" fill="url(#r-glow)" />
            <Mascot outfit="classic" size={40} style={{ filter: 'sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.08) drop-shadow(0 0 3px #ffd36b)' }} />
          </g></g>
        </g>
      )}
    </g>
  );
}

function Jukebox() {
  const [sx, sy] = P(0.6, 0.62, 30);
  return (
    <g>
      <Box x={0.2} y={0.22} w={0.8} d={0.7} h={30} c="#8b2a1f" />
      <g transform={faceL(0.2, 0.92, 30)}>
        <path d="M0 0 C0 -14 17.6 -14 17.6 0Z" fill="#e2382b" stroke={INK} strokeWidth="1.6" />
        <path d="M3 0 C3 -9 14.6 -9 14.6 0" fill="none" stroke="#ffc53d" strokeWidth="2" className="neon-flicker" />
        <path d="M6 0 C6 -5 11.6 -5 11.6 0" fill="none" stroke="#45a046" strokeWidth="2" />
      </g>
      <g transform={faceL(0.2, 0.92, 0)}>
        <rect x="3" y="-24" width="11.6" height="10" rx="2" fill="#ffe08a" stroke={INK} strokeWidth="1" />
        <path d="M4 -8 h10 M4 -5 h10" stroke="#ffc53d" strokeWidth="1.4" />
      </g>
      <g className="notes">
        <text x={sx + 10} y={sy - 18} fontSize="12" fill="#fff4dd" stroke={INK} strokeWidth=".6">♪</text>
        <text x={sx - 6} y={sy - 26} fontSize="10" fill="#fff4dd" stroke={INK} strokeWidth=".6">♫</text>
      </g>
    </g>
  );
}

function Leaf({ a, len, w = 7 }: { a: number; len: number; w?: number }) {
  const r = (a * Math.PI) / 180;
  const ex = Math.cos(r) * len, ey = Math.sin(r) * len * 0.75 + len * 0.18;
  const nx = -Math.sin(r) * w, ny = Math.cos(r) * w;
  const mx = ex * 0.5, my = ey * 0.5 - len * 0.22;
  return (
    <g>
      <path d={`M0 0 Q${mx + nx} ${my + ny} ${ex} ${ey} Q${mx - nx} ${my - ny} 0 0Z`} fill="#2f8a35" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M0 0 Q${mx - nx * 0.6} ${my - ny * 0.6} ${ex} ${ey} Q${mx} ${my} 0 0Z`} fill="#5cbf4a" />
      <path d={`M0 0 Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#1f5f24" strokeWidth="1" />
    </g>
  );
}

function PottedPalm({ x, y, small }: { x: number; y: number; small?: boolean }) {
  const s = small ? 0.8 : 1;
  const [sx, sy] = P(x, y, 15 * s);
  return (
    <g>
      <Box x={x - 0.22} y={y - 0.22} w={0.44} d={0.44} h={13 * s} c="#c0603a" />
      <Box x={x - 0.26} y={y - 0.26} z={12 * s} w={0.52} d={0.52} h={3} c="#d9764a" shadow={false} />
      <g transform={`translate(${sx} ${sy}) scale(${s})`}><g className="sway">
        {[200, 240, 280, 320, 0, 160, 120].map((a, i) => <Leaf key={a} a={a} len={i % 2 ? 22 : 18} />)}
      </g></g>
    </g>
  );
}

function Patio({ level, animated }: { level: number; animated: boolean }) {
  if (level === 0)
    return (
      <g>
        {[[7.5, 1.5], [8.3, 3.2]].map(([x, y], i) => {
          const [sx, sy] = P(x, y);
          return <g key={i}><ellipse cx={sx} cy={sy} rx="8" ry="3.5" fill="rgba(43,22,15,.2)" /><path d={`M${sx - 7} ${sy} L${sx} ${sy - 18} L${sx + 7} ${sy}Z`} fill="#ff9a1a" stroke={INK} strokeWidth="1.6" /><path d={`M${sx - 4} ${sy - 7} h8`} stroke="#fff" strokeWidth="2.4" /></g>;
        })}
        <polygon points={pts(P(6.7, 0.6), P(9, 0.6), P(9, 4.4), P(6.7, 4.4))} fill="none" stroke="#c9a06a" strokeDasharray="4 4" strokeWidth="1.6" />
      </g>
    );
  const spots: [number, number][] = level === 1 ? [[7.5, 1.5], [7.7, 3.6]] : [[7.3, 1.3], [8.6, 2.5], [7.45, 3.9]];
  const deck: ReactNode[] = [];
  for (let x = 0; x < 6; x++) for (let y = 0; y < 9; y++) {
    const x0 = 6.5 + x * 0.48, y0 = 0.25 + y * 0.5;
    deck.push(<polygon key={`${x}-${y}`} points={pts(P(x0, y0), P(x0 + 0.48, y0), P(x0 + 0.48, y0 + 0.5), P(x0, y0 + 0.5))} fill={(x + y) % 2 ? '#d98a5a' : '#c9784a'} stroke="rgba(43,22,15,.18)" strokeWidth=".7" />);
  }
  return (
    <g>
      {deck}
      <polygon points={pts(P(6.5, 0.25), P(9.38, 0.25), P(9.38, 4.75), P(6.5, 4.75))} fill="none" stroke={INK} strokeWidth="2" />
      {level >= 3 && <StringLights />}
      {spots.map(([x, y], i) => (
        <g key={i}>
          <Chair x={x - 0.17} y={y - 0.72} c="#fff4dd" />
          {i < 2 && <Customer x={x} y={y - 0.52} z={11} seat shirt={['#ff9a1a', '#3fa34d', '#8b4fd1'][i]} animated={animated} n={i + 9} />}
          <RoundTable x={x} y={y} r={14} />
          {level >= 2 && <Umbrella x={x} y={y} />}
        </g>
      ))}
      {level >= 3 && <PottedPalm x={9.1} y={0.6} />}
      {level >= 3 && <PottedPalm x={9.1} y={4.5} />}
    </g>
  );
}

function Umbrella({ x, y }: { x: number; y: number }) {
  const [sx, sy] = P(x, y, 44);
  return (
    <g>
      <line x1={P(x, y, 12)[0]} y1={P(x, y, 12)[1]} x2={sx} y2={sy} stroke={INK} strokeWidth="2" />
      <path d={`M${sx - 26} ${sy + 8} Q${sx} ${sy - 18} ${sx + 26} ${sy + 8} Z`} fill="#e2382b" stroke={INK} strokeWidth="1.6" />
      {[-1, 1].map((d) => <path key={d} d={`M${sx} ${sy - 5} Q${sx + d * 10} ${sy - 2} ${sx + d * 13} ${sy + 8}`} fill="#fff4dd" stroke={INK} strokeWidth="1" />)}
      <path d={`M${sx - 4} ${sy - 5} Q${sx} ${sy} ${sx + 4} ${sy - 5} L${sx + 4} ${sy + 8} Q${sx} ${sy + 4} ${sx - 4} ${sy + 8}Z`} fill="#fff4dd" stroke={INK} strokeWidth="1" />
    </g>
  );
}

function StringLights() {
  const a = P(6.5, 0.2, 60), b = P(9.4, 0.2, 52), c = P(9.4, 4.8, 52), d = P(6.5, 4.8, 60);
  const bulbs = (p: V, q: V) => Array.from({ length: 7 }).map((_, i) => {
    const k = (i + 0.5) / 7;
    const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k + Math.sin(k * Math.PI) * 8;
    return <circle key={i} cx={x} cy={y} r="2.6" fill="#ffe08a" className="bulb" style={{ animationDelay: `${i * 0.2}s` }} />;
  });
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 16} ${b[0]} ${b[1]} M${d[0]} ${d[1]} Q${(d[0] + c[0]) / 2} ${(d[1] + c[1]) / 2 + 16} ${c[0]} ${c[1]}`} stroke={INK} strokeWidth="1" fill="none" />
      {bulbs(a, b)}{bulbs(d, c)}
    </g>
  );
}

function RoofSign({ level }: { level: number }) {
  const [x, y] = P(0, 0, 96);
  if (level === 0)
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-50" y="-30" width="100" height="24" rx="3" fill="#c9a06a" stroke={INK} strokeWidth="2" />
        <text x="0" y="-12" textAnchor="middle" fontFamily="Lilita One" fontSize="14" fill="#7a3a1a">DOUGHBRIK'S</text>
        <path d="M-30 -6 V4 M30 -6 V4" stroke={INK} strokeWidth="3" />
      </g>
    );
  const w = level >= 2 ? 178 : 140;
  const h = w * (335 / 441);
  const bulbs = level >= 2 ? 22 : 14;
  return (
    <g transform={`translate(${x} ${y})`}>
      {level >= 2 && (
        <g opacity=".5">
          <path d="M-60 0 L-150 -230 L-110 -240 Z" fill="#fff6c8" />
          <path d="M60 0 L150 -230 L110 -240 Z" fill="#fff6c8" />
        </g>
      )}
      <path d={`M${-w * 0.28} -8 V6 M${w * 0.28} -8 V6`} stroke={INK} strokeWidth="4" />
      <rect x={-w * 0.36} y="-10" width={w * 0.72} height="6" rx="3" fill="#7a3a1a" stroke={INK} strokeWidth="1.5" />
      <image href={BRAND.logo} x={-w / 2} y={-h - 8} width={w} height={h} />
      {Array.from({ length: bulbs }).map((_, i) => {
        const px = -w * 0.42 + (i / (bulbs - 1)) * w * 0.84;
        return <circle key={i} cx={px} cy="-7" r="2.6" fill="#ffe08a" stroke={INK} strokeWidth=".6" className="bulb" style={{ animationDelay: `${(i % 4) * 0.15}s` }} />;
      })}
    </g>
  );
}

// ------------------------------------------------------------------ people
const HAIR = ['#2b160f', '#8a5a37', '#e0b050', '#c0502a', '#4a3a6a'];
const SKIN = ['#ffe3c6', '#f0c39a', '#c98a5a', '#8a5a37'];
const PANTS = ['#3a3550', '#2f4a6a', '#5a3a2a', '#2b2b33'];

type HatKind = 'cap' | 'paper' | 'gold' | 'toque' | undefined;

/** a chibi figure: origin at the feet (or the seat when seated). n picks hair/skin variety. */
function Person({ shirt, n = 0, hat, seat, walk, apron, tray }: { shirt: string; n?: number; hat?: HatKind; seat?: boolean; walk?: boolean; apron?: boolean; tray?: boolean }) {
  const hair = HAIR[n % HAIR.length], skin = SKIN[(n * 3 + 1) % SKIN.length], pants = PANTS[n % PANTS.length];
  const hip = seat ? -1 : -11;
  const neck = hip - 12;
  const hy = neck - 7;
  const style = n % 4;
  return (
    <g className={walk ? 'walker' : seat ? 'eater' : undefined}>
      {!seat && <ellipse cx="0" cy="0" rx="8" ry="3" fill="rgba(43,22,15,.22)" />}
      {!seat && (
        <g className={walk ? 'legs' : undefined}>
          <rect x="-4.6" y={hip} width="4" height="10" rx="1.8" fill={pants} stroke={INK} strokeWidth="1.2" />
          <rect x="0.6" y={hip} width="4" height="10" rx="1.8" fill={pants} stroke={INK} strokeWidth="1.2" />
          <ellipse cx="-2.8" cy="-0.6" rx="3" ry="1.7" fill="#2b2b33" />
          <ellipse cx="2.8" cy="-0.6" rx="3" ry="1.7" fill="#2b2b33" />
        </g>
      )}
      {/* torso */}
      <path d={`M-6.5 ${hip} C-7 ${hip - 7} -5.5 ${neck} 0 ${neck - 0.5} C5.5 ${neck} 7 ${hip - 7} 6.5 ${hip} Z`} fill={shirt} stroke={INK} strokeWidth="1.3" />
      <path d={`M1.5 ${neck} C5 ${neck + 1} 6.6 ${hip - 6} 6.5 ${hip} L2 ${hip}Z`} fill="rgba(0,0,0,.16)" />
      {apron && <path d={`M-3.8 ${neck + 3} h7.6 v${hip - neck - 3} h-7.6z`} fill="#fff8ec" stroke={INK} strokeWidth=".9" />}
      {/* arms */}
      <ellipse cx="-7" cy={neck + 5} rx="2.2" ry="4.4" fill={shirt} stroke={INK} strokeWidth="1.1" transform={`rotate(12 -7 ${neck + 5})`} />
      <ellipse cx="7" cy={neck + 5} rx="2.2" ry="4.4" fill={shirt} stroke={INK} strokeWidth="1.1" transform={`rotate(-12 7 ${neck + 5})`} />
      <circle cx="-7.8" cy={neck + 9.2} r="1.8" fill={skin} stroke={INK} strokeWidth=".9" />
      <circle cx="7.8" cy={neck + 9.2} r="1.8" fill={skin} stroke={INK} strokeWidth=".9" />
      {tray && <g><ellipse cx="10" cy={neck + 1} rx="9" ry="3" fill="#c9d3dc" stroke={INK} strokeWidth="1" /><ellipse cx="10" cy={neck - 0.5} rx="6" ry="2.2" fill="#ffc847" stroke={INK} strokeWidth=".8" /></g>}
      {/* head */}
      {style === 2 && !hat && <circle cx="0" cy={hy - 7.5} r="3.4" fill={hair} stroke={INK} strokeWidth="1.1" />}
      <circle cx="0" cy={hy} r="7.4" fill={skin} stroke={INK} strokeWidth="1.3" />
      {!hat && (
        style === 1
          ? <path d={`M-7.6 ${hy + 2} C-8.6 ${hy - 9} 8.6 ${hy - 9} 7.6 ${hy + 2} C6 ${hy - 2} 3 ${hy - 4} 0 ${hy - 3.6} C-3 ${hy - 4} -6 ${hy - 2} -7.6 ${hy + 2}Z`} fill={hair} stroke={INK} strokeWidth="1.1" />
          : style === 3
            ? <path d={`M-7.8 ${hy + 5} C-9.5 ${hy - 10} 9.5 ${hy - 10} 7.8 ${hy + 5} L6.4 ${hy + 5} C6.4 ${hy - 1} 4 ${hy - 3.4} 0 ${hy - 3.4} C-4 ${hy - 3.4} -6.4 ${hy - 1} -6.4 ${hy + 5}Z`} fill={hair} stroke={INK} strokeWidth="1.1" />
            : <path d={`M-7.4 ${hy - 1} C-7 ${hy - 9} 7 ${hy - 9} 7.4 ${hy - 1} C4 ${hy - 3.8} -2 ${hy - 4.4} -7.4 ${hy - 1}Z`} fill={hair} stroke={INK} strokeWidth="1.1" />
      )}
      {hat === 'cap' && <g><path d={`M-7.4 ${hy - 1.5} C-7.4 ${hy - 10} 7.4 ${hy - 10} 7.4 ${hy - 1.5}Z`} fill="#e2382b" stroke={INK} strokeWidth="1.1" /><path d={`M2 ${hy - 2.6} C6 ${hy - 4} 11 ${hy - 3.2} 11.6 ${hy - 1.4} C8 ${hy - 0.4} 4 ${hy - 1} 2 ${hy - 1.2}Z`} fill="#b8231b" stroke={INK} strokeWidth="1" /></g>}
      {hat === 'paper' && <path d={`M-7.6 ${hy - 2} L-5 ${hy - 9} L5 ${hy - 9} L7.6 ${hy - 2}Z`} fill="#fff" stroke={INK} strokeWidth="1.1" />}
      {hat === 'gold' && <g><path d={`M-7.4 ${hy - 1.5} C-7.4 ${hy - 10} 7.4 ${hy - 10} 7.4 ${hy - 1.5}Z`} fill="#ffc53d" stroke={INK} strokeWidth="1.1" /><path d={`M0 ${hy - 8.2} l1.2 2.4 2.6.3 -1.9 1.8.5 2.6 -2.4 -1.3 -2.4 1.3.5 -2.6 -1.9 -1.8 2.6 -.3z`} fill="#e2382b" /></g>}
      {hat === 'toque' && <g><rect x="-6" y={hy - 8} width="12" height="5" fill="#fff" stroke={INK} strokeWidth="1.1" /><path d={`M-6.5 ${hy - 8} C-10 ${hy - 11} -6 ${hy - 17} -2 ${hy - 14} C0 ${hy - 18} 5 ${hy - 17} 4 ${hy - 13} C9 ${hy - 14} 9 ${hy - 9} 6.5 ${hy - 8}Z`} fill="#fff" stroke={INK} strokeWidth="1.1" /></g>}
      {/* face */}
      <ellipse cx="-2.6" cy={hy + 0.8} rx="1" ry="1.3" fill={INK} />
      <ellipse cx="2.6" cy={hy + 0.8} rx="1" ry="1.3" fill={INK} />
      <path d={`M-1.8 ${hy + 3.6} Q0 ${hy + 5.2} 1.8 ${hy + 3.6}`} fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="-4.6" cy={hy + 3.2} rx="1.5" ry=".9" fill="#ff8a8a" opacity=".6" />
      <ellipse cx="4.6" cy={hy + 3.2} rx="1.5" ry=".9" fill="#ff8a8a" opacity=".6" />
    </g>
  );
}

function Customer({ x, y, z = 0, shirt, seat, animated, n = 0 }: { x: number; y: number; z?: number; shirt: string; seat?: boolean; animated: boolean; n?: number }) {
  const [sx, sy] = P(x, y, z);
  return <g transform={`translate(${sx} ${sy})`} className={animated ? undefined : 'no-anim'}><Person shirt={shirt} seat={seat} n={n} /></g>;
}

const HATS: HatKind[] = [undefined, 'cap', 'paper', 'gold'];

function Staff({ x, y, color, level, chef, animated }: { x: number; y: number; color: string; level: number; chef?: boolean; animated: boolean }) {
  const [sx, sy] = P(x, y);
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <Person shirt={color} n={7} hat={chef && level >= 2 ? 'toque' : HATS[level]} apron />
      {chef && (
        <g className={animated ? 'toss' : undefined}>
          <ellipse cx="0" cy="-52" rx="11" ry="4" fill="#fff1d6" stroke={INK} strokeWidth="1.3" />
          <ellipse cx="-3" cy="-53" rx="4" ry="1.2" fill="#fff" />
        </g>
      )}
    </g>
  );
}

function Waiter({ color, level, animated }: { color: string; level: number; animated: boolean }) {
  const a = P(3.2, 1.9), b = P(3.2, 3.2), c = P(1.3, 3.4);
  return (
    <g>
      {animated && <animateMotion dur="9s" repeatCount="indefinite" path={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${b[0]} ${b[1]} Z`} />}
      <g transform={animated ? undefined : `translate(${a[0]} ${a[1]})`}>
        <Person shirt={color} n={5} walk={animated} hat={HATS[level] ?? 'paper'} apron tray />
      </g>
    </g>
  );
}

function Walkers({ count }: { count: number }) {
  const shirts = ['#3c8fd8', '#ff6aa8', '#3fa34d', '#ffc53d', '#8b4fd1', '#2fd6c8'];
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const y = 6.15 + (i % 3) * 0.35;
        const A = P(-7, y), B = P(12, y);
        const path = dir > 0 ? `M${A[0]} ${A[1]} L${B[0]} ${B[1]}` : `M${B[0]} ${B[1]} L${A[0]} ${A[1]}`;
        return (
          <g key={i}>
            <animateMotion dur={`${16 + i * 3}s`} begin={`-${i * 5.3}s`} repeatCount="indefinite" path={path} />
            <g transform={dir < 0 ? 'scale(-1 1)' : undefined}>
              <Person shirt={shirts[i % shirts.length]} walk n={i + 11} />
              {i % 3 === 0 && <g transform="translate(10 -18)"><rect x="-6" y="-3" width="12" height="4" rx="1" fill="#fff4dd" stroke={INK} strokeWidth="1" /><circle cx="0" cy="-1" r="1.2" fill="#e2382b" /></g>}
            </g>
          </g>
        );
      })}
    </g>
  );
}

function Car({ color }: { color: string }) {
  const A = P(-9, 9.6), B = P(14, 9.6);
  return (
    <g>
      <animateMotion dur="11s" repeatCount="indefinite" path={`M${A[0]} ${A[1]} L${B[0]} ${B[1]}`} begin="-4s" />
      <g transform="rotate(26.5)">
        <rect x="-26" y="-14" width="52" height="14" rx="6" fill={color} stroke={INK} strokeWidth="1.8" />
        <path d="M-12 -14 L-6 -24 L12 -24 L16 -14Z" fill="#bfe8ff" stroke={INK} strokeWidth="1.5" />
        <circle cx="-14" cy="0" r="6" fill="#222" stroke={INK} /><circle cx="14" cy="0" r="6" fill="#222" stroke={INK} />
        <circle cx="-14" cy="0" r="2" fill="#ccc" /><circle cx="14" cy="0" r="2" fill="#ccc" />
        <rect x="-22" y="-11" width="10" height="3" fill="#fff" opacity=".5" />
      </g>
    </g>
  );
}

function Palm({ x, y, s }: { x: number; y: number; s: number }) {
  const [sx, sy] = P(x, y);
  const rings = [-16, -34, -52, -70, -88, -104];
  return (
    <g transform={`translate(${sx} ${sy}) scale(${s})`}>
      <ellipse cx="4" cy="0" rx="22" ry="7" fill="rgba(43,22,15,.22)" />
      <path d="M-6 0 C-2 -40 -9 -80 -2 -118 L5 -118 C0 -80 7 -40 6 0Z" fill="#a8743f" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M1 0 C3 -40 -3 -80 3 -118 L5 -118 C0 -80 7 -40 6 0Z" fill="#7a5028" />
      {rings.map((ry, i) => <path key={i} d={`M${-6 + i * 0.3} ${ry} q6 -4 ${11.5 - i * 0.4} 0`} fill="none" stroke="#5a3a1e" strokeWidth="1.6" />)}
      <g transform="translate(1 -120)"><g className="sway">
        {[200, 235, 270, 305, 340, 15, 160].map((a, i) => <Leaf key={a} a={a} len={i % 2 ? 50 : 42} w={13} />)}
        <circle cx="-3" cy="5" r="5" fill="#7a4a2a" stroke={INK} strokeWidth="1.5" /><circle cx="5" cy="6" r="5" fill="#6a3f22" stroke={INK} strokeWidth="1.5" />
      </g></g>
    </g>
  );
}

/** Stand-alone city skyline art used on the world map */
export function CityBackdrop({ city }: { city: CityId }) {
  const pal = cityById(city).palette;
  const id = `sky-${city}`;
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="city-backdrop">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky[0]} />
          <stop offset=".55" stopColor={pal.sky[1]} />
          <stop offset="1" stopColor={pal.sky[2]} />
        </linearGradient>
        <filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <Backdrop city={city} sky={id} />
    </svg>
  );
}

/**
 * The isometric Doughbrik's diorama. Every upgrade level changes what is drawn,
 * so the restaurant visibly evolves as the player builds.
 */
import { memo, type ReactNode } from 'react';
import type { CityId } from '../game/levels';
import { cityById } from '../game/catalog';
import { Mascot } from './Mascot';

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

function Box({ x, y, z = 0, w, d, h, c, top, sw = 1.6 }: { x: number; y: number; z?: number; w: number; d: number; h: number; c: string; top?: string; sw?: number }) {
  return (
    <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
      <polygon points={pts(P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h))} fill={shade(c, 0.86)} />
      <polygon points={pts(P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h))} fill={shade(c, 0.7)} />
      <polygon points={pts(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h))} fill={top ?? shade(c, 1.12)} />
    </g>
  );
}

function Ellipse({ x, y, z = 0, rx, ry, ...rest }: { x: number; y: number; z?: number; rx: number; ry?: number } & React.SVGProps<SVGEllipseElement>) {
  const [sx, sy] = P(x, y, z);
  return <ellipse cx={sx} cy={sy} rx={rx} ry={ry ?? rx / 2} stroke={INK} strokeWidth={1.6} {...rest} />;
}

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
  const uni = ['#9a8f86', '#e2382b', '#1f4d3a', '#e0900f'][lv('uniform')];
  const seated = Math.min(6, 1 + Math.floor(rating / 3));

  return (
    <svg viewBox={viewBox ?? "35 -130 335 650"} className={`restaurant ${still ? 'still' : ''}`} preserveAspectRatio="xMidYMid slice">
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

      {/* the platform */}
      <polygon points={pts(P(0, 0, -6), P(6, 0, -6), P(6, 5, -6), P(0, 5, -6))} fill="#7a3a1a" />
      <polygon points={pts(P(0, 5), P(6, 5), P(6, 5, -7), P(0, 5, -7))} fill="#c06a3a" stroke={INK} strokeWidth="1.6" />
      <polygon points={pts(P(6, 0), P(6, 5), P(6, 5, -7), P(6, 0, -7))} fill="#9a4a24" stroke={INK} strokeWidth="1.6" />
      {/* floor */}
      {item('floor', <Floor level={lv('floor')} />)}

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
      {!only && lv('seating') > 0 && <Waiter color={uni} animated={!still} />}

      {/* --- outside --- */}
      {item('patio', <Patio level={lv('patio')} animated={!still} />)}
      {item('roof', <RoofSign level={lv('roof')} />)}

      {/* passers-by */}
      {!still && !only && <Walkers count={2 + Math.min(4, Math.floor(rating / 4))} />}
      {!still && !only && <Car color={pal.accent} />}

      {/* foreground palms */}
      {!only && <Palm x={-3.4} y={6.6} s={1.15} />}
      {!only && <Palm x={9.6} y={5.6} s={0.95} />}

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

// ------------------------------------------------------------------ floor + walls
function Floor({ level }: { level: number }) {
  const poly = pts(P(0, 0), P(6, 0), P(6, 5), P(0, 5));
  if (level === 0)
    return (
      <g>
        <polygon points={poly} fill="#b8aa98" stroke={INK} strokeWidth="1.6" />
        {[[1.5, 2, 3, 2.5], [4, 3.5, 4.8, 4.2], [2, 4, 2.6, 4.6]].map(([a, b, c, d], i) => (
          <polyline key={i} points={pts(P(a, b), P((a + c) / 2 + 0.2, (b + d) / 2), P(c, d))} fill="none" stroke="#8a7d6c" strokeWidth="1.2" />
        ))}
        <Ellipse x={3.2} y={2.8} rx={16} fill="#a1937f" stroke="none" />
      </g>
    );
  const tiles: ReactNode[] = [];
  for (let x = 0; x < 12; x++) for (let y = 0; y < 10; y++) {
    if ((x + y) % 2) continue;
    tiles.push(<polygon key={`${x}-${y}`} points={pts(P(x / 2, y / 2), P(x / 2 + 0.5, y / 2), P(x / 2 + 0.5, y / 2 + 0.5), P(x / 2, y / 2 + 0.5))} fill="#e2382b" />);
  }
  return (
    <g>
      <polygon points={poly} fill="#fff4dd" />
      {tiles}
      {level >= 2 && (
        <g opacity=".35">
          <polygon points={pts(P(1, 0.5), P(1.6, 0.5), P(3.6, 4.5), P(3, 4.5))} fill="#fff" />
          <polygon points={pts(P(3.4, 0.5), P(3.7, 0.5), P(5.7, 4.5), P(5.4, 4.5))} fill="#fff" />
        </g>
      )}
      <polygon points={poly} fill="none" stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

function Walls({ level, signLevel }: { level: number; signLevel: number }) {
  const H = 96;
  const wallC = level === 0 ? '#e6d6bd' : '#fff1d6';
  return (
    <g>
      {/* left back wall */}
      <polygon points={pts(P(0, 0), P(0, 5), P(0, 5, H), P(0, 0, H))} fill={shade(wallC, 0.93)} stroke={INK} strokeWidth="1.6" />
      {/* right back wall */}
      <polygon points={pts(P(0, 0), P(6, 0), P(6, 0, H), P(0, 0, H))} fill={wallC} stroke={INK} strokeWidth="1.6" />
      {/* left wall decoration — window looking onto the boulevard */}
      <g transform="matrix(1 -.5 0 1 90 223)">
        {level >= 1 && <rect x="0" y="-34" width="110" height="34" fill={level >= 2 ? 'url(#r-tiles)' : '#e2382b'} />}
        {level >= 1 && <rect x="0" y="-36" width="110" height="4" fill="#7a3a1a" />}
        {level === 0 && <path d="M14 -60 l6 10 -4 8 M80 -30 l8 6" stroke="#b9a68a" strokeWidth="1.5" fill="none" />}
        <rect x="18" y="-84" width="70" height="40" rx="3" fill="url(#r-window)" stroke={INK} strokeWidth="2" />
        <rect x="18" y="-84" width="70" height="40" rx="3" fill="none" stroke="#fff4dd" strokeWidth="1.5" transform="translate(2 2) scale(.96)" />
        <path d="M53 -84 V-44 M18 -64 H88" stroke="#fff4dd" strokeWidth="2.5" />
        <path d="M24 -80 L36 -48" stroke="#fff" strokeWidth="3" opacity=".4" />
        {/* striped awning trim */}
        {Array.from({ length: 11 }).map((_, i) => (
          <path key={i} d={`M${i * 10} -96 h10 v8 a5 5 0 0 1 -10 0z`} fill={i % 2 ? '#fff4dd' : '#e2382b'} stroke={INK} strokeWidth="1" />
        ))}
      </g>
      {/* right wall decoration */}
      <g transform="matrix(1 .5 0 1 200 168)">
        {level >= 1 && <rect x="0" y="-34" width="132" height="34" fill={level >= 2 ? 'url(#r-tiles)' : '#e2382b'} />}
        {level >= 1 && <rect x="0" y="-36" width="132" height="4" fill="#7a3a1a" />}
        {level === 0 && <path d="M40 -70 l5 8 -3 6 M100 -50 l6 5" stroke="#b9a68a" strokeWidth="1.5" fill="none" />}
        {/* menu board */}
        <rect x="16" y="-86" width="44" height="30" rx="3" fill="#1f4d3a" stroke="#7a3a1a" strokeWidth="3" />
        <text x="38" y="-74" textAnchor="middle" fontFamily="Lilita One" fontSize="7" fill="#fff4dd">MENU</text>
        <path d="M22 -68 h22 M22 -63 h28 M48 -68 h6 M54 -63 h2" stroke="#fff4dd" strokeWidth="1.5" opacity=".8" />
        {/* neon sign */}
        {signLevel >= 1 && (
          <g className="neon-flicker" filter="url(#neon)">
            <text x="98" y="-62" textAnchor="middle" fontFamily="Yellowtail" fontSize="19" fill="#ffd1e8" stroke="#ff3d8e" strokeWidth="1.2">Doughbrik's</text>
          </g>
        )}
        {signLevel >= 2 && (
          <g filter="url(#neon)" className="neon-flicker slow">
            <circle cx="98" cy="-84" r="10" fill="none" stroke="#ffd36b" strokeWidth="2" />
            <path d="M88 -86 C90 -96 106 -96 108 -86" stroke="#ff3d3d" strokeWidth="3" fill="none" />
            <path d="M93 -80 Q98 -76 103 -80" stroke="#ffd36b" strokeWidth="1.6" fill="none" />
          </g>
        )}
        {signLevel === 0 && (
          <g>
            <rect x="72" y="-80" width="52" height="18" rx="2" fill="#c9a06a" stroke={INK} strokeWidth="1.5" />
            <text x="98" y="-67" textAnchor="middle" fontFamily="Lilita One" fontSize="9" fill={INK}>PIZZA</text>
          </g>
        )}
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M${i * 9.43} -96 h9.43 v8 a4.7 4.7 0 0 1 -9.43 0z`} fill={i % 2 ? '#fff4dd' : '#e2382b'} stroke={INK} strokeWidth="1" />
        ))}
      </g>
      {/* wall cap */}
      <polygon points={pts(P(0, 5, H), P(0, 0, H), P(6, 0, H), P(6, -0.25, H), P(-0.25, -0.25, H), P(-0.25, 5, H))} fill="#7a3a1a" stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

// ------------------------------------------------------------------ furniture
function Oven({ level }: { level: number }) {
  if (level === 0)
    return (
      <g>
        <Box x={4.6} y={0.15} w={1} d={0.9} h={30} c="#9aa0a6" />
        <polygon points={pts(P(4.75, 1.05, 8), P(5.45, 1.05, 8), P(5.45, 1.05, 22), P(4.75, 1.05, 22))} fill="#3a3a40" stroke={INK} strokeWidth="1.2" />
        <polygon points={pts(P(4.85, 1.05, 11), P(5.35, 1.05, 11), P(5.35, 1.05, 19), P(4.85, 1.05, 19))} fill="#ff9a1a" opacity=".5" />
      </g>
    );
  if (level === 1)
    return (
      <g>
        <Box x={4.2} y={0.15} w={1.6} d={1.2} h={22} c="#c0603a" />
        <Box x={4.35} y={0.25} w={1.3} d={1} h={20} z={22} c="#d9764a" />
        <path d={`M${P(4.6, 1.25, 26)[0]} ${P(4.6, 1.25, 26)[1]} Q${P(5, 1.25, 40)[0]} ${P(5, 1.25, 40)[1] - 6} ${P(5.4, 1.25, 26)[0]} ${P(5.4, 1.25, 26)[1]} Z`} fill="url(#r-fire)" stroke={INK} strokeWidth="1.5" className="fire" />
        <Box x={4.85} y={0.4} w={0.3} d={0.3} h={40} z={42} c="#8a4a2a" />
      </g>
    );
  if (level === 2)
    return (
      <g>
        <Box x={4.0} y={0.1} w={1.9} d={1.5} h={20} c="#7a3a1a" />
        <Ellipse x={4.95} y={0.85} z={20} rx={34} ry={17} fill="#c96a3a" />
        <path d={`M${P(4.95, 0.85, 20)[0] - 34} ${P(4.95, 0.85, 20)[1]} A34 34 0 0 1 ${P(4.95, 0.85, 20)[0] + 34} ${P(4.95, 0.85, 20)[1]}`} fill="#d9764a" stroke={INK} strokeWidth="1.6" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${P(4.95, 0.85, 20)[0] - 30 + i * 18} ${P(4.95, 0.85, 20)[1] - 8 - (i % 2) * 4} q6 -4 12 0`} stroke="#9a4a24" strokeWidth="1.2" fill="none" />)}
        <path d={`M${P(4.95, 1.6, 22)[0] - 14} ${P(4.95, 1.6, 22)[1]} a14 14 0 0 1 28 0z`} fill="url(#r-fire)" stroke={INK} strokeWidth="1.5" className="fire" />
        <Box x={4.8} y={0.6} w={0.32} d={0.32} h={30} z={50} c="#5a5a62" />
        <circle cx={P(4.96, 0.76, 92)[0]} cy={P(4.96, 0.76, 92)[1]} r="6" fill="#fff" opacity=".4" className="smoke" />
      </g>
    );
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={3.9} y={0.1} z={i * 22} w={2} d={1.5} h={20} c="#3a3a44" top="#ffc53d" />
          <polygon points={pts(P(4.2, 1.6, i * 22 + 5), P(5.6, 1.6, i * 22 + 5), P(5.6, 1.6, i * 22 + 15), P(4.2, 1.6, i * 22 + 15))} fill="url(#r-fire)" stroke={INK} strokeWidth="1.2" className="fire" />
          <polygon points={pts(P(5.9, 0.1, i * 22 + 18), P(5.9, 1.6, i * 22 + 18), P(5.9, 1.6, i * 22 + 20), P(5.9, 0.1, i * 22 + 20))} fill="#ffc53d" stroke={INK} strokeWidth=".8" />
        </g>
      ))}
      <text x={P(4.9, 1.6, 70)[0]} y={P(4.9, 1.6, 70)[1] + 4} textAnchor="middle" fontFamily="Lilita One" fontSize="8" fill="#ffc53d" transform={`rotate(26 ${P(4.9, 1.6, 70)[0]} ${P(4.9, 1.6, 70)[1]})`}>★★★</text>
    </g>
  );
}

function Counter({ level }: { level: number }) {
  if (level === 0) return <Box x={1.4} y={0.15} w={2.2} d={0.8} h={20} c="#a8784a" />;
  if (level === 1)
    return (
      <g>
        <Box x={1.1} y={0.15} w={2.8} d={1} h={24} c="#e2382b" top="#f2e2c4" />
        <Ellipse x={1.8} y={0.6} z={24} rx={10} fill="#fff1d6" />
        <Ellipse x={2.7} y={0.6} z={24} rx={11} fill="#ffc847" />
        <Box x={3.2} y={0.3} z={24} w={0.5} d={0.4} h={10} c="#5a5a62" />
      </g>
    );
  return (
    <g>
      <Box x={0.9} y={0.15} w={3.1} d={1.1} h={26} c="#1f4d3a" top="#f4f0ea" />
      <polygon points={pts(P(0.9, 1.25, 20), P(4, 1.25, 20), P(4, 1.25, 23), P(0.9, 1.25, 23))} fill="#ffc53d" stroke={INK} strokeWidth=".8" />
      {/* glass pizza display */}
      <Box x={1.2} y={0.35} z={26} w={1.2} d={0.7} h={14} c="#bfe8ff" sw={1.2} />
      <Ellipse x={1.8} y={0.7} z={30} rx={10} fill="#ffc847" />
      <Ellipse x={2.95} y={0.6} z={26} rx={12} fill="#ffc847" />
      {[0, 1, 2].map((i) => <circle key={i} cx={P(2.95, 0.6, 26)[0] - 5 + i * 5} cy={P(2.95, 0.6, 26)[1] - 1 + (i % 2) * 2} r="2" fill="#d0352a" />)}
      <Box x={3.4} y={0.3} z={26} w={0.45} d={0.45} h={12} c="#e2382b" />
    </g>
  );
}

function Seating({ level, seated, animated }: { level: number; seated: number; animated: boolean }) {
  if (level === 0)
    return (
      <g>
        <Box x={2.6} y={3} w={0.8} d={0.8} h={14} c="#a8784a" />
        <Box x={2.2} y={3.9} w={0.4} d={0.4} h={8} c="#8a5a37" />
        <Customer x={2.4} y={4.1} seat shirt="#3c8fd8" animated={animated} />
      </g>
    );
  const tables: [number, number][] = level === 1 ? [[2, 2.8], [3.8, 3.6]] : level === 2 ? [[2.4, 2.6], [3.9, 3.7], [2.2, 4.1]] : [[2.3, 2.4], [3.9, 2.9], [2.1, 3.9], [3.8, 4.3]];
  const shirts = ['#3c8fd8', '#8b4fd1', '#3fa34d', '#ff9a1a', '#ff6aa8', '#2fd6c8'];
  let n = 0;
  return (
    <g>
      {level >= 2 && (
        <g>
          <Box x={0.15} y={1.4} w={0.6} d={2.8} h={12} c="#e2382b" />
          <Box x={0.15} y={1.4} w={0.2} d={2.8} h={30} c="#b8231b" />
          <Box x={0.9} y={2.3} w={0.7} d={1} h={16} c="#f4f0ea" />
          <Customer x={0.6} y={2.6} seat shirt="#ff6aa8" animated={animated} />
          <Customer x={0.6} y={3.4} seat shirt="#2fd6c8" animated={animated} />
        </g>
      )}
      {tables.map(([x, y], i) => {
        const show = n++ < seated;
        return (
          <g key={i}>
            <Box x={x - 0.15} y={y + 0.55} w={0.3} d={0.3} h={10} c={level >= 3 ? '#e2382b' : '#c0603a'} />
            <Box x={x - 0.05} y={y - 0.05} w={0.1} d={0.1} h={14} c="#5a5a62" />
            <Ellipse x={x} y={y} z={15} rx={17} fill={level >= 3 ? '#fff4dd' : '#c9a06a'} />
            {level >= 3 && <Ellipse x={x} y={y} z={15.5} rx={11} fill="none" stroke="#e2382b" strokeDasharray="3 3" strokeWidth="2" />}
            <Ellipse x={x + 0.05} y={y - 0.05} z={16} rx={7} fill="#ffc847" />
            {show && <Customer x={x + 0.1} y={y + 0.75} seat shirt={shirts[i % shirts.length]} animated={animated} />}
          </g>
        );
      })}
    </g>
  );
}

function Arcade({ level }: { level: number }) {
  if (level === 0) return null;
  const cab = (x: number, y: number, c: string, screen: string) => (
    <g>
      <Box x={x} y={y} w={0.6} d={0.6} h={44} c={c} />
      <polygon points={pts(P(x + 0.6, y + 0.08, 26), P(x + 0.6, y + 0.52, 26), P(x + 0.6, y + 0.52, 40), P(x + 0.6, y + 0.08, 40))} fill={screen} stroke={INK} strokeWidth="1" className="arcade-screen" />
      <polygon points={pts(P(x + 0.6, y + 0.05, 46), P(x + 0.6, y + 0.55, 46), P(x + 0.6, y + 0.55, 50), P(x + 0.6, y + 0.05, 50))} fill="#ffc53d" stroke={INK} strokeWidth="1" />
    </g>
  );
  return (
    <g>
      {cab(5.2, 2.9, '#8b4fd1', '#2fd6ff')}
      {level >= 2 && cab(5.2, 3.6, '#e2382b', '#7dff8a')}
      {level >= 2 && (
        <g>
          <Box x={5.1} y={4.3} w={0.7} d={0.6} h={20} c="#ffc53d" />
          <Box x={5.1} y={4.3} z={20} w={0.7} d={0.6} h={20} c="#bfe8ff" sw={1} />
          <circle cx={P(5.45, 4.6, 26)[0]} cy={P(5.45, 4.6, 26)[1]} r="4" fill="#ff6aa8" />
          <circle cx={P(5.35, 4.5, 26)[0] - 5} cy={P(5.35, 4.5, 26)[1]} r="3.5" fill="#ffc847" />
        </g>
      )}
    </g>
  );
}

function Decor({ level }: { level: number }) {
  return (
    <g>
      {level >= 1 && <PottedPalm x={0.45} y={4.5} />}
      {level >= 1 && <PottedPalm x={5.5} y={1.9} small />}
      {level >= 3 && (
        <g>
          <Box x={4.1} y={4.1} w={0.7} d={0.7} h={12} c="#7a3a1a" top="#ffc53d" />
          <g transform={`translate(${P(4.45, 4.45, 12)[0] - 18} ${P(4.45, 4.45, 12)[1] - 50})`} className="statue">
            <Mascot outfit="classic" size={36} style={{ filter: 'sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.05)' }} />
          </g>
        </g>
      )}
    </g>
  );
}

function Jukebox() {
  const [sx, sy] = P(0.6, 0.6, 30);
  return (
    <g>
      <Box x={0.2} y={0.2} w={0.8} d={0.7} h={34} c="#e2382b" />
      <path d={`M${sx - 10} ${sy + 2} a12 12 0 0 1 24 0`} fill="#ffc53d" stroke={INK} strokeWidth="1.4" className="neon-flicker" />
      <g className="notes">
        <text x={sx + 8} y={sy - 16} fontSize="12" fill="#fff4dd" stroke={INK} strokeWidth=".6">♪</text>
        <text x={sx - 8} y={sy - 24} fontSize="10" fill="#fff4dd" stroke={INK} strokeWidth=".6">♫</text>
      </g>
    </g>
  );
}

function PottedPalm({ x, y, small }: { x: number; y: number; small?: boolean }) {
  const [sx, sy] = P(x, y, small ? 18 : 22);
  const s = small ? 0.8 : 1;
  return (
    <g>
      <Box x={x - 0.22} y={y - 0.22} w={0.44} d={0.44} h={14 * s} c="#c0603a" />
      <g transform={`translate(${sx} ${sy}) scale(${s})`} className="sway">
        {[-70, -30, 10, 50, 90, 130, 170].map((a) => (
          <path key={a} d={`M0 0 q${Math.cos((a * Math.PI) / 180) * 12} -14 ${Math.cos((a * Math.PI) / 180) * 24} ${-Math.sin((a * Math.PI) / 180) * 10 + 4}`} stroke="#2a7a2f" strokeWidth="6" fill="none" strokeLinecap="round" />
        ))}
        {[-50, 30, 110].map((a) => (
          <path key={a} d={`M0 0 q${Math.cos((a * Math.PI) / 180) * 10} -16 ${Math.cos((a * Math.PI) / 180) * 20} ${-Math.sin((a * Math.PI) / 180) * 12}`} stroke="#45a046" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
}

function Patio({ level, animated }: { level: number; animated: boolean }) {
  if (level === 0)
    return (
      <g>
        {/* empty lot: cones */}
        {[[7.5, 1.5], [8.3, 3.2]].map(([x, y], i) => {
          const [sx, sy] = P(x, y);
          return <path key={i} d={`M${sx - 6} ${sy} L${sx} ${sy - 16} L${sx + 6} ${sy}Z`} fill="#ff9a1a" stroke={INK} strokeWidth="1.4" />;
        })}
        <polygon points={pts(P(6.7, 0.6), P(9, 0.6), P(9, 4.4), P(6.7, 4.4))} fill="none" stroke="#c9a06a" strokeDasharray="4 4" strokeWidth="1.5" />
      </g>
    );
  const spots: [number, number][] = level === 1 ? [[7.4, 1.4], [7.6, 3.6]] : [[7.3, 1.2], [8.6, 2.4], [7.4, 3.8]];
  return (
    <g>
      <polygon points={pts(P(6.5, 0.2), P(9.4, 0.2), P(9.4, 4.8), P(6.5, 4.8))} fill={level >= 3 ? '#c96a3a' : '#e8c79a'} stroke={INK} strokeWidth="1.2" opacity={level >= 3 ? 0.55 : 0.6} />
      {level >= 3 && <StringLights />}
      {spots.map(([x, y], i) => (
        <g key={i}>
          <Box x={x - 0.05} y={y - 0.05} w={0.1} d={0.1} h={12} c="#3a3a40" />
          <Ellipse x={x} y={y} z={12} rx={13} fill="#fff4dd" />
          <Box x={x + 0.35} y={y - 0.1} w={0.3} d={0.3} h={8} c="#e2382b" />
          {i < 2 && <Customer x={x + 0.55} y={y + 0.5} seat shirt={['#ff9a1a', '#3fa34d', '#8b4fd1'][i]} animated={animated} />}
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
  return (
    <g transform={`translate(${x} ${y})`}>
      {level >= 2 && (
        <g transform="translate(0 -40)">
          <circle cx="0" cy="-34" r="40" fill="#fff4dd" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="-34" r="34" fill="none" stroke="#e2382b" strokeWidth="4" />
          <g transform="translate(-34 -70)"><Mascot outfit="classic" size={68} /></g>
        </g>
      )}
      <rect x="-70" y="-44" width="140" height="40" rx="8" fill="#e2382b" stroke={INK} strokeWidth="2.5" />
      <rect x="-64" y="-38" width="128" height="28" rx="5" fill="#fff4dd" stroke={INK} strokeWidth="1.5" />
      <text x="0" y="-17" textAnchor="middle" fontFamily="Lilita One" fontSize="19" fill="#e2382b" stroke={INK} strokeWidth=".8">DOUGHBRIK'S</text>
      {Array.from({ length: 16 }).map((_, i) => {
        const t = i / 16;
        const px = t < 0.5 ? -66 + t * 2 * 132 : 66 - (t - 0.5) * 2 * 132;
        const py = t < 0.5 ? -42 : -6;
        return <circle key={i} cx={px} cy={py} r="2.4" fill="#ffe08a" stroke={INK} strokeWidth=".6" className="bulb" style={{ animationDelay: `${(i % 4) * 0.15}s` }} />;
      })}
      <path d="M-40 -4 V6 M40 -4 V6" stroke={INK} strokeWidth="3" />
      <rect x="-28" y="-4" width="56" height="12" rx="3" fill="#1f4d3a" stroke={INK} strokeWidth="1.5" />
      <text x="0" y="5" textAnchor="middle" fontFamily="Lilita One" fontSize="8" fill="#ffc53d">PIZZA · SINCE TODAY</text>
    </g>
  );
}

// ------------------------------------------------------------------ people
function Person({ shirt, hair = '#2b160f', skin = '#ffe3c6', hat, seat, walk }: { shirt: string; hair?: string; skin?: string; hat?: string; seat?: boolean; walk?: boolean }) {
  return (
    <g className={walk ? 'walker' : seat ? 'eater' : undefined}>
      {!seat && (
        <g className={walk ? 'legs' : undefined}>
          <path d="M-3 -8 L-4 0 M3 -8 L4 0" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      <rect x="-6" y={seat ? -18 : -22} width="12" height="15" rx="5" fill={shirt} stroke={INK} strokeWidth="1.4" />
      <circle cx="0" cy={seat ? -24 : -28} r="6" fill={skin} stroke={INK} strokeWidth="1.4" />
      <path d={`M-6 ${seat ? -25 : -29} a6 6 0 0 1 12 0 Z`} fill={hair} />
      {hat && <path d={`M-7 ${seat ? -27 : -31} h14 v-3 a7 4 0 0 0 -14 0z`} fill={hat} stroke={INK} strokeWidth="1" />}
    </g>
  );
}

function Customer({ x, y, shirt, seat, animated }: { x: number; y: number; shirt: string; seat?: boolean; animated: boolean }) {
  const [sx, sy] = P(x, y, seat ? 8 : 0);
  return <g transform={`translate(${sx} ${sy})`} className={animated ? undefined : 'no-anim'}><Person shirt={shirt} seat={seat} hair={['#2b160f', '#8a5a37', '#e0b050'][Math.round(x * 3) % 3]} skin={['#ffe3c6', '#d9a070', '#8a5a37'][Math.round(y * 5) % 3]} /></g>;
}

function Staff({ x, y, color, level, chef, animated }: { x: number; y: number; color: string; level: number; chef?: boolean; animated: boolean }) {
  const [sx, sy] = P(x, y);
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <Person shirt={color} hat={level >= 1 ? (level >= 3 ? '#ffc53d' : '#fff') : undefined} />
      <rect x="-5" y="-17" width="10" height="11" rx="2" fill="#fff" stroke={INK} strokeWidth="1" />
      {chef && (
        <g className={animated ? 'toss' : undefined}>
          <ellipse cx="0" cy="-42" rx="10" ry="3.5" fill="#fff1d6" stroke={INK} strokeWidth="1.2" />
        </g>
      )}
    </g>
  );
}

function Waiter({ color, animated }: { color: string; animated: boolean }) {
  const a = P(3.2, 1.9), b = P(3.2, 3.2), c = P(1.3, 3.4);
  return (
    <g>
      <g>
        {animated && <animateMotion dur="9s" repeatCount="indefinite" path={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${b[0]} ${b[1]} Z`} keyTimes="0;0.3;0.5;0.7;1" keyPoints="0;0.33;0.5;0.67;1" calcMode="linear" />}
        <g transform={animated ? undefined : `translate(${a[0]} ${a[1]})`}>
          <Person shirt={color} walk={animated} hat="#fff" />
          <ellipse cx="9" cy="-24" rx="9" ry="3" fill="#ffc847" stroke={INK} strokeWidth="1.2" />
        </g>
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
        const y = 6.2 + (i % 3) * 0.35;
        const A = P(-7, y), B = P(12, y);
        const path = dir > 0 ? `M${A[0]} ${A[1]} L${B[0]} ${B[1]}` : `M${B[0]} ${B[1]} L${A[0]} ${A[1]}`;
        return (
          <g key={i}>
            <animateMotion dur={`${16 + i * 3}s`} begin={`-${i * 5.3}s`} repeatCount="indefinite" path={path} />
            <g transform={dir < 0 ? 'scale(-1 1)' : undefined}>
              <Person shirt={shirts[i % shirts.length]} walk hair={['#2b160f', '#8a5a37', '#e0b050'][i % 3]} skin={['#ffe3c6', '#d9a070', '#8a5a37'][(i + 1) % 3]} />
              {i % 3 === 0 && <g transform="translate(8 -16)"><rect x="-6" y="-2" width="12" height="3" fill="#fff4dd" stroke={INK} strokeWidth="1" /><rect x="-6" y="-5" width="12" height="3" fill="#e2382b" stroke={INK} strokeWidth="1" /></g>}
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
  return (
    <g transform={`translate(${sx} ${sy}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="16" ry="6" fill="rgba(0,0,0,.2)" />
      <path d="M0 0 C4 -40 -6 -80 2 -120" stroke={INK} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M0 0 C4 -40 -6 -80 2 -120" stroke="#9a6a3a" strokeWidth="7" fill="none" strokeLinecap="round" />
      {[-20, -50, -80, -105].map((yy) => <path key={yy} d={`M-3 ${yy} l7 -3`} stroke="#6a4027" strokeWidth="2" />)}
      <g transform="translate(2 -120)" className="sway">
        {[-160, -120, -80, -40, 0, 30, -200].map((a) => {
          const r = (a * Math.PI) / 180;
          return <path key={a} d={`M0 0 q${Math.cos(r) * 22} ${Math.sin(r) * 22 - 14} ${Math.cos(r) * 46} ${Math.sin(r) * 30 + 6}`} stroke={INK} strokeWidth="12" fill="none" strokeLinecap="round" />;
        })}
        {[-160, -120, -80, -40, 0, 30, -200].map((a) => {
          const r = (a * Math.PI) / 180;
          return <path key={`g${a}`} d={`M0 0 q${Math.cos(r) * 22} ${Math.sin(r) * 22 - 14} ${Math.cos(r) * 46} ${Math.sin(r) * 30 + 6}`} stroke="#3f9a3a" strokeWidth="8" fill="none" strokeLinecap="round" />;
        })}
        <circle cx="-3" cy="4" r="5" fill="#7a4a2a" stroke={INK} strokeWidth="1.5" /><circle cx="5" cy="5" r="5" fill="#7a4a2a" stroke={INK} strokeWidth="1.5" />
      </g>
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

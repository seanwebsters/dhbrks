/**
 * Doughbrik — always rendered from the official mascot artwork (public/brand).
 * Outfits are layered on top of the real art in the artwork's own pixel space
 * (head image is 405 × 305: cap ≈ x75–372 / y5–145, eyes centred ≈ (193,188) & (280,188)).
 */
const INK = '#2b160f';
const RED = '#e2382b';

export const BRAND = { head: '/brand/mascot-head.webp', pizza: '/brand/mascot-pizza.webp', logo: '/brand/logo.webp' };

export type Mood = 'happy' | 'wow' | 'wink' | 'sad';

interface Props {
  outfit?: string;
  mood?: Mood;
  body?: boolean;
  size?: number;
  wave?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

// head viewBox keeps the old 216:200 footprint, with headroom above for tall hats
const HEAD_VB = '-20 -107 445 412';

export function Mascot({ outfit = 'classic', mood = 'happy', body = false, size = 120, wave = false, className, style }: Props) {
  if (body) return <Portrait outfit={outfit} size={size} wave={wave} className={className} style={style} />;
  return (
    <svg viewBox={HEAD_VB} width={size} height={size * (412 / 445)} className={className} style={{ overflow: 'visible', ...style }}>
      <Head outfit={outfit} mood={mood} />
    </svg>
  );
}

function Head({ outfit, mood }: { outfit: string; mood: Mood }) {
  return (
    <g>
      <image href={BRAND.head} x="0" y="0" width="405" height="305" style={mood === 'sad' ? { filter: 'saturate(.7) brightness(.95)' } : undefined} />
      <Outfit id={outfit} />
    </g>
  );
}

/** Framed full-body card. Classic uses the official "mascot with pizza box" art. */
function Portrait({ outfit, size, wave, className, style }: { outfit: string; size: number; wave: boolean; className?: string; style?: React.CSSProperties }) {
  const h = size * (340 / 230);
  const clip = `mp-${outfit}`;
  return (
    <svg viewBox="0 0 230 340" width={size} height={h} className={className} style={{ overflow: 'visible', ...style }}>
      <defs><clipPath id={clip}><rect x="4" y="30" width="222" height="306" rx="34" /></clipPath></defs>
      <rect x="4" y="30" width="222" height="306" rx="34" fill="#fff4dd" />
      <g clipPath={`url(#${clip})`}>
        <rect x="4" y="236" width="222" height="110" fill="#f7e3bd" />
        {outfit === 'classic' ? (
          <image href={BRAND.pizza} x="-14" y="38" width="250" height="320" preserveAspectRatio="xMinYMax meet" />
        ) : (
          <g>
            {/* shirt + apron under the real head */}
            <path d="M10 340 C14 270 50 246 115 246 C180 246 216 270 220 340Z" fill={RED} stroke={INK} strokeWidth="5" />
            <path d="M70 340 L74 262 L156 262 L160 340Z" fill="#fff8ec" stroke={INK} strokeWidth="4" />
            <circle cx="115" cy="300" r="20" fill={RED} stroke={INK} strokeWidth="4" />
            <text x="115" y="311" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="30" fill="#fff4dd">D</text>
            <g className={wave ? 'portrait-bob' : undefined}>
              <svg x="-6" y="20" width="242" height="224" viewBox={HEAD_VB} overflow="visible"><Head outfit={outfit} mood="happy" /></svg>
            </g>
          </g>
        )}
      </g>
      <rect x="4" y="30" width="222" height="306" rx="34" fill="none" stroke={INK} strokeWidth="6" />
    </svg>
  );
}

function Outfit({ id }: { id: string }) {
  const s = { stroke: INK, strokeWidth: 9, strokeLinejoin: 'round' as const };
  switch (id) {
    case 'chef':
      return (
        <g>
          <path d="M80 150 L92 70 L352 70 L366 150 Z" fill="#fff" {...s} />
          <path d="M92 76 C30 40 60 -70 140 -44 C150 -118 270 -118 284 -46 C372 -70 396 40 352 76 Z" fill="#fff" {...s} />
          <path d="M150 -10 C170 -40 214 -46 240 -30" fill="none" stroke="#e6ddd0" strokeWidth="12" strokeLinecap="round" />
          <rect x="88" y="104" width="272" height="16" fill={RED} />
        </g>
      );
    case 'tux':
      return (
        <g>
          <path d="M100 -100 L330 -100 L340 132 L90 132 Z" fill="#1b1b22" {...s} />
          <rect x="94" y="70" width="242" height="32" fill={RED} stroke={INK} strokeWidth="6" />
          <ellipse cx="215" cy="136" rx="180" ry="28" fill="#1b1b22" {...s} />
          <path d="M135 -80 L138 50" stroke="#4a4a58" strokeWidth="14" strokeLinecap="round" />
        </g>
      );
    case 'cowboy':
      return (
        <g>
          <path d="M95 120 C88 10 130 -40 175 -12 C195 -40 240 -40 258 -12 C305 -40 345 10 335 120 Z" fill="#c98a45" {...s} />
          <path d="M98 92 C175 76 260 76 334 92 L332 118 C260 104 175 104 98 118Z" fill={RED} stroke={INK} strokeWidth="6" />
          <path d="M215 80 l9 -18 9 18 19 3 -14 12 4 19 -18 -9 -18 9 4 -19 -14 -12z" fill="#ffd34a" stroke={INK} strokeWidth="3" />
          <path d="M5 110 C40 160 130 140 215 140 C300 140 390 160 425 110 C420 165 330 178 215 176 C100 178 10 165 5 110Z" fill="#a8672e" {...s} />
        </g>
      );
    case 'newsboy':
      return (
        <g>
          <path d="M62 150 C40 40 130 -6 225 0 C320 6 390 60 380 150 C300 130 140 130 62 150Z" fill="#6b6f7a" {...s} />
          <path d="M100 70 C170 30 280 30 350 70 M90 104 C170 74 280 74 362 104" fill="none" stroke="#545862" strokeWidth="7" />
          <path d="M240 140 C300 110 395 116 410 140 C396 164 300 160 240 154Z" fill="#545862" {...s} />
          <circle cx="225" cy="6" r="14" fill="#545862" stroke={INK} strokeWidth="6" />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <path d="M105 128 C100 30 150 -14 215 -14 C280 -14 330 30 325 128 Z" fill="#f8de95" {...s} />
          <path d="M106 96 C175 80 260 80 326 96 L325 122 C260 108 175 108 106 122Z" fill="#2fd6c8" stroke={INK} strokeWidth="6" />
          <ellipse cx="215" cy="138" rx="214" ry="40" fill="#f5d27a" {...s} />
          <ellipse cx="215" cy="132" rx="150" ry="18" fill="none" stroke="#d9b04a" strokeWidth="5" />
          {[0, 72, 144, 216, 288].map((a) => {
            const cx = 320 + 20 * Math.cos((a * Math.PI) / 180), cy = 86 + 20 * Math.sin((a * Math.PI) / 180);
            return <ellipse key={a} cx={cx} cy={cy} rx="15" ry="10" transform={`rotate(${a} ${cx} ${cy})`} fill="#ff6aa8" stroke={INK} strokeWidth="4" />;
          })}
          <circle cx="320" cy="86" r="10" fill="#ffd34a" stroke={INK} strokeWidth="4" />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <path d="M95 136 C80 -40 350 -40 335 136 Z" fill="#22222a" {...s} />
          <path d="M100 96 C170 82 260 82 332 96" stroke={RED} strokeWidth="20" fill="none" />
          <ellipse cx="215" cy="138" rx="168" ry="24" fill="#22222a" {...s} />
          <path d="M150 20 C175 -4 225 -10 250 0" stroke="#4a4a58" strokeWidth="12" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'headband':
      return (
        <g>
          <path d="M60 165 C40 60 120 0 220 4 C320 8 392 70 372 160 C340 126 316 150 296 120 C276 150 246 132 232 114 C214 140 186 130 170 112 C150 140 118 128 108 110 C96 140 76 140 60 165Z" fill="#141010" {...s} />
          <path d="M70 120 C160 90 290 90 372 116 L368 150 C290 126 160 126 74 156Z" fill="#fff" {...s} />
          <circle cx="222" cy="120" r="17" fill={RED} />
          <path d="M72 136 L18 104 M72 142 L14 156" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
          <path d="M72 136 L18 104 M72 142 L14 156" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity=".35" />
        </g>
      );
    case 'party':
      return (
        <g>
          <path d="M150 40 L205 -104 L268 34 Z" fill="#8b4fd1" {...s} />
          <path d="M168 0 L250 0 M186 -46 L230 -46" stroke="#ffd34a" strokeWidth="14" />
          <circle cx="205" cy="-104" r="18" fill="#ffd34a" stroke={INK} strokeWidth="7" />
          <ellipse cx="208" cy="38" rx="66" ry="14" fill="#ff6aa8" stroke={INK} strokeWidth="6" />
        </g>
      );
    case 'shades':
      return (
        <g>
          <path d="M150 168 C150 146 236 146 236 168 C236 216 150 222 150 168Z M246 166 C246 146 326 146 326 166 C326 212 246 216 246 166Z" fill="#1b1b22" stroke={INK} strokeWidth="7" />
          <path d="M236 166 L246 166 M150 166 L70 182" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M168 164 L196 160 M262 162 L290 158" stroke="#ff6aa8" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'neon':
      return (
        <g>
          <path d="M50 120 C150 92 300 92 392 116 L384 146 C300 124 150 124 56 150Z" fill="#2fd6ff" opacity=".85" stroke={INK} strokeWidth="7" style={{ filter: 'drop-shadow(0 0 8px #2fd6ff)' }} />
          <path d="M70 124 C160 104 290 104 380 122" stroke="#fff" strokeWidth="6" fill="none" />
        </g>
      );
    case 'crown':
      return <path d="M128 40 L118 -60 L170 -12 L215 -84 L260 -12 L312 -60 L302 40 Z" fill="#ffc53d" stroke={INK} strokeWidth="9" strokeLinejoin="round" />;
    case 'surfer':
      return (
        <g>
          {Array.from({ length: 10 }).map((_, i) => (
            <circle key={i} cx={95 + i * 26} cy={284 + Math.sin((i / 9) * Math.PI) * 14} r="17" fill={['#ff6aa8', '#ffd34a', '#2fd6c8'][i % 3]} stroke={INK} strokeWidth="5" />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Round avatar badge (HUD, map, leaderboards) framed on the mascot's face */
export function MascotBadge({ outfit, size = 52, bg = 'var(--cream)', border = true }: { outfit: string; size?: number; bg?: string; border?: boolean }) {
  return (
    <div style={{
      position: 'relative', width: size, height: size, borderRadius: '50%', background: bg, border: border ? '3px solid var(--ink)' : undefined,
      boxShadow: border ? 'inset 0 -4px 0 rgba(0,0,0,.12), 0 3px 0 rgba(0,0,0,.35)' : undefined, overflow: 'hidden', flex: '0 0 auto',
    }}>
      <Mascot outfit={outfit} size={size * 1.3} style={{ position: 'absolute', left: -size * 0.17, top: -size * 0.36 }} />
    </div>
  );
}

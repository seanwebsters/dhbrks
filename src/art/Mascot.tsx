/**
 * Doughbrik — the brand mascot, drawn as vector art after the brand reference:
 * retro rubber-hose style, red cap, black tufted hair, big pie-cut eyes, huge grin.
 */
const INK = '#2b160f';
const SKIN = '#ffe3c6';
const SKIN_SH = '#f3c49e';
const RED = '#e2382b';
const RED_D = '#b8231b';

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

export const BRAND = { head: '/brand/mascot-head.webp', pizza: '/brand/mascot-pizza.webp', logo: '/brand/logo.webp' };

export function Mascot({ outfit = 'classic', mood = 'happy', body = false, size = 120, wave = false, className, style }: Props) {
  // The classic look uses the official Doughbrik's mascot artwork.
  if (outfit === 'classic') {
    if (body) {
      const h = size * (340 / 230);
      return (
        <svg viewBox="0 0 230 340" width={size} height={h} className={className} style={{ overflow: 'visible', ...style }}>
          <defs><clipPath id="mp-clip"><rect x="4" y="30" width="222" height="306" rx="34" /></clipPath></defs>
          <rect x="4" y="30" width="222" height="306" rx="34" fill="#fff4dd" stroke={INK} strokeWidth="6" />
          <g clipPath="url(#mp-clip)">
            <rect x="4" y="230" width="222" height="110" fill="#f7e3bd" />
            <image href={BRAND.pizza} x="-14" y="38" width="250" height="320" preserveAspectRatio="xMinYMax meet" />
          </g>
          <rect x="4" y="30" width="222" height="306" rx="34" fill="none" stroke={INK} strokeWidth="6" />
        </svg>
      );
    }
    return (
      <svg viewBox="-104 -104 216 200" width={size} height={size * (200 / 216)} className={className} style={{ overflow: 'visible', ...style }}>
        <image href={BRAND.head} x="-104" y="-104" width="216" height="163" preserveAspectRatio="xMidYMax meet" />
      </svg>
    );
  }
  const vb = body ? '-110 -110 230 340' : '-104 -104 216 200';
  const h = body ? size * (340 / 230) : size * (200 / 216);
  const hasCap = ['classic', 'shades', 'surfer', 'neon', 'crown'].includes(outfit);
  return (
    <svg viewBox={vb} width={size} height={h} className={className} style={{ overflow: 'visible', ...style }}>
      {body && <Body outfit={outfit} wave={wave} />}
      {/* back hair */}
      <path d="M-46 -48 C-84 -46 -96 -16 -86 6 C-100 16 -94 40 -76 44 C-82 60 -64 72 -50 62 C-44 74 -28 72 -24 60 L-20 -10 Z" fill="#1a0f0b" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      {/* ear */}
      <ellipse cx="-50" cy="22" rx="15" ry="17" fill={SKIN} stroke={INK} strokeWidth="5" />
      <path d="M-54 16 C-46 18 -46 28 -52 30" fill="none" stroke={SKIN_SH} strokeWidth="4" strokeLinecap="round" />
      {/* face */}
      <path d="M-44 -6 C-50 34 -30 76 14 78 C58 80 82 52 80 18 C78 -14 60 -32 20 -34 C-18 -36 -40 -26 -44 -6Z" fill={SKIN} stroke={INK} strokeWidth="5" />
      <path d="M-36 30 C-30 58 -6 72 20 72" fill="none" stroke={SKIN_SH} strokeWidth="6" strokeLinecap="round" opacity=".7" />
      {/* front hair tufts under cap */}
      {hasCap && <path d="M-40 -22 C-30 -10 -18 -12 -14 -24 C-6 -12 6 -14 8 -26 L-20 -38 Z" fill="#1a0f0b" stroke={INK} strokeWidth="4" strokeLinejoin="round" />}
      {/* cheeks */}
      <ellipse cx="-14" cy="44" rx="11" ry="7" fill="#ff9c86" opacity=".55" />
      <ellipse cx="70" cy="42" rx="8" ry="6" fill="#ff9c86" opacity=".5" />
      <Eyes mood={mood} />
      {/* nose */}
      <ellipse cx="58" cy="32" rx="14" ry="12" fill={SKIN} stroke={INK} strokeWidth="5" />
      <ellipse cx="54" cy="27" rx="5" ry="3" fill="#fff" opacity=".7" />
      <Mouth mood={mood} />
      <Hat outfit={outfit} />
    </svg>
  );
}

function Eyes({ mood }: { mood: Mood }) {
  const brow = mood === 'sad' ? 'M-10 -18 Q2 -24 14 -14 M28 -14 Q40 -24 52 -18' : 'M-10 -16 Q2 -28 14 -18 M28 -18 Q40 -28 52 -16';
  return (
    <g>
      <path d={brow} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      {/* left eye */}
      <ellipse cx="2" cy="10" rx="14" ry={mood === 'wow' ? 21 : 19} fill="#fff" stroke={INK} strokeWidth="5" />
      <ellipse cx="7" cy="13" rx="8.5" ry="12.5" fill={INK} />
      <path d="M3 6 L9 3 L7 12 Z" fill="#fff" />
      {/* right eye */}
      {mood === 'wink' ? (
        <path d="M28 12 Q40 2 50 12" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="39" cy="8" rx="12" ry={mood === 'wow' ? 19 : 17} fill="#fff" stroke={INK} strokeWidth="5" />
          <ellipse cx="43" cy="11" rx="7.5" ry="11" fill={INK} />
          <path d="M40 5 L45 2 L44 10 Z" fill="#fff" />
        </>
      )}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'wow')
    return (
      <g>
        <ellipse cx="34" cy="58" rx="13" ry="12" fill="#8e1a12" stroke={INK} strokeWidth="5" />
        <ellipse cx="34" cy="63" rx="7" ry="4" fill="#ff7a6a" />
      </g>
    );
  if (mood === 'sad')
    return <path d="M16 62 Q34 50 54 60" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />;
  return (
    <g>
      <path d="M6 46 C16 76 56 78 70 46 C52 54 26 56 6 46Z" fill="#8e1a12" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M22 62 C30 72 50 72 56 60 C46 58 32 58 22 62Z" fill="#ff7a6a" />
      <path d="M10 50 C24 55 52 54 66 49 L64 53 C50 58 24 59 12 54Z" fill="#fff" opacity=".9" />
    </g>
  );
}

function Cap() {
  return (
    <g>
      <path d="M-54 -14 C-62 -66 -16 -94 28 -88 C66 -82 86 -54 80 -20 C40 -30 -10 -26 -54 -14Z" fill={RED} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M-40 -40 C-34 -66 -6 -80 22 -80" fill="none" stroke="#ff8a76" strokeWidth="7" strokeLinecap="round" opacity=".8" />
      <path d="M14 -86 C4 -66 2 -46 4 -28" fill="none" stroke={RED_D} strokeWidth="3.5" />
      <circle cx="16" cy="-88" r="6" fill={RED} stroke={INK} strokeWidth="4" />
      {/* brim */}
      <path d="M22 -28 C52 -44 100 -42 110 -24 C114 -12 96 -6 78 -12 C58 -18 40 -16 22 -10 Z" fill={RED_D} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M40 -30 C60 -36 86 -36 100 -28" fill="none" stroke="#ff6a55" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

function HairTop() {
  return <path d="M-52 -10 C-60 -50 -20 -70 20 -64 C56 -60 76 -40 74 -16 C60 -30 50 -22 40 -34 C30 -20 14 -28 6 -36 C-6 -22 -24 -30 -30 -38 C-36 -24 -46 -22 -52 -10Z" fill="#1a0f0b" stroke={INK} strokeWidth="5" strokeLinejoin="round" />;
}

function Hat({ outfit }: { outfit: string }) {
  switch (outfit) {
    case 'chef':
      return (
        <g>
          <HairTop />
          <path d="M-40 -30 L-36 -56 L60 -56 L62 -30 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-40 -56 C-70 -70 -50 -112 -18 -100 C-12 -128 36 -128 42 -100 C78 -112 92 -66 60 -56 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-20 -84 C-10 -96 6 -98 16 -92" fill="none" stroke="#e6ddd0" strokeWidth="5" strokeLinecap="round" />
          <rect x="-38" y="-48" width="98" height="8" fill={RED} />
        </g>
      );
    case 'tux':
      return (
        <g>
          <HairTop />
          <ellipse cx="10" cy="-34" rx="70" ry="12" fill="#1b1b22" stroke={INK} strokeWidth="5" />
          <path d="M-30 -36 L-26 -110 L48 -110 L52 -36 Z" fill="#1b1b22" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <rect x="-28" y="-56" width="78" height="14" fill={RED} stroke={INK} strokeWidth="3" />
          <path d="M-14 -100 L-12 -64" stroke="#4a4a58" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'cowboy':
      return (
        <g>
          <HairTop />
          <path d="M-84 -30 C-70 -14 -30 -24 10 -26 C50 -26 90 -16 104 -32 C100 -10 60 -4 10 -6 C-40 -6 -80 -8 -84 -30Z" fill="#a8672e" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-40 -26 C-44 -70 -20 -92 -2 -78 C8 -92 30 -92 40 -78 C58 -92 74 -62 62 -26 Z" fill="#c98a45" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-38 -38 C0 -46 30 -46 62 -38 L60 -28 C30 -34 0 -34 -38 -28Z" fill={RED} stroke={INK} strokeWidth="3" />
          <path d="M8 -36 l4 -8 4 8 8 1 -6 5 2 8 -8 -4 -8 4 2 -8 -6 -5z" fill="#ffd34a" stroke={INK} strokeWidth="1.5" />
        </g>
      );
    case 'newsboy':
      return (
        <g>
          <HairTop />
          <path d="M-56 -14 C-66 -60 -10 -80 34 -72 C70 -66 84 -40 80 -18 C40 -28 -12 -26 -56 -14Z" fill="#6b6f7a" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-40 -40 C-20 -56 20 -60 60 -48 M-30 -54 C0 -66 30 -64 56 -56" fill="none" stroke="#545862" strokeWidth="3" />
          <path d="M24 -26 C54 -36 88 -30 92 -18 C80 -10 50 -14 24 -12Z" fill="#545862" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="14" cy="-72" r="6" fill="#545862" stroke={INK} strokeWidth="3" />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <HairTop />
          <ellipse cx="12" cy="-28" rx="96" ry="22" fill="#f5d27a" stroke={INK} strokeWidth="5" />
          <path d="M-36 -30 C-40 -70 0 -84 22 -82 C50 -80 66 -60 62 -30 Z" fill="#f8de95" stroke={INK} strokeWidth="5" />
          <path d="M-38 -38 C0 -46 30 -46 64 -38 L62 -30 C30 -36 0 -36 -38 -30Z" fill="#2fd6c8" stroke={INK} strokeWidth="3" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={70 + 9 * Math.cos((a * Math.PI) / 180)} cy={-42 + 9 * Math.sin((a * Math.PI) / 180)} rx="7" ry="5" transform={`rotate(${a} ${70 + 9 * Math.cos((a * Math.PI) / 180)} ${-42 + 9 * Math.sin((a * Math.PI) / 180)})`} fill="#ff6aa8" stroke={INK} strokeWidth="2" />
          ))}
          <circle cx="70" cy="-42" r="5" fill="#ffd34a" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <HairTop />
          <ellipse cx="12" cy="-30" rx="64" ry="12" fill="#22222a" stroke={INK} strokeWidth="5" />
          <path d="M-34 -32 C-40 -86 64 -86 58 -32 Z" fill="#22222a" stroke={INK} strokeWidth="5" />
          <path d="M-32 -42 C0 -48 30 -48 56 -42" stroke={RED} strokeWidth="7" fill="none" />
          <path d="M-14 -66 C-4 -76 14 -78 24 -74" stroke="#4a4a58" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'headband':
      return (
        <g>
          <HairTop />
          <path d="M-50 -16 C-10 -32 40 -32 78 -18 L76 -4 C40 -18 -10 -18 -48 -2Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="16" cy="-17" r="7" fill={RED} />
          <path d="M-50 -10 L-74 -24 M-50 -8 L-76 -4" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
          <path d="M-50 -10 L-74 -24 M-50 -8 L-76 -4" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity=".4" />
        </g>
      );
    case 'party':
      return (
        <g>
          <HairTop />
          <path d="M-20 -50 L22 -128 L58 -46 Z" fill="#8b4fd1" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M-8 -72 L46 -70 M4 -96 L36 -94" stroke="#ffd34a" strokeWidth="7" />
          <circle cx="22" cy="-130" r="10" fill="#ffd34a" stroke={INK} strokeWidth="4" />
          <ellipse cx="18" cy="-48" rx="40" ry="8" fill="#ff6aa8" stroke={INK} strokeWidth="4" />
        </g>
      );
    default:
      return (
        <g>
          <Cap />
          {outfit === 'shades' && (
            <g>
              <path d="M-16 0 C-18 -12 18 -12 18 0 C18 20 -16 22 -16 0Z M26 -2 C24 -12 56 -12 56 -2 C56 16 26 18 26 -2Z" fill="#1b1b22" stroke={INK} strokeWidth="4" />
              <path d="M18 -2 L26 -2 M-16 -2 L-46 6" stroke={INK} strokeWidth="5" />
              <path d="M-8 -4 L4 -6 M32 -6 L44 -7" stroke="#ff6aa8" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
          {outfit === 'neon' && (
            <g>
              <path d="M-30 -14 C4 -24 50 -24 86 -10 L80 2 C46 -10 4 -10 -28 -2Z" fill="#2fd6ff" opacity=".85" stroke={INK} strokeWidth="4" />
              <path d="M-24 -10 C10 -18 46 -18 80 -6" stroke="#fff" strokeWidth="3" fill="none" />
            </g>
          )}
          {outfit === 'crown' && (
            <path d="M-26 -78 L-30 -118 L-8 -96 L12 -126 L30 -96 L52 -116 L48 -78 Z" fill="#ffc53d" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          )}
          {outfit === 'surfer' && (
            <g>
              {Array.from({ length: 9 }).map((_, i) => (
                <circle key={i} cx={-36 + i * 13} cy={84 + Math.sin(i / 8 * Math.PI) * 8} r="9" fill={['#ff6aa8', '#ffd34a', '#2fd6c8'][i % 3]} stroke={INK} strokeWidth="3" />
              ))}
            </g>
          )}
        </g>
      );
  }
}

function Body({ outfit, wave }: { outfit: string; wave: boolean }) {
  return (
    <g>
      {/* legs */}
      <path d="M-14 180 L-18 210 M26 180 L30 210" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M-40 206 C-40 194 -4 194 -2 206 C-2 216 -40 218 -40 206Z M18 206 C18 194 56 194 56 206 C56 218 18 216 18 206Z" fill="#1b1b22" stroke={INK} strokeWidth="4" />
      {/* torso */}
      <path d="M-40 84 C-50 120 -44 170 -30 186 C0 196 40 196 60 186 C74 168 76 120 64 84 C40 70 -20 70 -40 84Z" fill={RED} stroke={INK} strokeWidth="5" />
      {/* apron */}
      <path d="M-24 104 L48 104 C54 140 52 170 46 190 C20 196 -4 196 -22 190 C-28 170 -30 140 -24 104Z" fill="#fff8ec" stroke={INK} strokeWidth="4.5" />
      <path d="M-24 104 L-36 82 M48 104 L58 82" stroke="#fff8ec" strokeWidth="6" />
      <circle cx="12" cy="142" r="17" fill={RED} stroke={INK} strokeWidth="4" />
      <text x="12" y="151" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="26" fill="#fff4dd">D</text>
      {outfit === 'tux' && <path d="M0 86 L12 94 L24 86 L24 102 L12 94 L0 102Z" fill="#1b1b22" stroke={INK} strokeWidth="3" />}
      {/* left arm (down, holding hip) */}
      <path d="M-40 96 C-66 110 -66 140 -46 150" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
      <path d="M-40 96 C-66 110 -66 140 -46 150" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" />
      <circle cx="-44" cy="152" r="13" fill="#fff" stroke={INK} strokeWidth="4.5" />
      {/* right arm — waving */}
      <g className={wave ? 'mascot-wave' : undefined} style={{ transformOrigin: '62px 96px' }}>
        <path d="M62 96 C90 86 100 60 96 34" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <path d="M62 96 C90 86 100 60 96 34" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" />
        <path d="M84 30 C80 14 90 4 100 10 C104 2 116 4 114 16 C122 16 124 28 116 34 C112 44 92 46 84 30Z" fill="#fff" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M96 20 L98 32 M106 20 L106 32" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Round HUD badge used for the player avatar */
export function MascotBadge({ outfit, size = 52 }: { outfit: string; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: 'var(--cream)', border: '3px solid var(--ink)',
      boxShadow: 'inset 0 -4px 0 var(--cream-3), 0 3px 0 rgba(0,0,0,.35)', overflow: 'hidden', display: 'grid', placeItems: 'center',
    }}>
      <Mascot outfit={outfit} size={size * 1.02} style={{ marginTop: outfit === 'classic' ? size * 0.2 : size * 0.12 }} />
    </div>
  );
}

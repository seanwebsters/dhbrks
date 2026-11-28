import { useMemo } from 'react';
import { mulberry32 } from '../game/engine';

const INK = '#2b160f';
const SAUCE: Record<string, string> = { red: '#d8361f', white: '#f6ead2', pesto: '#5c9a32', bbq: '#7a2b14' };

export interface PizzaProps {
  sauce?: string;
  cheese?: string;
  crust?: string;
  toppings?: string[];
  size?: number;
  seed?: number;
  id?: string;
  spin?: boolean;
}

export function Pizza({ sauce = 'red', cheese = 'mozz', crust = 'classic', toppings = [], size = 160, seed = 7, id = 'pz', spin = false }: PizzaProps) {
  const uid = `${id}-${seed}`;
  const items = useMemo(() => scatter(toppings, seed), [toppings, seed]);
  const crustW = crust === 'thin' ? 4 : crust === 'deep' ? 9 : 6.5;
  const crustCol = crust === 'deep' ? '#c9792d' : crust === 'thin' ? '#f0c27c' : '#e9a85a';
  return (
    <svg viewBox="-52 -52 104 104" width={size} height={size} style={{ overflow: 'visible' }} className={spin ? 'pizza-spin' : undefined}>
      <defs>
        <radialGradient id={`cr-${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffd58e" />
          <stop offset=".7" stopColor={crustCol} />
          <stop offset="1" stopColor="#a8591f" />
        </radialGradient>
        <radialGradient id={`ch-${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="1" stopColor="#ffc847" />
        </radialGradient>
      </defs>
      <ellipse cx="2" cy="5" rx="48" ry="47" fill="rgba(0,0,0,.28)" />
      <circle r="47" fill={`url(#cr-${uid})`} stroke={INK} strokeWidth="2.6" />
      {/* char spots on crust */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + seed;
        return <ellipse key={i} cx={Math.cos(a) * 44} cy={Math.sin(a) * 44} rx="2.4" ry="1.4" fill="#7a3a12" opacity=".55" transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 44} ${Math.sin(a) * 44})`} />;
      })}
      <circle r={47 - crustW} fill={SAUCE[sauce] ?? SAUCE.red} stroke="#8a2a10" strokeWidth="1" />
      {cheese !== 'none' && (
        <path d={cheesePath(47 - crustW - 2.5, seed, cheese === 'extra' ? 1.1 : 1)} fill={`url(#ch-${uid})`} opacity={cheese === 'vegan' ? 0.85 : 1} />
      )}
      {cheese === 'extra' && Array.from({ length: 7 }).map((_, i) => {
        const r = mulberry32(seed + i * 9);
        const a = r() * Math.PI * 2, d = r() * 30;
        return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} rx="6" ry="4.5" fill="#fff8d8" opacity=".9" />;
      })}
      {items.map((it, i) => <Topping key={i} {...it} />)}
      <path d="M-32 -30 A44 44 0 0 1 4 -44" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".5" />
    </svg>
  );
}

function cheesePath(R: number, seed: number, k: number) {
  const r = mulberry32(seed * 3 + 1);
  const pts: string[] = [];
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = Math.min(R, (R - 6 + r() * 6) * k);
    pts.push(`${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`);
  }
  return `M${pts.join(' Q')}Z`.replace(/Q/g, ' L');
}

interface Placed { t: string; x: number; y: number; rot: number; s: number }

function scatter(toppings: string[], seed: number): Placed[] {
  const r = mulberry32(seed);
  const out: Placed[] = [];
  const uniq = toppings.filter((t, i) => toppings.indexOf(t) === i);
  const per = uniq.length <= 1 ? 13 : uniq.length <= 3 ? 8 : 6;
  // drizzles go on top, last
  const solids = uniq.filter((t) => t !== 'honey' && t !== 'arugula' && t !== 'basil');
  const leafy = uniq.filter((t) => t === 'arugula' || t === 'basil');
  [...solids, ...leafy].forEach((t) => {
    const count = t === 'garlic' ? per + 2 : t === 'olive' ? per + 1 : per;
    for (let i = 0; i < count; i++) {
      let best: Placed | null = null;
      for (let tries = 0; tries < 14; tries++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * 32;
        const cand = { t, x: Math.cos(a) * d, y: Math.sin(a) * d, rot: r() * 360, s: 0.85 + r() * 0.3 };
        const near = out.some((o) => (o.x - cand.x) ** 2 + (o.y - cand.y) ** 2 < 70);
        best = cand;
        if (!near) break;
      }
      out.push(best!);
    }
  });
  if (uniq.includes('honey')) out.push({ t: 'honey', x: 0, y: 0, rot: seed * 37, s: 1 });
  return out;
}

function Topping({ t, x, y, rot, s }: Placed) {
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s.toFixed(2)})`;
  switch (t) {
    case 'pepperoni':
      return (
        <g transform={tr}>
          <circle r="7" fill="#c8301f" stroke="#7d140c" strokeWidth="1.3" />
          <circle cx="-2" cy="-1" r="1.2" fill="#8e1a10" /><circle cx="2" cy="2" r="1" fill="#8e1a10" />
          <path d="M-4 -4 A6 6 0 0 1 2 -6" stroke="#ff8a6a" strokeWidth="1.3" fill="none" />
        </g>
      );
    case 'mushroom':
      return (
        <g transform={tr}>
          <path d="M-7 0 C-7 -7 7 -7 7 0Z" fill="#d9b48a" stroke="#7a4a2a" strokeWidth="1.2" />
          <path d="M-2.5 0 H2.5 L2 5 H-2Z" fill="#f2e1c6" stroke="#7a4a2a" strokeWidth="1.2" />
        </g>
      );
    case 'basil':
      return (
        <g transform={tr}>
          <path d="M-7 3 C-8 -4 0 -8 7 -5 C6 2 0 6 -7 3Z" fill="#3d9a34" stroke="#1d5a1e" strokeWidth="1.2" />
          <path d="M-7 3 C-2 0 2 -2 7 -5" stroke="#8ee05b" strokeWidth="1" fill="none" />
        </g>
      );
    case 'tomato':
      return (
        <g transform={tr}>
          <circle r="6.5" fill="#ff5a3a" stroke="#9c1610" strokeWidth="1.3" />
          <circle r="3.6" fill="#ffb09a" opacity=".6" />
          {[0, 120, 240].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 3} cy={Math.sin(a / 57.3) * 3} r="1" fill="#ffe08a" />)}
        </g>
      );
    case 'mozz':
      return <ellipse transform={tr} rx="7" ry="5.5" fill="#fffaf0" stroke="#e0d2b4" strokeWidth="1" />;
    case 'olive':
      return (
        <g transform={tr}>
          <circle r="3.8" fill="none" stroke="#1d1d22" strokeWidth="2.6" />
        </g>
      );
    case 'pepper':
      return <path transform={tr} d="M-7 0 C-6 -6 6 -6 7 0" fill="none" stroke="#3fa33a" strokeWidth="2.8" strokeLinecap="round" />;
    case 'onion':
      return <path transform={tr} d="M-6 2 C-5 -6 5 -6 6 2" fill="none" stroke="#a6367a" strokeWidth="2.2" strokeLinecap="round" />;
    case 'jalapeno':
      return (
        <g transform={tr}>
          <circle r="4.5" fill="#4aa83a" stroke="#1d5a1e" strokeWidth="1.3" />
          <circle r="2" fill="#d9f0b0" />
        </g>
      );
    case 'pineapple':
      return <path transform={tr} d="M-5 -4 L5 -4 L3 5 L-3 5Z" fill="#ffd84a" stroke="#c99a10" strokeWidth="1.2" strokeLinejoin="round" />;
    case 'sausage':
      return (
        <g transform={tr}>
          <path d="M-5 -3 C-6 -7 2 -7 5 -4 C8 0 4 6 0 5 C-6 6 -7 1 -5 -3Z" fill="#9a4a2a" stroke="#5a2410" strokeWidth="1.2" />
          <circle cx="-1" cy="-1" r="1" fill="#e8c09a" />
        </g>
      );
    case 'arugula':
      return <path transform={tr} d="M-8 0 C-5 -3 -3 2 0 -1 C3 -4 5 1 8 -2" fill="none" stroke="#2f8a2f" strokeWidth="2.4" strokeLinecap="round" />;
    case 'garlic':
      return <ellipse transform={tr} rx="2.6" ry="1.8" fill="#fff6d8" stroke="#c9b48a" strokeWidth=".8" />;
    case 'honey':
      return (
        <path transform={`rotate(${rot})`} d="M-30 -14 C-16 -24 -6 6 8 -6 C20 -16 26 4 32 -4 M-26 12 C-12 2 0 24 14 12 C22 6 26 18 30 14 M-14 -30 C-4 -20 4 -32 14 -26"
          fill="none" stroke="#ffb21e" strokeWidth="2.6" strokeLinecap="round" opacity=".95" />
      );
    default:
      return null;
  }
}

export function ToppingIcon({ t, size = 34 }: { t: string; size?: number }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} style={{ overflow: 'visible' }}>
      {t === 'honey'
        ? <path d="M-8 -4 C-4 -8 0 2 4 -2 C7 -5 8 1 9 -1 M-8 4 C-4 0 0 8 4 4" fill="none" stroke="#ffb21e" strokeWidth="2.6" strokeLinecap="round" />
        : <Topping t={t} x={0} y={0} rot={0} s={1.3} />}
    </svg>
  );
}

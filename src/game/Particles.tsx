import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { N } from './engine';

export interface ParticleApi { burst: (c: number, r: number, kind: number, n?: number) => void }

const COLORS: string[][] = [
  ['#e2382b', '#ff7a5c', '#8f1712'],
  ['#ffffff', '#f7efdd', '#e6d4b0'],
  ['#ff4a3a', '#ffb09a', '#3e9b35'],
  ['#5cc24a', '#8ee05b', '#1d6a25'],
  ['#c9976a', '#f4dcb6', '#8a5a37'],
  ['#ffc53d', '#ffe27a', '#d0352a'],
  ['#ffffff'],
  ['#e9c48c', '#c99a5c', '#e2382b'],
  ['#c8261c', '#ff7a5c'],
];

interface P { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; spark: boolean }

export const Particles = forwardRef<ParticleApi>(function Particles(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const parts = useRef<P[]>([]);
  const raf = useRef(0);
  const size = useRef({ w: 300, h: 300, dpr: 1 });

  useEffect(() => {
    const el = canvas.current!;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size.current = { w: r.width, h: r.height, dpr };
      el.width = r.width * dpr;
      el.height = r.height * dpr;
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);

  const loop = () => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d')!;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const list = parts.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life++;
      p.vy += p.spark ? 0.05 : 0.35;
      p.vx *= 0.97;
      p.x += p.vx;
      p.y += p.vy;
      const k = 1 - p.life / p.max;
      if (k <= 0) { list.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, k * 1.5);
      ctx.fillStyle = p.color;
      if (p.spark) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 0.15);
        const s = p.size * k;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.3, -s * 0.3); ctx.lineTo(s, 0); ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.3, s * 0.3); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + k * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (list.length) raf.current = requestAnimationFrame(loop);
    else raf.current = 0;
  };

  useImperativeHandle(ref, () => ({
    burst(c, r, kind, n = 7) {
      const { w } = size.current;
      const cell = w / N;
      const cx = (c + 0.5) * cell, cy = (r + 0.5) * cell;
      const cols = COLORS[kind] ?? COLORS[6];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 2 + Math.random() * 4;
        parts.current.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5, life: 0, max: 28 + Math.random() * 18, size: cell * (0.06 + Math.random() * 0.07), color: cols[i % cols.length], spark: false });
      }
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2;
        parts.current.push({ x: cx, y: cy, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5 - 1, life: 0, max: 26, size: cell * 0.16, color: '#fff6c8', spark: true });
      }
      if (parts.current.length > 600) parts.current.splice(0, parts.current.length - 600);
      if (!raf.current) raf.current = requestAnimationFrame(loop);
    },
  }));

  return <canvas ref={canvas} className="particles" />;
});

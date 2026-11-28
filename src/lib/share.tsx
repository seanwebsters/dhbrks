import type { ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { BRAND, Mascot } from '../art/Mascot';
import { Pizza } from '../art/Pizza';
import { toast } from '../ui/kit';

/** Render a React SVG element to an <img> we can paint onto a canvas */
async function svgImage(el: ReactElement, w: number, h: number): Promise<HTMLImageElement> {
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() => root.render(el));
  const svg = host.querySelector('svg')!;
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));
  // inline brand artwork so it survives the data-URL round trip
  await Promise.all([...svg.querySelectorAll('image')].map(async (im) => {
    const href = im.getAttribute('href');
    if (!href || href.startsWith('data:')) return;
    const blob = await (await fetch(href)).blob();
    const data: string = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(blob); });
    im.setAttribute('href', data);
  }));
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
  root.unmount();
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

async function loadImg(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

async function drawLogo(ctx: CanvasRenderingContext2D, W: number, y: number, w: number) {
  const logo = await loadImg(BRAND.logo);
  const h = (w * logo.height) / logo.width;
  ctx.drawImage(logo, (W - w) / 2, y, w, h);
  return h;
}

async function fonts() {
  try { await Promise.all([document.fonts.load('60px "Lilita One"'), document.fonts.load('60px "Yellowtail"'), document.fonts.load('600 30px "Fredoka"')]); } catch { /* fine */ }
}

function frame(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.fillStyle = '#e2382b';
  ctx.fillRect(0, 0, W, H);
  const s = 30;
  for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
    if (((x + y) / s) % 2 === 0 && (y < 60 || y > H - 90)) { ctx.fillStyle = '#fff4dd'; ctx.fillRect(x, y, s, s); }
  }
  ctx.fillStyle = '#2b160f';
  roundRect(ctx, 34, 84, W - 68, H - 190, 40); ctx.fill();
  ctx.fillStyle = '#fff4dd';
  roundRect(ctx, 40, 90, W - 80, H - 202, 36); ctx.fill();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function stroked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill = '#fff4dd', font = 'Lilita One') {
  ctx.font = `${size}px "${font}"`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 6;
  ctx.strokeStyle = '#2b160f';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, on: boolean) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = on ? '#ffc53d' : '#cdb79c';
  ctx.fill();
  ctx.lineWidth = r * 0.14;
  ctx.strokeStyle = '#2b160f';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

async function deliver(canvas: HTMLCanvasElement, filename: string, text: string) {
  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/png'));
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    if (nav.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], title: "Doughbrik's Pizza: The Game", text });
      return;
    }
  } catch { /* user cancelled or unsupported — fall through to download */ }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Card saved — share it anywhere!');
}

export async function shareLevelCard(o: { level: number; mode: string; stars: number; score: number; outfit: string }) {
  await fonts();
  const W = 720, H = 1000;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  frame(ctx, W, H);
  await drawLogo(ctx, W, 96, 215);
  const title = o.mode === 'rush' ? 'PIZZA RUSH' : o.mode === 'daily' ? 'DAILY CHALLENGE' : o.mode === 'event' ? 'CREATOR COLLAB' : `LEVEL ${o.level}`;
  stroked(ctx, title, W / 2, 345, 58, '#ffc53d');
  if (o.mode !== 'rush') [0, 1, 2].forEach((i) => drawStar(ctx, W / 2 + (i - 1) * 120, i === 1 ? 420 : 440, i === 1 ? 54 : 44, i < o.stars));
  if (o.outfit === 'classic') {
    const m = await loadImg(BRAND.pizza);
    const h = 330, w = (h * m.width) / m.height;
    ctx.drawImage(m, W / 2 - w / 2, 495, w, h);
  } else {
    const m = await svgImage(<Mascot outfit={o.outfit} body wave size={230} />, 230, 340);
    ctx.drawImage(m, W / 2 - 115, 490, 230, 340);
  }
  stroked(ctx, o.score.toLocaleString(), W / 2, 885, 70, '#fff4dd');
  ctx.fillStyle = '#e2382b'; roundRect(ctx, W / 2 - 220, H - 74, 440, 52, 26); ctx.fill();
  ctx.font = '600 30px "Fredoka"'; ctx.fillStyle = '#fff4dd'; ctx.textAlign = 'center';
  ctx.fillText('Can you beat my score?', W / 2, H - 38);
  await deliver(c, `doughbriks-${o.mode}-${o.level}.png`, `I scored ${o.score.toLocaleString()} in Doughbrik's Pizza: The Game! Can you beat it?`);
}

export async function sharePizzaCard(o: { name: string; sauce: string; crust: string; cheese: string; toppings: string[]; seed: number; rarity?: string; stats?: [string, number][] }) {
  await fonts();
  const W = 720, H = 1000;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  frame(ctx, W, H);
  ctx.fillStyle = '#1f4d3a';
  roundRect(ctx, 90, 260, W - 180, 420, 30); ctx.fill();
  await drawLogo(ctx, W, 96, 190);
  const img = await svgImage(<Pizza sauce={o.sauce} crust={o.crust} cheese={o.cheese} toppings={o.toppings} seed={o.seed} size={380} id="share" />, 380, 380);
  ctx.drawImage(img, W / 2 - 190, 280, 380, 380);
  ctx.font = '62px "Yellowtail"'; ctx.fillStyle = '#b8231b'; ctx.textAlign = 'center';
  ctx.fillText(o.name.slice(0, 22), W / 2, 740);
  if (o.rarity) stroked(ctx, o.rarity.toUpperCase(), W / 2, 790, 32, '#ffc53d');
  ctx.font = '600 26px "Fredoka"'; ctx.fillStyle = '#2b160f';
  const tops = o.toppings.join(' · ');
  ctx.fillText(tops.length > 48 ? tops.slice(0, 46) + '…' : tops, W / 2, 836);
  (o.stats ?? []).forEach(([label, v], i) => {
    const x = 150 + i * 210;
    ctx.font = '24px "Lilita One"'; ctx.fillStyle = '#7a5a34'; ctx.fillText(label.toUpperCase(), x, 880);
    for (let k = 0; k < 5; k++) { ctx.fillStyle = k < v ? '#e2382b' : '#e9cc98'; roundRect(ctx, x - 62 + k * 26, 890, 20, 12, 5); ctx.fill(); }
  });
  ctx.fillStyle = '#e2382b'; roundRect(ctx, 40, H - 74, W - 80, 52, 26); ctx.fill();
  ctx.font = '600 28px "Fredoka"'; ctx.fillStyle = '#fff4dd';
  ctx.fillText('Design yours in Doughbrik\'s Pizza: The Game', W / 2, H - 38);
  await deliver(c, `doughbriks-${o.name.replace(/\W+/g, '-').toLowerCase() || 'pizza'}.png`, `Check out my pizza "${o.name}" from Doughbrik's Pizza Lab!`);
}

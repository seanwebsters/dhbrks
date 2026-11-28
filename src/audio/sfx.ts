/** Synthesised sound effects + a light retro music loop — no audio files needed. */
import { useGame } from '../state/store';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.12;
    musicGain.connect(master);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const soundOn = () => useGame.getState().settings.sound;

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, slideTo?: number, delay = 0, dest?: AudioNode) {
  const a = ac();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest ?? master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol = 0.3, filter = 1200, delay = 0) {
  const a = ac();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filter;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760];

export const sfx = {
  tap() { if (soundOn()) tone(660, 0.06, 'triangle', 0.15, 880); },
  swap() { if (soundOn()) tone(420, 0.09, 'triangle', 0.18, 620); },
  bad() { if (!soundOn()) return; tone(220, 0.12, 'square', 0.08, 160); tone(200, 0.14, 'square', 0.06, 150, 0.1); },
  match(combo: number) {
    if (!soundOn()) return;
    const f = SCALE[Math.min(SCALE.length - 1, combo)];
    tone(f, 0.16, 'triangle', 0.22);
    tone(f * 1.5, 0.12, 'sine', 0.1, undefined, 0.03);
    noise(0.05, 0.08, 3000);
  },
  special() { if (!soundOn()) return; tone(300, 0.25, 'sawtooth', 0.08, 1200); tone(900, 0.2, 'triangle', 0.12, 1800, 0.05); },
  cut() { if (!soundOn()) return; noise(0.25, 0.18, 5000); tone(1400, 0.22, 'sawtooth', 0.05, 300); },
  boom() { if (!soundOn()) return; noise(0.45, 0.4, 700); tone(120, 0.4, 'sine', 0.35, 40); },
  zap() { if (!soundOn()) return; for (let i = 0; i < 6; i++) tone(800 + i * 180, 0.08, 'square', 0.05, undefined, i * 0.04); },
  whoosh() { if (!soundOn()) return; noise(0.3, 0.12, 2400); tone(500, 0.3, 'sine', 0.08, 1400); },
  box() { if (!soundOn()) return; noise(0.12, 0.25, 900); tone(180, 0.1, 'square', 0.06, 120); },
  coin() { if (!soundOn()) return; tone(1318.5, 0.08, 'square', 0.07); tone(1760, 0.18, 'square', 0.07, undefined, 0.07); },
  star(i = 0) { if (!soundOn()) return; tone(SCALE[3 + i * 2], 0.35, 'triangle', 0.22); tone(SCALE[5 + i * 2], 0.3, 'sine', 0.12, undefined, 0.05); },
  win() {
    if (!soundOn()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.3, 'triangle', 0.22, undefined, i * 0.11));
    tone(1318.5, 0.6, 'triangle', 0.2, undefined, 0.48);
  },
  lose() { if (!soundOn()) return; [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, 0.35, 'triangle', 0.18, undefined, i * 0.18)); },
  build() {
    if (!soundOn()) return;
    noise(0.1, 0.3, 1500); noise(0.1, 0.3, 1500, 0.15);
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => tone(f, 0.25, 'triangle', 0.18, undefined, 0.3 + i * 0.08));
  },
  pop() { if (soundOn()) tone(900, 0.07, 'sine', 0.2, 1500); },
};

export function haptic(pattern: number | number[] = 12) {
  if (!useGame.getState().settings.haptics) return;
  try { navigator.vibrate?.(pattern); } catch { /* unsupported */ }
}

// ------------------------------------------------------------------ music
// A tiny doo-wop-ish loop: I–vi–IV–V with a walking bass.
const CHORDS = [
  [261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66],
];
let step = 0;
function musicTick() {
  const a = ac();
  if (!a || !musicGain) return;
  const mg = musicGain;
  const chord = CHORDS[Math.floor(step / 8) % 4];
  const beat = step % 8;
  const bass = chord[0] / 2 * (beat % 4 === 2 ? 1.5 : 1);
  if (beat % 2 === 0) tone(bass, 0.28, 'triangle', 0.5, undefined, 0, musicGain);
  if (beat === 1 || beat === 5) chord.forEach((f) => tone(f, 0.18, 'square', 0.06, undefined, 0, mg));
  if (beat === 3 || beat === 7) chord.forEach((f) => tone(f * 2, 0.1, 'sine', 0.08, undefined, 0, mg));
  step++;
}
export function startMusic() {
  if (musicTimer !== null || !useGame.getState().settings.music) return;
  if (!ac()) return;
  musicTimer = window.setInterval(musicTick, 210);
}
export function stopMusic() {
  if (musicTimer !== null) { clearInterval(musicTimer); musicTimer = null; }
}
export function unlockAudio() { ac(); }

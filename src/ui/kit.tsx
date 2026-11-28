import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { sfx } from '../audio/sfx';

// ------------------------------------------------------------------ Modal
export function Modal({ open, onClose, children, title, wide, tone = 'cream', noClose }: {
  open: boolean; onClose?: () => void; children: ReactNode; title?: ReactNode; wide?: boolean; tone?: 'cream' | 'green' | 'red'; noClose?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onPointerDown={(e) => { if (e.target === e.currentTarget && onClose && !noClose) { sfx.tap(); onClose(); } }}>
          <motion.div className={`modal modal-${tone} ${wide ? 'wide' : ''}`}
            initial={{ scale: 0.6, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.8, y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
            {title && <div className="modal-title"><div className="ribbon display">{title}</div></div>}
            {onClose && !noClose && (
              <button className="modal-x" aria-label="Close" onClick={() => { sfx.tap(); onClose(); }}>
                <svg viewBox="-50 -50 100 100" width="20" height="20"><path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#fff" strokeWidth="16" strokeLinecap="round" /></svg>
              </button>
            )}
            <div className="modal-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ------------------------------------------------------------------ Sheet (bottom drawer)
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-scrim sheet-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onPointerDown={(e) => { if (e.target === e.currentTarget) { sfx.tap(); onClose(); } }}>
          <motion.div className="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
            <div className="sheet-head">
              {title && <div className="display stroke-sm cream" style={{ fontSize: 24 }}>{title}</div>}
              <button className="modal-x static" aria-label="Close" onClick={() => { sfx.tap(); onClose(); }}>
                <svg viewBox="-50 -50 100 100" width="18" height="18"><path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#fff" strokeWidth="16" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="sheet-body scroll">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ------------------------------------------------------------------ Toasts
interface Toast { id: number; text: ReactNode; icon?: ReactNode }
const useToasts = create<{ list: Toast[]; push: (t: Omit<Toast, 'id'>) => void }>((set) => ({
  list: [],
  push: (t) => {
    const id = Date.now() + Math.random();
    set((s) => ({ list: [...s.list.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ list: s.list.filter((x) => x.id !== id) })), 2400);
  },
}));
export const toast = (text: ReactNode, icon?: ReactNode) => useToasts.getState().push({ text, icon });

export function Toasts() {
  const list = useToasts((s) => s.list);
  return (
    <div className="toasts">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} className="toast" initial={{ y: -30, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -20, opacity: 0 }}>
            {t.icon}<span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------ Progress
export function Progress({ value, max, color = 'var(--gold)', height = 18, label }: { value: number; max: number; color?: string; height?: number; label?: ReactNode }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="progress" style={{ height }}>
      <motion.div className="progress-fill" style={{ background: color }} initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      {label !== undefined && <div className="progress-label display">{label}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ CountUp
export function CountUp({ value, duration = 700 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{shown.toLocaleString()}</>;
}

// ------------------------------------------------------------------ Confetti burst
export function Confetti({ run, count = 60 }: { run: number; count?: number }) {
  const [pieces, setPieces] = useState<{ id: number; x: number; c: string; r: number; d: number; s: number }[]>([]);
  useEffect(() => {
    if (!run) return;
    const cols = ['#e2382b', '#ffc53d', '#fff4dd', '#3fa34d', '#ff6aa8', '#3c8fd8'];
    setPieces(Array.from({ length: count }, (_, i) => ({ id: run * 1000 + i, x: Math.random() * 100, c: cols[i % cols.length], r: Math.random() * 720 - 360, d: 1.4 + Math.random() * 1.4, s: 6 + Math.random() * 8 })));
    const t = setTimeout(() => setPieces([]), 3200);
    return () => clearTimeout(t);
  }, [run, count]);
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <motion.i key={p.id} style={{ left: `${p.x}%`, background: p.c, width: p.s, height: p.s * 0.6 }}
          initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: '110vh', rotate: p.r, opacity: [1, 1, 0.8] }} transition={{ duration: p.d, ease: 'easeIn' }} />
      ))}
    </div>
  );
}

export function Sparkles({ n = 6 }: { n?: number }) {
  return (
    <div className="sparkles" aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} viewBox="-10 -10 20 20" width={14 + (i % 3) * 6} height={14 + (i % 3) * 6}
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i * 0.37) % 2}s` }}>
          <path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z" fill="#fff6c8" />
        </svg>
      ))}
    </div>
  );
}

export function fmtTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), interval); return () => clearInterval(t); }, [interval]);
  return now;
}

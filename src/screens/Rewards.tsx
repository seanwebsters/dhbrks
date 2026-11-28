import { motion } from 'framer-motion';
import qrcode from 'qrcode-generator';
import { useMemo, useState } from 'react';
import { Points, Star } from '../art/Icons';
import { BRAND, Mascot } from '../art/Mascot';
import { sfx, haptic } from '../audio/sfx';
import { REWARDS, type RewardDef } from '../game/catalog';
import { useGame, type Redemption } from '../state/store';
import { BottomNav, TopHud } from '../ui/Hud';
import { Confetti, CountUp, Modal, Progress, fmtTime, useNow } from '../ui/kit';

const INK = '#2b160f';
const TIERS = [{ name: 'Dough', at: 0 }, { name: 'Crust', at: 500 }, { name: 'Slice', at: 1500 }, { name: 'Whole Pie', at: 3500 }, { name: 'Legend', at: 7000 }];

export function Rewards() {
  const s = useGame();
  const [confirm, setConfirm] = useState<RewardDef | null>(null);
  const [show, setShow] = useState<Redemption | null>(null);
  const [burst, setBurst] = useState(0);
  const lifetime = s.points + s.redemptions.reduce((a, r) => a + (REWARDS.find((x) => x.id === r.rewardId)?.points ?? 0), 0);
  const tierIdx = TIERS.filter((t) => lifetime >= t.at).length - 1;
  const next = TIERS[tierIdx + 1];

  const redeem = (r: RewardDef) => {
    if (s.points < r.points) return;
    const code = `DEMO-${r.id.toUpperCase().slice(0, 4)}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const red: Redemption = { id: `r${Date.now()}`, rewardId: r.id, code, at: Date.now() };
    s.set((st) => ({ points: st.points - r.points, redemptions: [red, ...st.redemptions], stats: { ...st.stats, redeemed: st.stats.redeemed + 1 } }));
    sfx.win();
    haptic([30, 30, 80]);
    setConfirm(null);
    setShow(red);
    setBurst((b) => b + 1);
  };

  return (
    <div className="screen rewards">
      <TopHud />
      <div className="page">
        <div className="page-body scroll">
          <div className="rewards-hero">
            <img className="rewards-logo" src={BRAND.logo} alt="Doughbrik's" />
            <div className="script stroke-sm cream" style={{ fontSize: 40, lineHeight: 0.9 }}>Real World Rewards</div>
            <div className="demo-banner">
              <span className="demo-tag">DEMO</span>
              <span>All rewards below are <b>demonstration rewards</b> and cannot be redeemed until an official Doughbrik's redemption system is connected.</span>
            </div>
            <div className="points-card panel">
              <div className="row" style={{ justifyContent: 'space-between', width: '100%' }}>
                <div>
                  <div className="fine">Doughbrik's Points</div>
                  <div className="display" style={{ fontSize: 38, color: 'var(--red)' }}><Points size={30} /> <CountUp value={s.points} /></div>
                </div>
                <div className="tier-badge">
                  <div className="fine">Tier</div>
                  <div className="display">{TIERS[tierIdx].name}</div>
                </div>
              </div>
              {next ? (
                <>
                  <Progress value={lifetime - TIERS[tierIdx].at} max={next.at - TIERS[tierIdx].at} height={16} label={`${lifetime.toLocaleString()} / ${next.at.toLocaleString()}`} />
                  <div className="fine">{(next.at - lifetime).toLocaleString()} more lifetime points to reach <b>{next.name}</b> tier</div>
                </>
              ) : <div className="fine">Top tier reached. Legendary!</div>}
            </div>
            <div className="earn-row">
              <div className="earn"><Star size={22} /><span>10 pts / star</span></div>
              <div className="earn"><Points size={22} /><span>25 pts / win</span></div>
              <div className="earn"><span className="earn-ico">✓</span><span>Missions & events</span></div>
            </div>
          </div>

          <div className="reward-list">
            {REWARDS.map((r) => {
              const ok = s.points >= r.points;
              return (
                <motion.div key={r.id} className={`reward-ticket ${ok ? 'ok' : ''}`} whileTap={{ scale: 0.98 }}>
                  <div className="rt-art"><RewardArt art={r.art} /></div>
                  <div className="rt-body">
                    <div className="display" style={{ fontSize: 18 }}>{r.name}</div>
                    <div className="fine">{r.desc}</div>
                    <Progress value={s.points} max={r.points} height={12} label={ok ? 'Ready!' : `${s.points.toLocaleString()} / ${r.points.toLocaleString()}`} color={ok ? '#3fa34d' : 'var(--gold)'} />
                  </div>
                  <button className={`btn small ${ok ? 'green' : 'cream'}`} disabled={!ok} onClick={() => { sfx.tap(); setConfirm(r); }}>
                    {r.points.toLocaleString()}
                  </button>
                  <span className="demo-tag rt-demo">DEMO</span>
                </motion.div>
              );
            })}
          </div>

          {s.redemptions.length > 0 && (
            <div className="wallet">
              <div className="display cream" style={{ fontSize: 22, margin: '8px 4px' }}>My Reward Wallet</div>
              {s.redemptions.map((r) => {
                const def = REWARDS.find((x) => x.id === r.rewardId)!;
                const expired = Date.now() - r.at > 10 * 60 * 1000;
                return (
                  <button key={r.id} className="wallet-item panel" onClick={() => { sfx.tap(); setShow(r); }}>
                    <RewardArt art={def.art} size={40} />
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div className="display">{def.name}</div>
                      <div className="fine">{new Date(r.at).toLocaleString()} · {expired ? 'Demo code expired' : 'Tap to show code'}</div>
                    </div>
                    <span className="demo-tag">DEMO</span>
                  </button>
                );
              })}
            </div>
          )}
          <p className="fine cream center" style={{ padding: '10px 18px 24px', opacity: 0.85 }}>
            This section demonstrates how gameplay could connect with in-store purchases. No real-world value. Points, codes and QR codes are simulated.
          </p>
        </div>
      </div>
      <BottomNav />

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Redeem Reward?">
        {confirm && (
          <div className="stack center">
            <RewardArt art={confirm.art} size={110} />
            <div className="display" style={{ fontSize: 22 }}>{confirm.name}</div>
            <p style={{ margin: 0 }}>Spend <b>{confirm.points.toLocaleString()}</b> points to generate a demo redemption code.</p>
            <div className="demo-banner small"><span className="demo-tag">DEMO</span> Not valid in store yet.</div>
            <button className="btn green block" onClick={() => redeem(confirm)}>Redeem</button>
          </div>
        )}
      </Modal>
      <Modal open={!!show} onClose={() => setShow(null)} title="Show at the Counter" tone="green" wide>
        {show && <QRTicket r={show} />}
      </Modal>
      <Confetti run={burst} />
    </div>
  );
}

function QRTicket({ r }: { r: Redemption }) {
  const def = REWARDS.find((x) => x.id === r.rewardId)!;
  const now = useNow(1000);
  const left = r.at + 10 * 60 * 1000 - now;
  const cells = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(`DOUGHBRIKS-DEMO:${r.code}`);
    q.make();
    const n = q.getModuleCount();
    const out: { x: number; y: number }[] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) out.push({ x, y });
    return { n, out };
  }, [r.code]);
  return (
    <div className="stack center">
      <div className="qr-ticket">
        <div className="qr-head">
          <RewardArt art={def.art} size={46} />
          <div>
            <div className="display" style={{ fontSize: 20 }}>{def.name}</div>
            <div className="fine">at Doughbrik's</div>
          </div>
        </div>
        <div className="qr-box">
          <svg viewBox={`-2 -2 ${cells.n + 4} ${cells.n + 4}`} width="200" height="200" shapeRendering="crispEdges">
            <rect x="-2" y="-2" width={cells.n + 4} height={cells.n + 4} fill="#fff" />
            {cells.out.map((c, i) => <rect key={i} x={c.x} y={c.y} width="1" height="1" fill={INK} />)}
          </svg>
          <div className="qr-watermark display">DEMO ONLY</div>
          <motion.div className="qr-scan" animate={{ top: ['6%', '90%', '6%'] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} />
        </div>
        <div className="qr-code display">{r.code}</div>
        <div className="qr-timer">{left > 0 ? <>Code refreshes in <b>{fmtTime(left)}</b></> : <b>Demo code expired</b>}</div>
        <div className="qr-notch l" /><div className="qr-notch r" />
      </div>
      <div className="row" style={{ alignItems: 'center' }}>
        <Mascot size={58} mood="wink" />
        <div className="cream fine" style={{ textAlign: 'left', maxWidth: 230 }}>
          <b>Demonstration reward.</b> This QR code is simulated and will not work in store until an official redemption system is connected.
        </div>
      </div>
    </div>
  );
}

export function RewardArt({ art, size = 64 }: { art: RewardDef['art']; size?: number }) {
  const s = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ overflow: 'visible' }}>
      {art === 'slice' && (
        <g transform="rotate(-15)">
          <path d="M-30 -24 C-10 -34 10 -34 30 -24 L2 38Z" fill="#ffc847" {...s} />
          <path d="M-32 -24 C-12 -36 12 -36 32 -24 C34 -18 30 -14 26 -16 C8 -24 -8 -24 -26 -16 C-32 -14 -34 -18 -32 -24Z" fill="#e9a85a" {...s} />
          <circle cx="-8" cy="-6" r="6" fill="#d0352a" stroke={INK} strokeWidth="2.5" /><circle cx="10" cy="-8" r="5" fill="#d0352a" stroke={INK} strokeWidth="2.5" /><circle cx="2" cy="12" r="5" fill="#d0352a" stroke={INK} strokeWidth="2.5" />
        </g>
      )}
      {art === 'drink' && (
        <g>
          <path d="M-22 -24 L22 -24 L16 40 L-16 40Z" fill="#e2382b" {...s} />
          <path d="M-20 -6 L20 -6 L18 10 L-18 10Z" fill="#fff4dd" />
          <text x="0" y="7" textAnchor="middle" fontFamily="Lilita One" fontSize="14" fill="#e2382b">D</text>
          <rect x="-26" y="-32" width="52" height="10" rx="4" fill="#fff4dd" {...s} />
          <path d="M4 -32 L14 -48 L22 -48" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M4 -32 L14 -48 L22 -48" fill="none" stroke="#ffc53d" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {art === 'percent' && (
        <g>
          <path d="M-36 -20 L20 -20 L40 0 L20 20 L-36 20Z" fill="#ffc53d" {...s} />
          <circle cx="22" cy="0" r="5" fill="#fff4dd" {...s} />
          <text x="-8" y="10" textAnchor="middle" fontFamily="Lilita One" fontSize="26" fill="#e2382b" stroke={INK} strokeWidth="1">10%</text>
        </g>
      )}
      {art === 'secret' && (
        <g>
          <rect x="-36" y="-26" width="72" height="52" rx="6" fill="#1f4d3a" {...s} />
          <path d="M-36 -24 L0 6 L36 -24" fill="none" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="4" r="12" fill="#e2382b" {...s} />
          <path d="M0 -2 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" fill="#ffc53d" />
          <text x="0" y="40" textAnchor="middle" fontFamily="Lilita One" fontSize="11" fill="#fff4dd" stroke={INK} strokeWidth=".6">SECRET</text>
        </g>
      )}
      {art === 'merch' && (
        <g>
          <path d="M-18 -34 L-38 -22 L-30 -6 L-22 -10 L-22 36 L22 36 L22 -10 L30 -6 L38 -22 L18 -34 C12 -26 -12 -26 -18 -34Z" fill="#e2382b" {...s} />
          <circle cx="0" cy="4" r="13" fill="#fff4dd" {...s} />
          <text x="0" y="10" textAnchor="middle" fontFamily="Lilita One" fontSize="16" fill="#e2382b">D</text>
        </g>
      )}
      {art === 'box' && (
        <g>
          <path d="M-40 -6 L0 -26 L40 -6 L0 14Z" fill="#fff4dd" {...s} />
          <path d="M-40 -6 L0 14 L0 30 L-40 10Z" fill="#e9cc98" {...s} />
          <path d="M40 -6 L0 14 L0 30 L40 10Z" fill="#c99a5c" {...s} />
          <path d="M-20 -6 L0 -16 L20 -6 L0 4Z" fill="#e2382b" />
          <path d="M-30 -30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#ff6aa8" stroke={INK} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

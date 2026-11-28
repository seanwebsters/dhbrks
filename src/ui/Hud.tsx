import { motion } from 'framer-motion';
import { useState } from 'react';
import { Coin, Heart, NavIcon, Plus, Star } from '../art/Icons';
import { MascotBadge, Mascot } from '../art/Mascot';
import { sfx } from '../audio/sfx';
import { HEART_REGEN_MS, MAX_HEARTS, useGame } from '../state/store';
import { useNav, type Tab } from '../state/nav';
import { CountUp, fmtTime, Modal, useNow } from './kit';
import { OUTFITS } from '../game/catalog';
import { SettingsToggles } from '../game/GameScreen';

export function TopHud({ dark }: { dark?: boolean }) {
  const hearts = useGame((s) => s.hearts);
  const heartsAt = useGame((s) => s.heartsAt);
  const coins = useGame((s) => s.coins);
  const stars = useGame((s) => s.stars);
  const outfit = useGame((s) => s.outfit);
  const go = useNav((s) => s.go);
  const now = useNow(1000);
  const [profile, setProfile] = useState(false);
  const [heartInfo, setHeartInfo] = useState(false);
  const nextIn = HEART_REGEN_MS - ((now - heartsAt) % HEART_REGEN_MS);
  return (
    <div className={`hud ${dark ? 'dark' : ''}`}>
      <button className="hud-avatar" onClick={() => { sfx.tap(); setProfile(true); }} aria-label="Profile and outfits">
        <MascotBadge outfit={outfit} size={50} />
      </button>
      <button className="pill hud-pill" onClick={() => { sfx.tap(); setHeartInfo(true); }} aria-label="Hearts">
        <span className="pill-icon"><Heart size={30} /><b className="display">{hearts}</b></span>
        <span className="pill-txt">{hearts >= MAX_HEARTS ? 'Full' : fmtTime(nextIn)}</span>
      </button>
      <button className="pill hud-pill" onClick={() => { sfx.tap(); go({ name: 'shop' }); }} aria-label="Stars">
        <Star size={28} />
        <span className="pill-txt"><CountUp value={stars} /></span>
      </button>
      <button className="pill hud-pill grow" onClick={() => { sfx.tap(); go({ name: 'shop' }); }} aria-label="Coins, open shop">
        <Coin size={28} />
        <span className="pill-txt"><CountUp value={coins} /></span>
        <Plus size={22} />
      </button>
      <ProfileModal open={profile} onClose={() => setProfile(false)} />
      <HeartModal open={heartInfo} onClose={() => setHeartInfo(false)} nextIn={nextIn} />
    </div>
  );
}

function HeartModal({ open, onClose, nextIn }: { open: boolean; onClose: () => void; nextIn: number }) {
  const hearts = useGame((s) => s.hearts);
  const coins = useGame((s) => s.coins);
  const refill = useGame((s) => s.refillHearts);
  const set = useGame((s) => s.set);
  return (
    <Modal open={open} onClose={onClose} title="Hearts">
      <div className="stack center">
        <div className="row">{Array.from({ length: MAX_HEARTS }).map((_, i) => <Heart key={i} size={40} style={{ opacity: i < hearts ? 1 : 0.25 }} />)}</div>
        <p style={{ margin: 0 }}>{hearts >= MAX_HEARTS ? 'You\'re full of love. Go play!' : <>Next heart in <b>{fmtTime(nextIn)}</b></>}</p>
        <p className="fine">Starting a level uses a heart. Win and you get it back!</p>
        {hearts < MAX_HEARTS && (
          <button className="btn green block" disabled={coins < 600} onClick={() => { set((s) => ({ coins: s.coins - 600 })); refill(); sfx.coin(); onClose(); }}>
            Refill all &nbsp;<Coin size={22} /> 600
          </button>
        )}
      </div>
    </Modal>
  );
}

function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useGame();
  const [tab, setTab] = useState<'outfits' | 'settings'>('outfits');
  const levelsDone = Math.max(0, s.unlocked - 1);
  return (
    <Modal open={open} onClose={onClose} title="Chef Profile" wide>
      <div className="profile-top">
        <Mascot outfit={s.outfit} body wave size={92} />
        <div className="profile-stats">
          <label className="name-field">
            <span className="fine">Chef name</span>
            <input value={s.name} maxLength={14} onChange={(e) => s.set(() => ({ name: e.target.value || 'You' }))} />
          </label>
          <div className="stat-grid">
            <div><b className="display">{levelsDone}</b><span>Levels</span></div>
            <div><b className="display">{s.totalStars}</b><span>Stars</span></div>
            <div><b className="display">{s.pizzas.length}</b><span>Recipes</span></div>
            <div><b className="display">{s.outfits.length}</b><span>Outfits</span></div>
          </div>
        </div>
      </div>
      <div className="seg">
        <button className={tab === 'outfits' ? 'on' : ''} onClick={() => setTab('outfits')}>Mascot Outfits</button>
        <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>Settings</button>
      </div>
      {tab === 'outfits' ? (
        <div className="outfit-grid">
          {OUTFITS.map((o) => {
            const owned = s.outfits.includes(o.id);
            return (
              <button key={o.id} className={`outfit ${s.outfit === o.id ? 'on' : ''} ${owned ? '' : 'locked'}`}
                onClick={() => {
                  if (owned) { s.set(() => ({ outfit: o.id })); sfx.pop(); }
                  else if (o.cost && s.coins >= o.cost) { s.set((st) => ({ coins: st.coins - o.cost!, outfits: [...st.outfits, o.id], outfit: o.id })); sfx.coin(); }
                  else sfx.bad();
                }}>
                <div className="outfit-art"><Mascot outfit={o.id} size={64} mood={owned ? 'happy' : 'wow'} /></div>
                <div className="outfit-name">{o.name}</div>
                <div className="fine">{owned ? (s.outfit === o.id ? 'Wearing' : 'Tap to wear') : o.cost ? <><Coin size={14} /> {o.cost.toLocaleString()}</> : o.how}</div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="stack">
          <SettingsToggles />
          <button className="btn small cream" onClick={() => { if (confirm('Reset all progress? This cannot be undone.')) { s.reset(); location.reload(); } }}>Reset progress</button>
          <p className="fine">Doughbrik's Pizza: The Game — playable prototype. Progress is saved on this device.</p>
        </div>
      )}
    </Modal>
  );
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' }, { id: 'map', label: 'Map' }, { id: 'collection', label: 'Collection' }, { id: 'rewards', label: 'Rewards' }, { id: 'shop', label: 'Shop' },
];

export function BottomNav({ badges = {} }: { badges?: Partial<Record<Tab, number>> }) {
  const route = useNav((s) => s.route);
  const go = useNav((s) => s.go);
  return (
    <nav className="bottom-nav">
      {TABS.map((t) => {
        const on = route.name === t.id;
        return (
          <button key={t.id} className={`nav-btn ${on ? 'on' : ''}`} onClick={() => { sfx.tap(); go({ name: t.id }); }}>
            {on && <motion.div layoutId="nav-bg" className="nav-bg" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <motion.div className="nav-ico" animate={{ y: on ? -12 : 0, scale: on ? 1.2 : 1 }}><NavIcon name={t.id} active={on} /></motion.div>
            <span className="nav-lbl display">{t.label}</span>
            {!!badges[t.id] && <span className="red-dot">{badges[t.id]}</span>}
          </button>
        );
      })}
    </nav>
  );
}

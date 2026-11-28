import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { BoosterIcon, Coin, SideIcon, Star } from '../art/Icons';
import { Mascot } from '../art/Mascot';
import { sfx } from '../audio/sfx';
import { mulberry32 } from '../game/engine';
import { LEVELS, dailyLevel, eventLevel } from '../game/levels';
import { dateKey, useGame, weekEndsIn, weekKey } from '../state/store';
import { useNav } from '../state/nav';
import { BottomNav, TopHud } from '../ui/Hud';
import { Modal, Progress, fmtTime, toast, useNow } from '../ui/kit';

type Tab = 'leaders' | 'friends' | 'events' | 'rush';
const NAMES = ['Sofia R.', 'Marcus', 'Lena_Slice', 'Dev P.', 'Chloe', 'Big Tony', 'Aiko', 'Jamal', 'PizzaPriya', 'Rosa M.', 'Kai', 'Noah B.', 'Mia', 'Luca', 'Zoe', 'Omar', 'Hana', 'Theo', 'Ivy', 'Sam'];
const COLORS = ['#e2382b', '#3c8fd8', '#3fa34d', '#8b4fd1', '#ff9a1a', '#ff6aa8', '#2fd6c8', '#1f4d3a'];
const OUTFIT_POOL = ['classic', 'chef', 'shades', 'tux', 'surfer', 'cowboy', 'party', 'bowler'];

interface Player { name: string; score: number; me?: boolean; color: string; outfit: string; level: number }

function useBoard(kind: 'stars' | 'rush', count: number): Player[] {
  const s = useGame();
  return useMemo(() => {
    const wk = weekKey();
    let h = 0;
    for (const ch of wk + kind) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const r = mulberry32(h);
    const progress = (Date.now() - new Date(wk).getTime()) / (7 * 86400000);
    const list: Player[] = NAMES.slice(0, count).map((name, i) => ({
      name,
      color: COLORS[i % COLORS.length],
      outfit: OUTFIT_POOL[Math.floor(r() * OUTFIT_POOL.length)],
      level: 3 + Math.floor(r() * 35),
      score: kind === 'stars' ? Math.round((4 + r() * 40) * Math.max(0.2, progress)) : Math.round((1200 + r() * 7800) * Math.max(0.3, progress)),
    }));
    list.push({ name: s.name || 'You', score: kind === 'stars' ? s.weekly.stars : s.weekly.rushBest, me: true, color: '#ffc53d', outfit: s.outfit, level: s.unlocked });
    return list.sort((a, b) => b.score - a.score);
  }, [kind, count, s.weekly.stars, s.weekly.rushBest, s.name, s.outfit, s.unlocked]);
}

export function Social({ tab: initial = 'leaders' }: { tab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  useNow(1000);
  return (
    <div className="screen social">
      <TopHud />
      <div className="page">
        <div className="seg dark">
          {(['leaders', 'friends', 'events', 'rush'] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => { sfx.tap(); setTab(t); }}>
              {t === 'leaders' ? 'Weekly' : t === 'friends' ? 'Friends' : t === 'events' ? 'Events' : 'Pizza Rush'}
            </button>
          ))}
        </div>
        <div className="page-body scroll">
          {tab === 'leaders' && <Leaders />}
          {tab === 'friends' && <Friends />}
          {tab === 'events' && <Events />}
          {tab === 'rush' && <Rush />}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

function Row({ p, rank }: { p: Player; rank: number }) {
  return (
    <motion.div className={`lb-row ${p.me ? 'me' : ''}`} layout>
      <div className={`lb-rank display r${rank}`}>{rank}</div>
      <div className="lb-av" style={{ background: p.color }}><Mascot outfit={p.outfit} size={38} style={{ marginTop: 6 }} /></div>
      <div className="lb-name">
        <div className="display">{p.me ? `${p.name} (you)` : p.name}</div>
        <div className="fine">Level {Math.min(40, p.level)}</div>
      </div>
      <div className="lb-score display">{p.score.toLocaleString()}</div>
    </motion.div>
  );
}

function Leaders() {
  const list = useBoard('stars', 14);
  const myRank = list.findIndex((p) => p.me) + 1;
  return (
    <div className="stack">
      <div className="panel-green lb-hero">
        <SideIcon name="trophy" size={60} />
        <div style={{ flex: 1 }}>
          <div className="display" style={{ fontSize: 22 }}>Weekly Star League</div>
          <div className="fine cream">Earn stars in any level · resets in {fmtTime(weekEndsIn())}</div>
        </div>
        <div className="lb-me display">#{myRank}</div>
      </div>
      <div className="fine cream center">Top 3 win a Golden Slice frame and 1,000 coins</div>
      <div className="lb">{list.map((p, i) => <Row key={p.name + i} p={p} rank={i + 1} />)}</div>
      <p className="fine cream center">Leaderboard opponents are simulated in this prototype.</p>
    </div>
  );
}

function Friends() {
  const s = useGame();
  const ask = useNav((n) => n.ask);
  const list = useBoard('stars', 6).filter((p) => !p.me);
  const [challenge, setChallenge] = useState<{ friend: string } | null>(null);
  const best = Object.entries(s.levelBest).sort((a, b) => Number(b[0]) - Number(a[0]))[0];
  const link = (friend: string) => {
    const lvl = best ? Number(best[0]) : 1;
    const score = best ? best[1] : 0;
    const payload = btoa(JSON.stringify({ from: s.name || 'A friend', to: friend, level: lvl, score }));
    return `${location.origin}${location.pathname}?challenge=${encodeURIComponent(payload)}`;
  };
  const shareLink = async (url: string, text: string) => {
    s.set((st) => ({ stats: { ...st.stats, challenges: st.stats.challenges + 1 } }));
    try {
      if (navigator.share) { await navigator.share({ title: "Doughbrik's Pizza Challenge", text, url }); return; }
    } catch { /* cancelled */ }
    try { await navigator.clipboard.writeText(url); toast('Challenge link copied!'); } catch { toast(url); }
  };
  return (
    <div className="stack">
      <div className="panel friend-invite">
        <Mascot outfit={s.outfit} size={70} mood="wink" />
        <div style={{ flex: 1 }}>
          <div className="display" style={{ fontSize: 18 }}>Invite your crew</div>
          <div className="fine">Friends who join get 500 coins. You get a free Chef's Toolkit tool for each.</div>
        </div>
        <button className="btn small green" onClick={() => void shareLink(`${location.origin}${location.pathname}`, "Come build a pizza empire with me in Doughbrik's Pizza: The Game!")}>Invite</button>
      </div>
      <div className="display cream" style={{ fontSize: 20, margin: '4px 4px 0' }}>Friend Challenges</div>
      {list.map((f) => (
        <div key={f.name} className="lb-row">
          <div className="lb-av" style={{ background: f.color }}><Mascot outfit={f.outfit} size={38} style={{ marginTop: 6 }} /></div>
          <div className="lb-name"><div className="display">{f.name}</div><div className="fine">Level {f.level} · {f.score} ★ this week</div></div>
          <button className="btn tiny gold" onClick={() => { sfx.tap(); setChallenge({ friend: f.name }); }}>Challenge</button>
        </div>
      ))}
      <Modal open={!!challenge} onClose={() => setChallenge(null)} title="Friend Challenge">
        {challenge && (
          <div className="stack center">
            <div className="row"><Mascot outfit={s.outfit} size={64} /><span className="display" style={{ fontSize: 28 }}>VS</span><Mascot outfit="chef" size={64} mood="wow" /></div>
            {best ? (
              <>
                <p style={{ margin: 0 }}>Challenge <b>{challenge.friend}</b> to beat your <b>{best[1].toLocaleString()}</b> on <b>Level {best[0]}</b>!</p>
                <button className="btn green block" onClick={() => { void shareLink(link(challenge.friend), `Bet you can't beat ${best[1].toLocaleString()} on Level ${best[0]} in Doughbrik's Pizza!`); setChallenge(null); }}>Send challenge link</button>
              </>
            ) : (
              <>
                <p style={{ margin: 0 }}>Beat a level first so you have a score to defend!</p>
                <button className="btn green block" onClick={() => { setChallenge(null); ask(LEVELS[Math.min(s.unlocked, LEVELS.length) - 1]); }}>Play a level</button>
              </>
            )}
            <p className="fine">Your friend opens the link, plays the same level and tries to top your score.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

const MILESTONES = [
  { at: 100, label: '300 coins', give: (s: ReturnType<typeof useGame.getState>) => s.set((st) => ({ coins: st.coins + 300 })) },
  { at: 250, label: '2 Slicers', give: (s: ReturnType<typeof useGame.getState>) => s.set((st) => ({ boosters: { ...st.boosters, cutter: st.boosters.cutter + 2 } })) },
  { at: 450, label: '2 Stars', give: (s: ReturnType<typeof useGame.getState>) => s.set((st) => ({ stars: st.stars + 2, totalStars: st.totalStars + 2 })) },
  { at: 700, label: '1,000 coins', give: (s: ReturnType<typeof useGame.getState>) => s.set((st) => ({ coins: st.coins + 1000 })) },
  { at: 1000, label: 'Party Hat outfit', give: (s: ReturnType<typeof useGame.getState>) => s.set((st) => ({ outfits: st.outfits.includes('party') ? st.outfits : [...st.outfits, 'party'] })) },
];

function Events() {
  const s = useGame();
  const ask = useNav((n) => n.ask);
  const daily = dailyLevel(dateKey());
  const dailyDone = s.dailyChallenge === dateKey();
  const msToMidnight = (() => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); })();
  return (
    <div className="stack">
      {/* Daily challenge */}
      <div className="event-card daily">
        <div className="ec-top"><SideIcon name="calendar" size={46} /><div><div className="display" style={{ fontSize: 20 }}>Daily Pizza Challenge</div><div className="fine">New pie in {fmtTime(msToMidnight)}</div></div></div>
        <div className="fine">Today: {daily.goals.map((g) => (g.type === 'collect' ? `${g.count} × ${['pepperoni', 'mozzarella', 'tomatoes', 'basil', 'mushrooms', 'slices'][g.kind]}` : g.type === 'box' ? `${g.count} boxes` : `${g.count} sauce stains`)).join(', ')} in {daily.moves} moves</div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="reward-chip dark"><Star size={18} /> +2 &nbsp;<Coin size={18} /> +300</div>
          <button className="btn small green" disabled={dailyDone} onClick={() => ask(daily, 'daily')}>{dailyDone ? 'Done today ✓' : 'Play'}</button>
        </div>
      </div>

      {/* Hot honey week */}
      <div className="event-card honey">
        <div className="ec-top"><SideIcon name="event" size={46} /><div><div className="display" style={{ fontSize: 20 }}>Hot Honey Week</div><div className="fine">Limited-time · ends in {fmtTime(weekEndsIn())}</div></div></div>
        <div className="fine">Win any level to earn Honey Points (20 + 20 per star).</div>
        <Progress value={s.event.points} max={1000} height={18} label={`${s.event.points} / 1000`} color="#ffb21e" />
        <div className="milestones">
          {MILESTONES.map((m, i) => {
            const reached = s.event.points >= m.at;
            const claimed = s.event.claimed.includes(i);
            return (
              <button key={i} className={`milestone ${reached ? 'reached' : ''} ${claimed ? 'claimed' : ''}`} disabled={!reached || claimed}
                onClick={() => { m.give(useGame.getState()); s.set((st) => ({ event: { ...st.event, claimed: [...st.event.claimed, i] } })); sfx.coin(); toast(`Claimed ${m.label}!`); }}>
                <div className="display">{m.at}</div>
                <div className="fine">{m.label}</div>
                <div className="fine b">{claimed ? 'Claimed' : reached ? 'Claim!' : 'Locked'}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Creator collab */}
      <div className="event-card creator">
        <div className="ec-top">
          <div className="creator-av"><Mascot outfit="neon" size={50} style={{ marginTop: 6 }} /></div>
          <div><div className="fine">CREATOR COLLAB</div><div className="display" style={{ fontSize: 20 }}>Chef Nova's Neon Nights</div></div>
        </div>
        <div className="fine">Three levels designed by guest creator Chef Nova. Finish all three to unlock the <b>Neon Visor</b> outfit.</div>
        <div className="creator-levels">
          {[0, 1, 2].map((i) => {
            const done = s.creator.includes(i);
            return (
              <button key={i} className={`creator-lvl ${done ? 'done' : ''}`} onClick={() => ask(eventLevel(i), 'event')}>
                <div className="display">Stage {i + 1}</div>
                <div className="fine">{done ? 'Complete ✓' : 'Play'}</div>
              </button>
            );
          })}
        </div>
        <div className="fine" style={{ opacity: 0.75 }}>Chef Nova is a fictional placeholder showing how real creator partnerships could run.</div>
      </div>

      {/* outfits teaser */}
      <div className="event-card outfits">
        <div className="ec-top"><div className="display" style={{ fontSize: 20 }}>Collectible Mascot Outfits</div></div>
        <div className="outfit-strip">
          {['shades', 'tux', 'surfer', 'cowboy', 'neon', 'crown', 'party'].map((o) => (
            <div key={o} className={`strip-item ${s.outfits.includes(o) ? '' : 'locked'}`}><Mascot outfit={o} size={50} /></div>
          ))}
        </div>
        <div className="fine">{s.outfits.length} owned · tap your avatar to change outfits</div>
      </div>
    </div>
  );
}

function Rush() {
  const s = useGame();
  const ask = useNav((n) => n.ask);
  const list = useBoard('rush', 19);
  const myRank = list.findIndex((p) => p.me) + 1;
  const rushLevel = { ...LEVELS[0], id: 700, moves: 999, kinds: 5, goals: [], layout: undefined, seed: Date.now() % 9999 };
  return (
    <div className="stack">
      <div className="rush-hero">
        <div className="display stroke cream" style={{ fontSize: 40, transform: 'rotate(-3deg)' }}>PIZZA RUSH</div>
        <div className="display gold stroke-sm" style={{ fontSize: 18 }}>Weekly Tournament</div>
        <div className="rush-timer display">Ends in {fmtTime(weekEndsIn())}</div>
        <div className="rush-rules">
          <div><b className="display">60s</b><span>on the clock</span></div>
          <div><b className="display">∞</b><span>moves</span></div>
          <div><b className="display">#{myRank}</b><span>your rank</span></div>
        </div>
        <div className="fine cream">Your best this week: <b>{s.weekly.rushBest.toLocaleString()}</b></div>
        <button className="btn gold block pulse" style={{ fontSize: 24 }} onClick={() => ask(rushLevel, 'rush')}>Play Rush</button>
      </div>
      <div className="prizes">
        <div className="prize"><span className="display">1st</span><span><Coin size={16} /> 3,000 + Crown</span></div>
        <div className="prize"><span className="display">2–3</span><span><Coin size={16} /> 1,500</span></div>
        <div className="prize"><span className="display">4–10</span><span><BoosterIcon name="cutter" size={18} /> ×3</span></div>
      </div>
      <div className="lb">{list.map((p, i) => <Row key={p.name + i} p={p} rank={i + 1} />)}</div>
      <p className="fine cream center">Tournament opponents are simulated in this prototype.</p>
    </div>
  );
}

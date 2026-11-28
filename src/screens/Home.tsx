import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Restaurant } from '../art/Restaurant';
import { Mascot } from '../art/Mascot';
import { Coin, SideIcon, Star } from '../art/Icons';
import { sfx, haptic } from '../audio/sfx';
import { DAILY_REWARDS, dateKey, pendingTips, rating, useGame, weekEndsIn } from '../state/store';
import { useNav } from '../state/nav';
import { BottomNav, TopHud } from '../ui/Hud';
import { Confetti, Modal, Progress, Sheet, fmtTime, toast, useNow } from '../ui/kit';
import { CITIES, MAX_RATING, UPGRADES, cityById, upgradeCost, type Upgrade } from '../game/catalog';
import { LEVELS, LEVEL_COUNT, dailyLevel } from '../game/levels';
import { activeMissions, missionDone, type Mission } from '../game/missions';

export function Home() {
  const s = useGame();
  const go = useNav((n) => n.go);
  const ask = useNav((n) => n.ask);
  const [sheet, setSheet] = useState<null | 'build' | 'daily' | 'missions'>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [reveal, setReveal] = useState<{ before: Record<string, number>; after: Record<string, number>; up: Upgrade; lvl: number } | null>(null);
  const [confetti, setConfetti] = useState(0);
  const now = useNow(5000);
  void now;

  const loc = s.locations[s.city];
  const city = cityById(s.city);
  const r = rating(s);
  const tips = pendingTips(s);
  const nextLevel = Math.min(s.unlocked, LEVEL_COUNT);
  const allDone = s.unlocked > LEVEL_COUNT;
  const dailyReady = s.daily.last !== dateKey();
  const missions = activeMissions(s);
  const claimable = missions.filter((m) => missionDone(s, m)).length;
  const tut = s.tutorial;

  const affordable = useMemo(() => UPGRADES.filter((u) => {
    const lvl = loc.upgrades[u.id] ?? 0;
    if (lvl >= u.levels.length) return false;
    const c = upgradeCost(s.city, u, lvl);
    return s.stars >= c.stars && s.coins >= c.coins;
  }).map((u) => u.id), [loc, s.stars, s.coins, s.city]);

  const markers = tut === 'build' ? ['oven'] : affordable.slice(0, 3);

  const buy = (id: string) => {
    const before = { ...loc.upgrades };
    const lvl = before[id] ?? 0;
    if (!s.buyUpgrade(id)) { sfx.bad(); toast('Not enough stars or coins yet — play a level!'); return; }
    const after = { ...useGame.getState().locations[s.city].upgrades };
    sfx.build();
    haptic([20, 40, 20, 40, 60]);
    setSheet(null);
    setFocus(null);
    setReveal({ before, after, up: UPGRADES.find((u) => u.id === id)!, lvl });
    if (tut === 'build') s.set(() => ({ tutorial: 'done' }));
  };

  const goMission = (m: Mission) => {
    sfx.tap();
    setSheet(null);
    switch (m.go) {
      case 'build': setSheet('build'); break;
      case 'daily': if (m.id === 'm3') setSheet('daily'); else ask(dailyLevel(dateKey()), 'daily'); break;
      case 'collection': go({ name: 'collection' }); break;
      case 'lab': go({ name: 'collection' }); break;
      case 'rush': go({ name: 'social', tab: 'rush' }); break;
      case 'rewards': go({ name: 'rewards' }); break;
      case 'map': go({ name: 'map' }); break;
      default: if (!allDone) ask(LEVELS[nextLevel - 1]);
    }
  };
  const claimMission = (m: Mission) => {
    s.set((st) => ({
      missionsClaimed: [...st.missionsClaimed, m.id],
      coins: st.coins + (m.reward.coins ?? 0),
      stars: st.stars + (m.reward.stars ?? 0),
      totalStars: st.totalStars + (m.reward.stars ?? 0),
      points: st.points + (m.reward.points ?? 0),
    }));
    sfx.coin();
    setConfetti((c) => c + 1);
    toast(<>Mission complete! +{m.reward.coins ?? 0} coins</>, <Coin size={22} />);
  };

  const top = missions[0];
  const topDone = top && missionDone(s, top);

  const onItem = (raw: string) => {
    const id = raw.split('-')[0];
    sfx.tap();
    setFocus(id);
    setSheet('build');
  };

  const collectTips = () => {
    const n = s.claimTips();
    if (n) { sfx.coin(); haptic(15); toast(<>Customers tipped you {n} coins!</>, <Coin size={22} />); }
  };

  return (
    <div className="screen home">
      <div className="scene-wrap" onClick={() => setFocus(null)}>
        <Restaurant upgrades={loc.upgrades} city={s.city} rating={r} onItem={onItem} markers={markers} tips={tips} onTips={collectTips} highlight={focus ?? undefined} />
      </div>
      <TopHud />

      <button className="loc-card" onClick={() => { sfx.tap(); go({ name: 'map' }); }}>
        <div className="script loc-name">{city.name}</div>
        <div className="loc-rating">
          {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} dim={i >= Math.ceil((r / MAX_RATING) * 5)} />)}
          <span className="fine">{r}/{MAX_RATING}</span>
        </div>
      </button>

      {/* side rails */}
      <div className="rail left">
        <RailBtn icon="gift" label="Daily" dot={dailyReady ? '!' : undefined} onClick={() => setSheet('daily')} />
        <RailBtn icon="missions" label="Missions" dot={claimable || undefined} onClick={() => setSheet('missions')} />
        <RailBtn icon="trophy" label="Pizza Rush" sub={fmtTime(weekEndsIn())} onClick={() => go({ name: 'social', tab: 'rush' })} />
        <RailBtn icon="event" label="Hot Honey" sub="Event" onClick={() => go({ name: 'social', tab: 'events' })} />
      </div>
      <div className="rail right">
        <RailBtn icon="calendar" label="Daily Pie" dot={s.dailyChallenge !== dateKey() ? '★' : undefined} onClick={() => { if (s.dailyChallenge === dateKey()) toast('Daily challenge done — back tomorrow!'); else ask(dailyLevel(dateKey()), 'daily'); }} />
        <RailBtn icon="friends" label="Friends" onClick={() => go({ name: 'social', tab: 'leaders' })} />
        <RailBtn icon="lab" label="Pizza Lab" onClick={() => go({ name: 'collection' })} />
        <RailBtn icon="creator" label="Creator" sub="Collab" onClick={() => go({ name: 'social', tab: 'events' })} />
      </div>

      {/* mascot mission bubble */}
      {top && tut === 'done' && (
        <motion.button className="mission-bubble" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} onClick={() => (topDone ? claimMission(top) : goMission(top))}>
          <div className="mb-mascot"><Mascot outfit={s.outfit} size={64} mood={topDone ? 'wow' : 'happy'} /></div>
          <div className="mb-body">
            <div className="mb-title display">{top.title}</div>
            <Progress value={top.progress(s)[0]} max={top.progress(s)[1]} height={12} />
          </div>
          <div className={`btn tiny ${topDone ? 'gold pulse' : 'green'}`}>{topDone ? 'Claim' : 'Go'}</div>
        </motion.button>
      )}

      <div className="home-actions">
        <button className="btn build-btn" onClick={() => { sfx.tap(); setFocus(null); setSheet('build'); }} aria-label="Build and upgrade">
          <SideIcon name="build" size={34} />
          {affordable.length > 0 && <span className="red-dot">{affordable.length}</span>}
        </button>
        <button className="btn green play-btn shine" onClick={() => { sfx.tap(); if (allDone) go({ name: 'social', tab: 'rush' }); else ask(LEVELS[nextLevel - 1]); }}>
          <span className="display stroke-sm">{allDone ? 'Pizza Rush' : `Level ${nextLevel}`}</span>
        </button>
      </div>

      <BottomNav badges={{ rewards: s.points >= 400 && s.redemptions.length === 0 ? 1 : 0 }} />

      {/* tutorial: build your first oven */}
      <AnimatePresence>
        {tut === 'build' && !reveal && sheet !== 'build' && (
          <MascotSays key="tut" text={<>Bellissimo! You earned <b>stars</b>. Spend one to build your first <b>Brick Oven</b> — tap the green hammer!</>} onClick={() => { setFocus('oven'); setSheet('build'); }} cta="Build it!" />
        )}
      </AnimatePresence>

      {/* --------------- Build sheet */}
      <Sheet open={sheet === 'build'} onClose={() => { setSheet(null); setFocus(null); }} title={`Build · ${city.name}`}>
        <div className="build-head">
          <div className="pill"><Star size={22} /> {s.stars}</div>
          <div className="pill"><Coin size={22} /> {s.coins.toLocaleString()}</div>
          <div className="fine" style={{ flex: 1, textAlign: 'right' }}>Win levels to earn stars</div>
        </div>
        <div className="build-list">
          {[...UPGRADES].sort((a, b) => (a.id === focus ? -1 : b.id === focus ? 1 : 0)).map((u) => {
            const lvl = loc.upgrades[u.id] ?? 0;
            const maxed = lvl >= u.levels.length;
            const next = u.levels[Math.min(lvl, u.levels.length - 1)];
            const cost = maxed ? null : upgradeCost(s.city, u, lvl);
            const ok = cost && s.stars >= cost.stars && s.coins >= cost.coins;
            return (
              <div key={u.id} className={`build-card panel ${focus === u.id ? 'focus' : ''}`}>
                <div className="bc-art"><UpgradeArt id={u.id} lvl={Math.min(lvl + 1, u.levels.length)} /></div>
                <div className="bc-body">
                  <div className="fine">{u.category} · {lvl}/{u.levels.length}</div>
                  <div className="display" style={{ fontSize: 18 }}>{maxed ? u.levels[lvl - 1].name : next.name}</div>
                  <div className="bc-blurb">{maxed ? 'Fully upgraded!' : next.blurb}</div>
                  <div className="bc-pips">{u.levels.map((_, i) => <i key={i} className={i < lvl ? 'on' : ''} />)}</div>
                </div>
                {maxed ? (
                  <div className="bc-done display">MAX</div>
                ) : (
                  <button className={`btn small ${ok ? 'green' : 'cream'} bc-buy`} onClick={() => buy(u.id)} disabled={tut === 'build' && u.id !== 'oven'}>
                    <span className="bc-cost"><Star size={18} /> {cost!.stars}</span>
                    {cost!.coins > 0 && <span className="bc-cost"><Coin size={18} /> {cost!.coins.toLocaleString()}</span>}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {CITIES.indexOf(city) < CITIES.length - 1 && (
          <button className="btn forest block" style={{ marginTop: 10 }} onClick={() => { setSheet(null); go({ name: 'map' }); }}>Open a new location →</button>
        )}
      </Sheet>

      {/* --------------- Daily rewards */}
      <Modal open={sheet === 'daily'} onClose={() => setSheet(null)} title="Daily Rewards" wide>
        <DailyRewards onClaim={() => { setConfetti((c) => c + 1); }} />
      </Modal>

      {/* --------------- Missions */}
      <Modal open={sheet === 'missions'} onClose={() => setSheet(null)} title="Missions" wide>
        <div className="stack">
          <div className="row" style={{ alignItems: 'flex-end', gap: 6 }}>
            <Mascot outfit={s.outfit} size={70} />
            <div className="speech static">{top ? top.line : 'You finished every mission. Legend!'}</div>
          </div>
          {missions.map((m) => {
            const [a, b] = m.progress(s);
            const done = a >= b;
            return (
              <div key={m.id} className="mission panel">
                <div style={{ flex: 1 }}>
                  <div className="display" style={{ fontSize: 16 }}>{m.title}</div>
                  <Progress value={a} max={b} height={14} label={`${a}/${b}`} />
                  <div className="fine" style={{ marginTop: 4 }}>
                    Reward: {m.reward.coins ? <><Coin size={14} /> {m.reward.coins} </> : null}{m.reward.stars ? <><Star size={14} /> {m.reward.stars} </> : null}{m.reward.points ? `+${m.reward.points} pts` : null}
                  </div>
                </div>
                {done ? <button className="btn small gold pulse" onClick={() => claimMission(m)}>Claim</button> : <button className="btn small green" onClick={() => goMission(m)}>Go</button>}
              </div>
            );
          })}
          <p className="fine center">Complete missions to grow your restaurant faster.</p>
        </div>
      </Modal>

      {/* --------------- Before / After */}
      <Modal open={!!reveal} onClose={() => setReveal(null)} title="Upgrade Complete!" tone="green" wide>
        {reveal && <BeforeAfter {...reveal} city={s.city} onDone={() => { setReveal(null); setConfetti((c) => c + 1); if (tut === 'build') toast('Your shop is open! Tap Play for Level 2.'); }} />}
      </Modal>

      <Confetti run={confetti} />
    </div>
  );
}

function RailBtn({ icon, label, onClick, dot, sub }: { icon: string; label: string; onClick: () => void; dot?: number | string; sub?: string }) {
  return (
    <button className="rail-btn" onClick={() => { sfx.tap(); onClick(); }}>
      <div className="rail-ico"><SideIcon name={icon} size={36} /></div>
      <span className="rail-lbl display stroke-sm">{label}</span>
      {sub && <span className="rail-sub">{sub}</span>}
      {dot !== undefined && <span className="red-dot">{dot}</span>}
    </button>
  );
}

export function MascotSays({ text, onClick, cta }: { text: React.ReactNode; onClick?: () => void; cta?: string }) {
  const outfit = useGame((s) => s.outfit);
  return (
    <motion.div className="mascot-says" initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
      <Mascot outfit={outfit} body wave size={96} />
      <div className="speech big">
        <div>{text}</div>
        {onClick && <button className="btn small green" style={{ marginTop: 8 }} onClick={() => { sfx.tap(); onClick(); }}>{cta ?? 'OK'}</button>}
      </div>
    </motion.div>
  );
}

function DailyRewards({ onClaim }: { onClaim: () => void }) {
  const s = useGame();
  const today = dateKey();
  const claimedToday = s.daily.last === today;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const continuing = s.daily.last === dateKey(y) || claimedToday;
  const streak = continuing ? s.daily.streak : 0;
  const nextDay = claimedToday ? streak : (streak % 7) + 1;
  return (
    <div className="stack center">
      <p style={{ margin: 0 }}>Come back every day — day 7 is a jackpot!</p>
      <div className="daily-grid">
        {DAILY_REWARDS.map((r, i) => {
          const day = i + 1;
          const got = claimedToday ? day <= streak : day < nextDay && continuing;
          const isNext = !claimedToday && day === nextDay;
          return (
            <div key={i} className={`daily-day ${got ? 'got' : ''} ${isNext ? 'next' : ''} ${day === 7 ? 'big' : ''}`}>
              <div className="display fine">Day {day}</div>
              <Coin size={day === 7 ? 40 : 30} />
              <div className="display">{r.coins}</div>
              {r.booster && <div className="fine">+1 {r.booster === 'pin' ? 'Pin' : r.booster === 'cutter' ? 'Slicer' : 'Shuffle'}</div>}
              {r.stars && <div className="fine">+{r.stars} ★</div>}
              {got && <div className="daily-check">✓</div>}
            </div>
          );
        })}
      </div>
      <button className="btn green block" disabled={claimedToday} onClick={() => { const d = s.claimDaily(); if (d) { sfx.coin(); onClaim(); toast(`Day ${d} reward claimed!`, <Coin size={22} />); } }}>
        {claimedToday ? 'Come back tomorrow!' : 'Claim'}
      </button>
    </div>
  );
}

function BeforeAfter({ before, after, up, lvl, city, onDone }: { before: Record<string, number>; after: Record<string, number>; up: Upgrade; lvl: number; city: import('../game/levels').CityId; onDone: () => void }) {
  const [wipe, setWipe] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + 500;
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - start) / 1400));
      setWipe(1 - (1 - k) ** 3);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const rb = Object.values(before).reduce((a, b) => a + b, 0);
  return (
    <div className="stack center">
      <div className="ba">
        <div className="ba-layer"><Restaurant upgrades={before} city={city} rating={rb} still /></div>
        <div className="ba-layer" style={{ clipPath: `inset(0 ${100 - wipe * 100}% 0 0)` }}><Restaurant upgrades={after} city={city} rating={rb + 1} still highlight={up.id} /></div>
        <div className="ba-handle" style={{ left: `${wipe * 100}%` }} />
        <span className="ba-tag before display">BEFORE</span>
        <span className="ba-tag after display" style={{ opacity: wipe }}>AFTER</span>
      </div>
      <div className="display cream" style={{ fontSize: 24 }}>{up.levels[lvl].name}</div>
      <div className="cream">{up.levels[lvl].blurb}</div>
      <div className="reward-row"><div className="reward-chip">+1 Restaurant rating</div><div className="reward-chip pts">+15 pts</div></div>
      <input type="range" min="0" max="100" value={Math.round(wipe * 100)} onChange={(e) => setWipe(Number(e.target.value) / 100)} className="ba-range" aria-label="Compare before and after" />
      <button className="btn gold block" onClick={() => { sfx.tap(); onDone(); }}>Awesome!</button>
    </div>
  );
}

/** small iconic art for each upgrade in the build list */
export function UpgradeArt({ id, lvl }: { id: string; lvl: number }) {
  const ups: Record<string, number> = Object.fromEntries(UPGRADES.map((u) => [u.id, 0]));
  ups[id] = lvl;
  const view: Record<string, string> = {
    oven: '245 120 110 110', counter: '170 110 100 100', seating: '120 160 140 140', arcade: '270 170 100 100', decor: '90 150 200 200',
    floor: '80 140 250 160', sign: '250 70 110 110', patio: '290 130 130 130', roof: '115 -20 170 150', uniform: '180 140 70 70',
  };
  return <div className="bc-art-in"><Restaurant upgrades={ups} city="hollywood" rating={0} still viewBox={view[id]} only={id} /></div>;
}

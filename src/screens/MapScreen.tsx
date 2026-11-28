import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { CityBackdrop } from '../art/Restaurant';
import { Mascot } from '../art/Mascot';
import { Coin, Lock, Star } from '../art/Icons';
import { sfx } from '../audio/sfx';
import { CITIES, type City } from '../game/catalog';
import { LEVELS } from '../game/levels';
import { useGame } from '../state/store';
import { useNav } from '../state/nav';
import { BottomNav, TopHud } from '../ui/Hud';
import { toast } from '../ui/kit';

const REGION_H = 620;
const NODE_X = [32, 68, 40, 70, 36];
const NODE_Y = [540, 450, 360, 280, 200];

export function MapScreen() {
  const s = useGame();
  const ask = useNav((n) => n.ask);
  const go = useNav((n) => n.go);
  const scroller = useRef<HTMLDivElement>(null);
  const cities = [...CITIES].reverse();

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const idx = CITIES.findIndex((c) => s.unlocked >= c.firstLevel && s.unlocked <= c.lastLevel);
    const ci = idx < 0 ? CITIES.length - 1 : idx;
    const local = Math.min(4, Math.max(0, s.unlocked - CITIES[ci].firstLevel));
    const top = (CITIES.length - 1 - ci) * REGION_H + NODE_Y[local] - el.clientHeight / 2;
    el.scrollTop = Math.max(0, top);
  }, [s.unlocked]);

  const openCity = (c: City) => {
    if (s.locations[c.id].open) { s.set(() => ({ city: c.id })); sfx.tap(); go({ name: 'home' }); return; }
    if (s.unlocked < c.firstLevel) { sfx.bad(); toast(`Reach Level ${c.firstLevel} to unlock ${c.name}`); return; }
    if (s.openCity(c.id)) { sfx.build(); toast(`Doughbrik's ${c.name} is open for business!`); go({ name: 'home' }); }
    else { sfx.bad(); toast(`You need ${c.openCost.toLocaleString()} coins to open here`); }
  };

  return (
    <div className="screen map">
      <TopHud />
      <div className="map-scroll scroll" ref={scroller}>
        {cities.map((c) => {
          const locked = s.unlocked < c.firstLevel;
          const loc = s.locations[c.id];
          const nodes = LEVELS.filter((l) => l.city === c.id);
          return (
            <section key={c.id} className={`region ${locked ? 'locked' : ''}`} style={{ height: REGION_H, ['--ground' as string]: c.palette.ground }}>
              <div className="region-art"><CityBackdrop city={c.id} /></div>
              <div className="region-ground" />
              <svg className="region-path" viewBox={`0 0 100 ${REGION_H}`} preserveAspectRatio="none">
                <path d={pathD()} fill="none" stroke="#fff4dd" strokeWidth="3.2" strokeDasharray="0.1 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 12 }} />
              </svg>
              <div className="region-head">
                <div className="region-title">
                  <div className="script stroke-sm cream" style={{ fontSize: 36 }}>{c.name}</div>
                  <div className="fine cream">{c.tagline}</div>
                </div>
                <button className={`btn tiny ${loc.open ? 'cream' : locked ? 'cream' : 'gold'}`} onClick={() => openCity(c)}>
                  {loc.open ? (s.city === c.id ? 'Your shop' : 'Visit shop') : locked ? <><Lock size={14} /> Lv {c.firstLevel}</> : <>Open <Coin size={14} /> {c.openCost.toLocaleString()}</>}
                </button>
              </div>
              <div className="region-unlocks fine">Unlocks: {c.id === 'hollywood' ? 'Hollywood Shades outfit' : `${outfitName(c.outfit)} outfit`} · {c.pizza === 'walkoffame' ? 'Walk of Fame' : 'Epic'} recipe</div>
              {nodes.map((l, i) => {
                const done = (s.levelStars[l.id] ?? 0) > 0;
                const current = l.id === s.unlocked;
                const avail = l.id <= s.unlocked;
                return (
                  <div key={l.id} className="node-wrap" style={{ left: `${NODE_X[i]}%`, top: NODE_Y[i] }}>
                    {current && (
                      <motion.div className="node-avatar" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
                        <div className="avatar-ring"><Mascot outfit={s.outfit} size={46} style={{ marginTop: 6 }} /></div>
                      </motion.div>
                    )}
                    <button className={`node ${done ? 'done' : ''} ${current ? 'current' : ''} ${!avail ? 'locked' : ''} ${l.hard ? 'hard' : ''}`}
                      onClick={() => { if (avail) { sfx.tap(); ask(l); } else { sfx.bad(); toast(`Beat Level ${s.unlocked} first!`); } }}>
                      <span className="display">{l.id}</span>
                    </button>
                    {done && (
                      <div className="node-stars">{[0, 1, 2].map((k) => <Star key={k} size={16} dim={k >= (s.levelStars[l.id] ?? 0)} />)}</div>
                    )}
                    {l.hard && avail && !done && <div className="hard-tag display">HARD</div>}
                  </div>
                );
              })}
              {locked && (
                <div className="region-lock">
                  <Lock size={54} />
                  <div className="display stroke-sm cream" style={{ fontSize: 22 }}>Reach Level {c.firstLevel}</div>
                </div>
              )}
            </section>
          );
        })}
        <div className="map-foot display cream">More cities coming soon…</div>
      </div>
      <p className="map-disclaimer">In-game locations are fictional expansions, not real Doughbrik's restaurants.</p>
      <BottomNav />
    </div>
  );
}

function pathD() {
  const p = NODE_Y.map((y, i) => [NODE_X[i], y]);
  let d = `M${NODE_X[0]} ${REGION_H + 40}`;
  let prev = [NODE_X[0], REGION_H + 40];
  for (const [x, y] of [...p, [50, -40]]) {
    const my = (prev[1] + y) / 2;
    d += ` C${prev[0]} ${my} ${x} ${my} ${x} ${y}`;
    prev = [x, y];
  }
  return d;
}

function outfitName(id: string) {
  return ({ tux: 'Top Hat', surfer: 'Surf Lei', cowboy: 'High Roller', newsboy: 'Newsboy', sunhat: 'Sun Hat', bowler: 'Bowler', headband: 'Headband', shades: 'Shades' } as Record<string, string>)[id] ?? id;
}

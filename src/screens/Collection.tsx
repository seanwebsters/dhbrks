import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Pizza, ToppingIcon } from '../art/Pizza';
import { Coin, Lock } from '../art/Icons';
import { sfx, haptic } from '../audio/sfx';
import { PIZZAS, RARITY_COLORS, TOPPINGS, type PizzaRecipe } from '../game/catalog';
import { pizzaProgress, useGame, type CustomPizza } from '../state/store';
import { BottomNav, TopHud } from '../ui/Hud';
import { Confetti, Modal, Progress, Sparkles, toast } from '../ui/kit';
import { sharePizzaCard } from '../lib/share';

type T = 'book' | 'lab' | 'mine';

export function Collection() {
  const [tab, setTab] = useState<T>('book');
  return (
    <div className="screen collection">
      <TopHud />
      <div className="page">
        <div className="page-title">
          <div className="script stroke-sm cream" style={{ fontSize: 38 }}>{tab === 'lab' ? 'Create Signature Pizzas' : 'Recipe Book'}</div>
        </div>
        <div className="seg dark">
          <button className={tab === 'book' ? 'on' : ''} onClick={() => { sfx.tap(); setTab('book'); }}>Recipes</button>
          <button className={tab === 'lab' ? 'on' : ''} onClick={() => { sfx.tap(); setTab('lab'); }}>Pizza Lab</button>
          <button className={tab === 'mine' ? 'on' : ''} onClick={() => { sfx.tap(); setTab('mine'); }}>My Pizzas</button>
        </div>
        <div className="page-body scroll">
          {tab === 'book' && <RecipeBook />}
          {tab === 'lab' && <PizzaLab onSaved={() => setTab('mine')} />}
          {tab === 'mine' && <MyPizzas onNew={() => setTab('lab')} />}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

function RecipeBook() {
  const s = useGame();
  const [open, setOpen] = useState<PizzaRecipe | null>(null);
  const [baked, setBaked] = useState(0);
  const owned = s.pizzas.length;
  const ready = PIZZAS.filter((p) => !s.pizzas.includes(p.id) && pizzaProgress(s, p).ready).length;
  const names = ['Pepperoni', 'Mozzarella', 'Tomato', 'Basil', 'Mushroom', 'Slice'];
  return (
    <div className="stack">
      <div className="panel-green collect-head">
        <div className="display" style={{ fontSize: 20 }}>{owned} / {PIZZAS.length} Collected</div>
        <Progress value={owned} max={PIZZAS.length} height={16} />
        {ready > 0 && <div className="fine gold" style={{ marginTop: 6 }}>{ready} recipe{ready > 1 ? 's' : ''} ready to bake!</div>}
        <div className="pantry">
          {names.map((n, i) => (
            <div key={n} className="pantry-item" title={n}>
              <svg viewBox="0 0 100 100" width="28" height="28"><use href={`#pc-${i}`} width="100" height="100" /></svg>
              <span className="display">{s.ingredients[i].toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div className="fine" style={{ opacity: 0.8 }}>Your pantry fills up with every ingredient you match.</div>
      </div>
      <div className="card-grid">
        {PIZZAS.map((p, i) => {
          const have = s.pizzas.includes(p.id);
          const prog = pizzaProgress(s, p);
          const rc = RARITY_COLORS[p.rarity];
          return (
            <motion.button key={p.id} className={`pizza-card ${have ? 'have' : ''} ${prog.ready && !have ? 'ready' : ''}`} style={{ ['--edge' as string]: rc.edge, ['--bg' as string]: rc.bg }}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }} onClick={() => { sfx.tap(); setOpen(p); }}>
              <div className="pc-rarity display" style={{ color: rc.text }}>{p.rarity}</div>
              <div className={`pc-art ${have || prog.ready ? '' : 'mystery'}`}>
                <Pizza sauce={p.sauce} toppings={p.toppings} seed={i * 13 + 5} size={84} id={`rb${i}`} />
                {!have && !prog.ready && <div className="pc-lock"><Lock size={26} /></div>}
              </div>
              <div className="pc-name display">{have ? p.name : prog.ready ? 'Ready to bake!' : '???'}</div>
              {!have && <Progress value={prog.frac} max={1} height={8} />}
            </motion.button>
          );
        })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} wide>
        {open && <RecipeDetail p={open} onBake={() => { setBaked((b) => b + 1); }} />}
      </Modal>
      <Confetti run={baked} />
    </div>
  );
}

function RecipeDetail({ p, onBake }: { p: PizzaRecipe; onBake: () => void }) {
  const s = useGame();
  const have = s.pizzas.includes(p.id);
  const prog = pizzaProgress(s, p);
  const rc = RARITY_COLORS[p.rarity];
  const [flash, setFlash] = useState(false);
  const idx = PIZZAS.indexOf(p);
  return (
    <div className="stack center recipe-detail" style={{ ['--edge' as string]: rc.edge }}>
      <div className="rarity-badge display" style={{ background: rc.edge }}>{p.rarity}</div>
      <div className="detail-art">
        <Sparkles n={have ? 8 : 0} />
        <motion.div animate={flash ? { scale: [0.4, 1.15, 1], rotate: [0, 360] } : {}} transition={{ duration: 0.8 }}>
          <div className={have || flash ? '' : 'mystery'}><Pizza sauce={p.sauce} toppings={p.toppings} seed={idx * 13 + 5} size={190} id={`rd${idx}`} spin={have} /></div>
        </motion.div>
      </div>
      <div className="script" style={{ fontSize: 36, color: 'var(--red-deep)' }}>{have || prog.ready ? p.name : 'Secret Recipe'}</div>
      <p style={{ margin: 0 }}>{have || prog.ready ? p.blurb : 'Keep matching ingredients to reveal this recipe.'}</p>
      {!have && (
        <div className="reqs">
          {prog.parts.map((x) => (
            <div key={x.label} className="req">
              <span className="fine">{x.label}</span>
              <Progress value={x.have} max={x.need} height={14} label={`${x.have}/${x.need}`} color={x.have >= x.need ? '#3fa34d' : 'var(--gold)'} />
            </div>
          ))}
        </div>
      )}
      {have ? (
        <button className="btn cream block" onClick={() => { sfx.tap(); void sharePizzaCard({ name: p.name, sauce: p.sauce, crust: 'classic', cheese: 'mozz', toppings: p.toppings, seed: idx * 13 + 5, rarity: p.rarity }); }}>Share Card</button>
      ) : (
        <button className="btn green block" disabled={!prog.ready} onClick={() => { s.bakePizza(p); setFlash(true); sfx.win(); haptic([20, 30, 60]); onBake(); toast(<>Baked {p.name}! +{p.reward}</>, <Coin size={22} />); }}>
          {prog.ready ? <>Bake it! &nbsp;<Coin size={20} /> +{p.reward}</> : 'Not ready yet'}
        </button>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Pizza Lab
const CRUSTS = [{ id: 'classic', name: 'Classic' }, { id: 'thin', name: 'NY Thin' }, { id: 'deep', name: 'Deep Dish' }];
const SAUCES = [{ id: 'red', name: 'Tomato', c: '#d8361f' }, { id: 'white', name: 'Garlic Cream', c: '#f6ead2' }, { id: 'pesto', name: 'Pesto', c: '#5c9a32' }, { id: 'bbq', name: 'BBQ', c: '#7a2b14' }];
const CHEESES = [{ id: 'mozz', name: 'Mozzarella' }, { id: 'extra', name: 'Extra Cheesy' }, { id: 'none', name: 'No Cheese' }];
const ADJ = ['Sunset', 'Hot Honey', 'Boulevard', 'Neon', 'Golden', 'Red Carpet', 'Midnight', 'Cheesy', 'Supreme', 'Hollywood'];
const NOUN = ['Hustle', 'Dream', 'Classic', 'Legend', 'Special', 'Blockbuster', 'Remix', 'Slice', 'Premiere', 'Encore'];

export function pizzaStats(p: { toppings: string[]; cheese: string; crust: string }): [string, number][] {
  const spice = p.toppings.reduce((a, t) => a + (TOPPINGS.find((x) => x.id === t)?.spice ?? 0), 0);
  const cheese = (p.cheese === 'extra' ? 3 : p.cheese === 'mozz' ? 2 : 0) + p.toppings.filter((t) => t === 'mozz').length * 2;
  const crunch = p.crust === 'thin' ? 4 : p.crust === 'deep' ? 2 : 3;
  return [['Spice', Math.min(5, spice)], ['Cheese', Math.min(5, cheese)], ['Crunch', crunch]];
}

function PizzaLab({ onSaved }: { onSaved: () => void }) {
  const s = useGame();
  const [crust, setCrust] = useState('classic');
  const [sauce, setSauce] = useState('red');
  const [cheese, setCheese] = useState('mozz');
  const [tops, setTops] = useState<string[]>(['pepperoni', 'basil']);
  const [name, setName] = useState('');
  const [seed, setSeed] = useState(11);
  const [made, setMade] = useState<CustomPizza | null>(null);
  const [burst, setBurst] = useState(0);
  const toggle = (t: string) => {
    sfx.pop();
    setSeed((x) => x + 1);
    setTops((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : cur.length >= 6 ? (toast('Max 6 toppings — keep it classy!'), cur) : [...cur, t]));
  };
  const randomName = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`;
  const create = () => {
    const pz: CustomPizza = { id: `c${Date.now()}`, name: name.trim() || randomName(), sauce, crust, cheese, toppings: tops, createdAt: Date.now() };
    s.set((st) => ({ custom: [pz, ...st.custom].slice(0, 30), stats: { ...st.stats, lab: st.stats.lab + 1 }, points: st.points + (st.custom.length === 0 ? 30 : 5) }));
    sfx.win();
    haptic([20, 30, 50]);
    setMade(pz);
    setBurst((b) => b + 1);
  };
  const stats = pizzaStats({ toppings: tops, cheese, crust });
  return (
    <div className="stack">
      <div className="panel-green lab-stage">
        <Sparkles n={5} />
        <div className="peel" />
        <AnimatePresence mode="popLayout">
          <motion.div key={`${sauce}${cheese}${crust}${tops.join()}`} initial={{ scale: 0.9, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <Pizza sauce={sauce} cheese={cheese} crust={crust} toppings={tops} seed={seed} size={210} id="lab" />
          </motion.div>
        </AnimatePresence>
        <div className="lab-stats">
          {stats.map(([l, v]) => <div key={l}><span className="fine cream">{l}</span><div className="pips">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < v ? 'on' : ''} />)}</div></div>)}
        </div>
      </div>
      <Chooser label="Crust" options={CRUSTS} value={crust} onChange={(v) => { setCrust(v); sfx.tap(); }} />
      <Chooser label="Sauce" options={SAUCES} value={sauce} onChange={(v) => { setSauce(v); sfx.tap(); }} />
      <Chooser label="Cheese" options={CHEESES} value={cheese} onChange={(v) => { setCheese(v); sfx.tap(); }} />
      <div>
        <div className="chooser-lbl display">Toppings <span className="fine">({tops.length}/6)</span></div>
        <div className="topping-grid">
          {TOPPINGS.map((t) => (
            <button key={t.id} className={`topping ${tops.includes(t.id) ? 'on' : ''}`} onClick={() => toggle(t.id)}>
              <ToppingIcon t={t.id} size={30} />
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="name-row">
        <input className="name-input" placeholder="Name your pizza…" maxLength={22} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn small cream" onClick={() => { setName(randomName()); sfx.tap(); }} aria-label="Random name"><svg viewBox="-50 -50 100 100" width="24" height="24"><rect x="-38" y="-38" width="76" height="76" rx="16" fill="#fff" stroke="#2b160f" strokeWidth="8" /><circle cx="-16" cy="-16" r="8" fill="#e2382b" /><circle r="8" fill="#e2382b" /><circle cx="16" cy="16" r="8" fill="#e2382b" /></svg></button>
      </div>
      <button className="btn block" style={{ fontSize: 24 }} onClick={create}>Create</button>
      <Confetti run={burst} />
      <Modal open={!!made} onClose={() => setMade(null)} title="New Creation!" tone="green">
        {made && (
          <div className="stack center">
            <CustomCard p={made} />
            <div className="row">
              <button className="btn cream small" onClick={() => { void sharePizzaCard({ ...made, seed: made.createdAt % 997, stats: pizzaStats(made) }); s.set((st) => ({ stats: { ...st.stats, shared: st.stats.shared + 1 } })); }}>Share Card</button>
              <button className="btn green small" onClick={() => { setMade(null); onSaved(); }}>My Pizzas</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Chooser({ label, options, value, onChange }: { label: string; options: { id: string; name: string; c?: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="chooser-lbl display">{label}</div>
      <div className="chooser">
        {options.map((o) => (
          <button key={o.id} className={`chip ${value === o.id ? 'on' : ''}`} onClick={() => onChange(o.id)}>
            {o.c && <i style={{ background: o.c }} />}{o.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CustomCard({ p }: { p: CustomPizza }) {
  return (
    <div className="custom-card">
      <div className="cc-head display">DOUGHBRIK'S PIZZA LAB</div>
      <div className="cc-art"><Pizza sauce={p.sauce} cheese={p.cheese} crust={p.crust} toppings={p.toppings} seed={p.createdAt % 997} size={170} id={p.id} /></div>
      <div className="script cc-name">{p.name}</div>
      <div className="fine">{p.toppings.map((t) => TOPPINGS.find((x) => x.id === t)?.name).join(' · ') || 'Just cheese. Respect.'}</div>
      <div className="cc-stats">
        {pizzaStats(p).map(([l, v]) => <div key={l}><span className="fine">{l}</span><div className="pips">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k < v ? 'on' : ''} />)}</div></div>)}
      </div>
    </div>
  );
}

function MyPizzas({ onNew }: { onNew: () => void }) {
  const s = useGame();
  const [open, setOpen] = useState<CustomPizza | null>(null);
  if (!s.custom.length)
    return (
      <div className="empty panel">
        <Pizza toppings={['pepperoni']} size={110} id="empty" />
        <div className="display" style={{ fontSize: 20 }}>No creations yet</div>
        <p className="fine">Design a pizza in the Lab, name it, and share the card with friends.</p>
        <button className="btn green" onClick={onNew}>Open Pizza Lab</button>
      </div>
    );
  return (
    <div className="card-grid">
      {s.custom.map((p) => (
        <button key={p.id} className="pizza-card have" style={{ ['--edge' as string]: '#e2382b', ['--bg' as string]: '#fff4dd' }} onClick={() => { sfx.tap(); setOpen(p); }}>
          <div className="pc-art"><Pizza sauce={p.sauce} cheese={p.cheese} crust={p.crust} toppings={p.toppings} seed={p.createdAt % 997} size={84} id={`m${p.id}`} /></div>
          <div className="pc-name display">{p.name}</div>
        </button>
      ))}
      <Modal open={!!open} onClose={() => setOpen(null)}>
        {open && (
          <div className="stack center">
            <CustomCard p={open} />
            <div className="row">
              <button className="btn cream small" onClick={() => { void sharePizzaCard({ ...open, seed: open.createdAt % 997, stats: pizzaStats(open) }); }}>Share</button>
              <button className="btn small" onClick={() => { s.set((st) => ({ custom: st.custom.filter((x) => x.id !== open.id) })); setOpen(null); sfx.tap(); }}>Delete</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

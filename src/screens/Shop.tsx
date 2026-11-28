import { motion } from 'framer-motion';
import { useState } from 'react';
import { BoosterIcon, Coin, Heart, SideIcon, Star } from '../art/Icons';
import { Mascot } from '../art/Mascot';
import { sfx, haptic } from '../audio/sfx';
import { MAX_HEARTS, useGame } from '../state/store';
import { BottomNav, TopHud } from '../ui/Hud';
import { Confetti, Modal, fmtTime, toast, useNow } from '../ui/kit';

const FREE_EVERY = 4 * 60 * 60 * 1000;

export function Shop() {
  const s = useGame();
  const now = useNow(1000);
  const [burst, setBurst] = useState(0);
  const [demoPack, setDemoPack] = useState<null | { coins: number; name: string }>(null);
  const freeLeft = s.shopFreeAt + FREE_EVERY - now;

  const pay = (coins: number, fn: () => void, label: string) => {
    if (s.coins < coins) { sfx.bad(); toast('Not enough coins — win some levels!'); return; }
    s.set((st) => ({ coins: st.coins - coins }));
    fn();
    sfx.coin();
    haptic(15);
    toast(`${label} added!`);
  };
  const addBooster = (k: 'pin' | 'cutter' | 'shuffle', n: number) => s.set((st) => ({ boosters: { ...st.boosters, [k]: st.boosters[k] + n } }));

  return (
    <div className="screen shop">
      <TopHud />
      <div className="page">
        <div className="page-title"><div className="script stroke-sm cream" style={{ fontSize: 40 }}>Doughbrik's Shop</div></div>
        <div className="page-body scroll">
          {/* free gift */}
          <div className="shop-hero panel-green">
            <motion.div animate={freeLeft <= 0 ? { rotate: [0, -8, 8, -4, 0] } : {}} transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 1 }}>
              <SideIcon name="gift" size={70} />
            </motion.div>
            <div style={{ flex: 1 }}>
              <div className="display" style={{ fontSize: 22 }}>Free Pizza Box</div>
              <div className="fine cream">A free gift every 4 hours</div>
            </div>
            <button className="btn gold small" disabled={freeLeft > 0} onClick={() => {
              const b = (['pin', 'cutter', 'shuffle'] as const)[Math.floor(Math.random() * 3)];
              s.set((st) => ({ shopFreeAt: Date.now(), coins: st.coins + 120, boosters: { ...st.boosters, [b]: st.boosters[b] + 1 } }));
              sfx.win(); setBurst((x) => x + 1); toast(`+120 coins and a free ${b === 'pin' ? 'Rolling Pin' : b === 'cutter' ? 'Slicer' : 'Lazy Susan'}!`, <Coin size={22} />);
            }}>{freeLeft > 0 ? fmtTime(freeLeft) : 'Open!'}</button>
          </div>

          <ShopSection title="Kitchen Tools">
            <Item art={<BoosterIcon name="pin" size={54} />} name="Rolling Pin ×3" desc="Flatten any single piece or box." price={300} onBuy={() => pay(300, () => addBooster('pin', 3), 'Rolling Pins')} count={s.boosters.pin} />
            <Item art={<BoosterIcon name="cutter" size={54} />} name="Slicer ×3" desc="Slice an entire row clean." price={450} onBuy={() => pay(450, () => addBooster('cutter', 3), 'Slicers')} count={s.boosters.cutter} />
            <Item art={<BoosterIcon name="shuffle" size={54} />} name="Lazy Susan ×3" desc="Spin the board for fresh matches." price={300} onBuy={() => pay(300, () => addBooster('shuffle', 3), 'Lazy Susans')} count={s.boosters.shuffle} />
            <Item art={<div className="bundle"><BoosterIcon name="pin" size={36} /><BoosterIcon name="cutter" size={36} /><BoosterIcon name="shuffle" size={36} /></div>} name="Chef's Toolkit" desc="5 of each tool. Best value!" price={1500} tag="-35%" onBuy={() => pay(1500, () => { addBooster('pin', 5); addBooster('cutter', 5); addBooster('shuffle', 5); }, "Chef's Toolkit")} />
          </ShopSection>

          <ShopSection title="Hearts & Stars">
            <Item art={<Heart size={54} />} name="Refill Hearts" desc={`Back to ${MAX_HEARTS} hearts instantly.`} price={600} disabled={s.hearts >= MAX_HEARTS} onBuy={() => pay(600, () => s.refillHearts(), 'Hearts')} />
            <Item art={<div className="bundle"><Star size={40} /><Star size={48} /><Star size={40} /></div>} name="Star Pack ×3" desc="Build upgrades sooner." price={2000} onBuy={() => pay(2000, () => s.set((st) => ({ stars: st.stars + 3 })), 'Stars')} />
          </ShopSection>

          <ShopSection title="Mascot Style">
            <Item art={<Mascot outfit="chef" size={64} />} name="Chef's Toque" desc="The tallest hat on Sunset." price={1200} disabled={s.outfits.includes('chef')} owned={s.outfits.includes('chef')}
              onBuy={() => pay(1200, () => s.set((st) => ({ outfits: [...st.outfits, 'chef'], outfit: 'chef' })), "Chef's Toque")} />
          </ShopSection>

          <ShopSection title="Dough Dollars" note="Demo store — purchases are simulated. No payment is taken.">
            {[{ coins: 1000, name: 'Pouch of Dough', price: '$0.99' }, { coins: 3500, name: 'Tray of Dough', price: '$2.99', tag: 'POPULAR' }, { coins: 12000, name: 'Truckload of Dough', price: '$9.99', tag: 'BEST VALUE' }].map((p, i) => (
              <Item key={p.name} art={<div className="coin-stack">{Array.from({ length: i + 2 }).map((_, k) => <Coin key={k} size={34} style={{ marginLeft: k ? -18 : 0, marginTop: (k % 2) * 8 }} />)}</div>}
                name={`${p.coins.toLocaleString()} coins`} desc={p.name} priceLabel={p.price} tag={p.tag} onBuy={() => { sfx.tap(); setDemoPack({ coins: p.coins, name: p.name }); }} />
            ))}
          </ShopSection>
          <div style={{ height: 20 }} />
        </div>
      </div>
      <BottomNav />
      <Confetti run={burst} />
      <Modal open={!!demoPack} onClose={() => setDemoPack(null)} title="Demo Purchase">
        {demoPack && (
          <div className="stack center">
            <Coin size={80} />
            <div className="display" style={{ fontSize: 24 }}>{demoPack.coins.toLocaleString()} coins</div>
            <div className="demo-banner small"><span className="demo-tag">DEMO</span> This prototype has no real payments. Coins are granted for free so you can explore.</div>
            <button className="btn green block" onClick={() => { s.set((st) => ({ coins: st.coins + demoPack.coins })); sfx.win(); setBurst((x) => x + 1); setDemoPack(null); }}>Add coins (free demo)</button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ShopSection({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="shop-section">
      <div className="ribbon display shop-ribbon">{title}</div>
      {note && <div className="fine cream center" style={{ margin: '6px 0' }}>{note}</div>}
      <div className="shop-grid">{children}</div>
    </section>
  );
}

function Item({ art, name, desc, price, priceLabel, onBuy, tag, disabled, owned, count }: {
  art: React.ReactNode; name: string; desc: string; price?: number; priceLabel?: string; onBuy: () => void; tag?: string; disabled?: boolean; owned?: boolean; count?: number;
}) {
  return (
    <div className="shop-item panel">
      {tag && <div className="shop-tag display">{tag}</div>}
      {count !== undefined && <div className="shop-count display">Own {count}</div>}
      <div className="si-art">{art}</div>
      <div className="display si-name">{name}</div>
      <div className="fine si-desc">{desc}</div>
      <button className="btn small green block" disabled={disabled} onClick={onBuy}>
        {owned ? 'Owned' : priceLabel ?? <><Coin size={18} /> {price!.toLocaleString()}</>}
      </button>
    </div>
  );
}

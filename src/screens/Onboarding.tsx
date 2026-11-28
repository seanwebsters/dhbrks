import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { BRAND, Mascot } from '../art/Mascot';
import { Restaurant } from '../art/Restaurant';
import { sfx, startMusic, unlockAudio } from '../audio/sfx';
import { useGame } from '../state/store';

export function Logo({ width = 320 }: { width?: number }) {
  return <img className="logo-img" src={BRAND.logo} width={width} alt="Doughbrik's Pizza: The Game" draggable={false} />;
}

const LINES = [
  <>Welcome to <b>Hollywood</b>, chef! I'm Doughbrik.</>,
  <>Sunset Boulevard just handed you the keys to <b>your very own pizza shop</b>!</>,
  <>It's a little… rustic. Match ingredients to earn <b>stars</b>, then use them to build it into an <b>empire</b>!</>,
];

export function Onboarding({ onPlay }: { onPlay: () => void }) {
  const [step, setStep] = useState(0);
  const blank = useGame((s) => s.locations.hollywood.upgrades);
  const next = () => {
    unlockAudio();
    startMusic();
    sfx.tap();
    if (step < LINES.length) setStep(step + 1);
    else onPlay();
  };
  return (
    <div className="screen onboarding" onClick={next}>
      <div className="ob-scene">
        <Restaurant upgrades={blank} city="hollywood" rating={0} />
      </div>
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="title" className="ob-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -40 }}>
            <motion.div initial={{ scale: 0.3, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}>
              <Logo />
            </motion.div>
            <motion.img className="ob-mascot-real" src={BRAND.pizza} alt="" draggable={false} initial={{ x: -260 }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 18, delay: 0.5 }} />
            <div className="ob-tag display stroke-sm cream">Match, cook & build your Doughbrik's empire</div>
            <motion.div className="btn green ob-start" animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.3 }}>Tap to start</motion.div>
          </motion.div>
        ) : (
          <motion.div key={`l${step}`} className="ob-dialog" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }}>
            <Mascot body wave size={130} mood={step === 3 ? 'wink' : 'happy'} />
            <div className="speech big">
              <div>{LINES[step - 1]}</div>
              <div className="ob-next">
                {step < LINES.length ? <span className="fine">Tap to continue ▸</span> : <button className="btn green small" onClick={(e) => { e.stopPropagation(); next(); }}>Let's cook!</button>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {step > 0 && <button className="ob-skip" onClick={(e) => { e.stopPropagation(); sfx.tap(); onPlay(); }}>Skip</button>}
    </div>
  );
}

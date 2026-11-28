import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { PieceSprites } from './art/PieceSprites';
import { Coin, Heart } from './art/Icons';
import { Mascot } from './art/Mascot';
import { sfx, startMusic, stopMusic, unlockAudio } from './audio/sfx';
import { GameScreen, GoalIcon } from './game/GameScreen';
import { LEVELS, LEVEL_COUNT } from './game/levels';
import { cityForLevel } from './game/catalog';
import { useGame, MAX_HEARTS, HEART_REGEN_MS } from './state/store';
import { useNav, type Route } from './state/nav';
import { Home, MascotSays } from './screens/Home';
import { MapScreen } from './screens/MapScreen';
import { Collection } from './screens/Collection';
import { Rewards } from './screens/Rewards';
import { Shop } from './screens/Shop';
import { Social } from './screens/Social';
import { Onboarding } from './screens/Onboarding';
import { Modal, Toasts, fmtTime, useNow } from './ui/kit';

if (import.meta.env.DEV) Object.assign(window, { __nav: useNav, __game: useGame, __levels: LEVELS });

export default function App() {
  const route = useNav((n) => n.route);
  const go = useNav((n) => n.go);
  const tutorial = useGame((s) => s.tutorial);
  const music = useGame((s) => s.settings.music);
  const syncHearts = useGame((s) => s.syncHearts);
  const [challenge, setChallenge] = useState<{ from: string; level: number; score: number } | null>(null);

  useEffect(() => {
    syncHearts();
    const t = setInterval(syncHearts, 10_000);
    return () => clearInterval(t);
  }, [syncHearts]);

  useEffect(() => {
    if (!music) { stopMusic(); return; }
    const start = () => { unlockAudio(); startMusic(); };
    window.addEventListener('pointerdown', start, { once: true });
    return () => window.removeEventListener('pointerdown', start);
  }, [music]);

  // friend challenge deep link
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('challenge');
    if (!q) return;
    try {
      const d = JSON.parse(atob(decodeURIComponent(q)));
      if (d && typeof d.level === 'number') setChallenge({ from: String(d.from).slice(0, 20), level: Math.max(1, Math.min(LEVEL_COUNT, d.level)), score: Number(d.score) || 0 });
    } catch { /* ignore malformed links */ }
    history.replaceState(null, '', location.pathname);
  }, []);

  const startTutorial = () => {
    useGame.getState().set(() => ({ onboarded: true, tutorial: 'firstLevel' }));
    go({ name: 'game', level: LEVELS[0], mode: 'level', key: Date.now(), tutorial: true });
  };

  const showIntro = tutorial === 'intro' && route.name !== 'game';

  return (
    <>
      <div className="backdrop" />
      <div className="app">
        <PieceSprites />
        <AnimatePresence initial={false}>
          <motion.div key={route.name === 'game' ? `game${route.key}` : route.name} className="route"
            initial={{ opacity: 0, scale: route.name === 'game' ? 1.05 : 1 }}
            animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {route.name === 'home' && <Home />}
            {route.name === 'map' && <MapScreen />}
            {route.name === 'collection' && <Collection />}
            {route.name === 'rewards' && <Rewards />}
            {route.name === 'shop' && <Shop />}
            {route.name === 'social' && <Social tab={route.tab} />}
            {route.name === 'game' && <GameRoute route={route} />}
          </motion.div>
        </AnimatePresence>
        {showIntro && <Onboarding onPlay={startTutorial} />}
        <AnimatePresence>
          {tutorial === 'firstLevel' && route.name === 'home' && (
            <MascotSays key="retry" text={<>Let's finish your very first pizza order! Match 3 or more to win.</>} cta="Play Level 1" onClick={startTutorial} />
          )}
        </AnimatePresence>
        <LevelStart />
        <Modal open={!!challenge} onClose={() => setChallenge(null)} title="You've Been Challenged!">
          {challenge && (
            <div className="stack center">
              <Mascot mood="wow" size={90} />
              <p style={{ margin: 0 }}><b>{challenge.from}</b> scored <b>{challenge.score.toLocaleString()}</b> on <b>Level {challenge.level}</b>. Can you beat it?</p>
              <button className="btn green block" onClick={() => {
                const c = challenge;
                setChallenge(null);
                const s = useGame.getState();
                if (s.tutorial !== 'done') s.set(() => ({ onboarded: true, tutorial: 'done' }));
                if (s.unlocked < c.level) s.set(() => ({ unlocked: c.level }));
                useNav.getState().ask(LEVELS[c.level - 1]);
              }}>Accept challenge</button>
            </div>
          )}
        </Modal>
        <Toasts />
      </div>
    </>
  );
}

function GameRoute({ route }: { route: Extract<Route, { name: 'game' }> }) {
  const go = useNav((n) => n.go);
  const ask = useNav((n) => n.ask);
  const back = () => go(route.mode === 'rush' ? { name: 'social', tab: 'rush' } : route.mode === 'level' ? { name: 'home' } : { name: 'social', tab: 'events' });
  const next = route.mode === 'level' && route.level.id < LEVEL_COUNT ? () => { go({ name: 'home' }); setTimeout(() => ask(LEVELS[route.level.id]), 250); } : undefined;
  const retry = () => {
    if (route.tutorial) { go({ ...route, key: Date.now() }); return; }
    if (!useGame.getState().spendHeart()) { go({ name: 'home' }); return; }
    go({ ...route, key: Date.now() });
  };
  return <GameScreen level={route.level} mode={route.mode} tutorial={route.tutorial} onExit={back} onNext={next} onRetry={retry} />;
}

function LevelStart() {
  const pending = useNav((n) => n.pending);
  const close = useNav((n) => n.closeAsk);
  const go = useNav((n) => n.go);
  const hearts = useGame((s) => s.hearts);
  const heartsAt = useGame((s) => s.heartsAt);
  const coins = useGame((s) => s.coins);
  const stars = useGame((s) => (pending ? s.levelStars[pending.level.id] ?? 0 : 0));
  const now = useNow(1000);
  const level = pending?.level;
  const mode = pending?.mode ?? 'level';
  const city = cityForLevel(level && level.id <= 100 ? level.id : 1);
  const title = !level ? '' : mode === 'rush' ? 'Pizza Rush' : mode === 'daily' ? 'Daily Challenge' : mode === 'event' ? `Neon Nights ${level.id - 799}` : `Level ${level.id}`;
  const play = () => {
    if (!level) return;
    unlockAudio();
    if (!useGame.getState().spendHeart()) { sfx.bad(); return; }
    sfx.tap();
    close();
    go({ name: 'game', level, mode, key: Date.now() });
  };
  return (
    <Modal open={!!level} onClose={close} title={title}>
      {level && (
        <div className="stack center">
          {mode === 'level' && <div className="fine">{city.name}{level.hard ? ' · HARD LEVEL' : ''}</div>}
          {mode === 'rush' ? (
            <p style={{ margin: 0 }}>Score as many points as you can in <b>60 seconds</b>. Unlimited moves. Your best score counts for the weekly tournament.</p>
          ) : (
            <>
              <div className="fine">Goals</div>
              <div className="goals start">
                {level.goals.map((g, i) => (
                  <div key={i} className="goal"><GoalIcon goal={g} size={52} /><div className="goal-count display">{g.count}</div></div>
                ))}
              </div>
              <div className="pill" style={{ margin: '0 auto', paddingLeft: 12 }}><span className="display">{level.moves} moves</span></div>
              {stars > 0 && <div className="fine">Best: {stars} / 3 stars</div>}
            </>
          )}
          {hearts > 0 ? (
            <button className="btn green block shine" style={{ fontSize: 26 }} onClick={play}>
              Play <span className="heart-cost"><Heart size={24} /> −1</span>
            </button>
          ) : (
            <>
              <div className="fine">Out of hearts! Next heart in <b>{fmtTime(HEART_REGEN_MS - ((now - heartsAt) % HEART_REGEN_MS))}</b></div>
              <button className="btn gold block" disabled={coins < 600} onClick={() => { useGame.getState().set((s) => ({ coins: s.coins - 600, hearts: MAX_HEARTS, heartsAt: Date.now() })); sfx.coin(); }}>
                Refill hearts <Coin size={20} /> 600
              </button>
            </>
          )}
          <p className="fine">Win to get your heart back.</p>
        </div>
      )}
    </Modal>
  );
}

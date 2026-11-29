import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Match3, N, type Activation, type Effect, type Goal, type Pos, type Special, type StepResult } from './engine';
import { starsFor, starThresholds, type LevelDef } from './levels';
import { cityForLevel } from './catalog';
import { specialHref } from '../art/PieceSprites';
import { BoosterIcon, Coin, Gear, Star } from '../art/Icons';
import { Mascot, type Mood } from '../art/Mascot';
import { haptic, sfx } from '../audio/sfx';
import { useGame, dateKey } from '../state/store';
import { Confetti, CountUp, Modal } from '../ui/kit';
import { shareLevelCard } from '../lib/share';
import { Particles, type ParticleApi } from './Particles';

export type GameMode = 'level' | 'daily' | 'rush' | 'event';

interface RT { id: number; kind: number; special: Special; r: number; c: number; spawn?: number; born?: boolean }
interface FX { id: number; e: Effect }
interface Flyer { id: number; kind: number; x0: number; y0: number; x1: number; y1: number }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const PRAISE = ['', '', 'Tasty!', 'Delizioso!', 'Bellissimo!', 'Mamma Mia!', 'Pizza Perfection!'];
const RUSH_MS = 60_000;

export function GameScreen({ level, mode, tutorial, onExit, onNext, onRetry }: {
  level: LevelDef; mode: GameMode; tutorial?: boolean;
  onExit: () => void; onNext?: () => void; onRetry: () => void;
}) {
  const store = useGame;
  const settings = useGame((s) => s.settings);
  const boosters = useGame((s) => s.boosters);
  const coins = useGame((s) => s.coins);
  const outfit = useGame((s) => s.outfit);

  const eng = useMemo(() => new Match3(level.kinds, mode === 'rush' ? Date.now() % 100000 : level.seed, { layout: level.layout }), [level, mode]);
  const rushMode = mode === 'rush';
  const initialGoals = useMemo<Goal[]>(() => (rushMode ? [] : level.goals.map((g) => ({ ...g }))), [level, rushMode]);
  const goalsRef = useRef<Goal[]>(initialGoals.map((g) => ({ ...g })));
  const [goals, setGoals] = useState<Goal[]>(goalsRef.current);
  const [moves, setMoves] = useState(level.moves);
  const movesRef = useRef(level.moves);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const collected = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const [tiles, setTiles] = useState<RT[]>([]);
  const [layers, setLayers] = useState(() => snapLayers(eng));
  const [fx, setFx] = useState<FX[]>([]);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [praise, setPraise] = useState<{ id: number; text: string } | null>(null);
  const [selected, setSelected] = useState<Pos | null>(null);
  const [hint, setHint] = useState<[Pos, Pos] | null>(null);
  const [booster, setBooster] = useState<'pin' | 'cutter' | null>(null);
  const [phase, setPhase] = useState<'play' | 'party' | 'won' | 'lost' | 'rushEnd'>('play');
  const [paused, setPaused] = useState(false);
  const [mood, setMood] = useState<Mood>('happy');
  const [banner, setBanner] = useState<string | null>(null);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [result, setResult] = useState<{ stars: number; coins: number; points: number; newStars: number } | null>(null);
  const [tutStep, setTutStep] = useState(tutorial ? 0 : -1);
  const [shake, setShake] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RUSH_MS);
  const [confetti, setConfetti] = useState(0);
  const busy = useRef(false);
  const idleAt = useRef(Date.now());
  const fxId = useRef(1);
  const boardRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const goalRefs = useRef<(HTMLDivElement | null)[]>([]);
  const particles = useRef<ParticleApi>(null);
  const city = cityForLevel(level.id > 100 ? 1 : level.id);
  if (import.meta.env.DEV) (window as unknown as { __eng: Match3 }).__eng = eng;

  // ---------------------------------------------------------------- snapshots
  const commit = useCallback((opts: { born?: Set<number>; intro?: boolean } = {}) => {
    const out: RT[] = [];
    eng.forTiles((t, r, c) => {
      const rt: RT = { id: t.id, kind: t.kind, special: t.special, r, c };
      if (opts.intro) rt.spawn = r - N - 1 - (N - r) * 0.15;
      else if (eng.spawnFrom.has(t.id)) rt.spawn = eng.spawnFrom.get(t.id);
      if (opts.born?.has(t.id)) rt.born = true;
      out.push(rt);
    });
    setTiles(out);
    setLayers(snapLayers(eng));
  }, [eng]);

  useEffect(() => { commit({ intro: true }); sfx.whoosh(); }, [commit]);

  // ---------------------------------------------------------------- idle hint
  useEffect(() => {
    const t = setInterval(() => {
      if (busy.current || phase !== 'play' || paused) return;
      if (Date.now() - idleAt.current > (tutStep === 0 ? 600 : 5500) && !hint) setHint(eng.findHint());
    }, 400);
    return () => clearInterval(t);
  }, [eng, hint, phase, paused, tutStep]);
  const poke = () => { idleAt.current = Date.now(); setHint(null); };

  // ---------------------------------------------------------------- rush timer
  useEffect(() => {
    if (!rushMode || phase !== 'play' || paused) return;
    const t = setInterval(() => setTimeLeft((v) => Math.max(0, v - 250)), 250);
    return () => clearInterval(t);
  }, [rushMode, phase, paused]);
  useEffect(() => {
    if (!rushMode || timeLeft > 0 || phase !== 'play') return;
    const end = async () => {
      while (busy.current) await wait(100);
      setPhase('rushEnd');
      const s = store.getState();
      const best = Math.max(s.weekly.rushBest, scoreRef.current);
      const coinsWon = 50 + Math.floor(scoreRef.current / 60);
      s.set((st) => ({
        weekly: { ...st.weekly, rushBest: best },
        coins: st.coins + coinsWon,
        points: st.points + 20,
        stats: { ...st.stats, rush: st.stats.rush + 1 },
        ingredients: st.ingredients.map((n, i) => n + collected.current[i]),
        outfits: scoreRef.current >= 6000 && !st.outfits.includes('crown') ? [...st.outfits, 'crown'] : st.outfits,
        hearts: Math.min(5, st.hearts + 1),
      }));
      setResult({ stars: 0, coins: coinsWon, points: 20, newStars: 0 });
      sfx.win();
      setConfetti((c) => c + 1);
    };
    void end();
  }, [rushMode, timeLeft, phase, store]);

  // ---------------------------------------------------------------- effects helpers
  const cellCenter = (p: Pos) => ({ x: (p.c + 0.5) * 12.5, y: (p.r + 0.5) * 12.5 });

  const showStep = (res: StepResult, combo: number) => {
    // goals
    const g = goalsRef.current.map((x) => ({ ...x }));
    const newFlyers: Flyer[] = [];
    const board = boardRef.current?.getBoundingClientRect();
    const root = rootRef.current?.getBoundingClientRect();
    res.cleared.forEach(({ r, c, tile }) => {
      if (tile.kind >= 0) collected.current[tile.kind]++;
      g.forEach((goal, gi) => {
        if (goal.type === 'collect' && goal.kind === tile.kind && goal.count > 0) {
          goal.count--;
          const target = goalRefs.current[gi]?.getBoundingClientRect();
          if (board && root && target && newFlyers.length < 10) {
            const cell = board.width / N;
            newFlyers.push({ id: fxId.current++, kind: tile.kind, x0: board.left - root.left + c * cell, y0: board.top - root.top + r * cell, x1: target.left - root.left + target.width / 2 - cell / 2, y1: target.top - root.top + target.height / 2 - cell / 2 });
          }
        }
      });
    });
    g.forEach((goal) => {
      if (goal.type === 'box') goal.count = Math.max(0, goal.count - res.boxesBroken);
      if (goal.type === 'sauce') goal.count = Math.max(0, goal.count - res.sauceCleared.length);
    });
    goalsRef.current = g;
    setGoals(g);
    if (newFlyers.length) {
      setFlyers((f) => [...f, ...newFlyers]);
      setTimeout(() => setFlyers((f) => f.filter((x) => !newFlyers.includes(x))), 900);
    }
    // score
    const gain = Math.round(res.score * (1 + (combo - 1) * 0.5));
    scoreRef.current += gain;
    setScore(scoreRef.current);
    if (res.cleared.length) {
      const avg = res.cleared.reduce((a, x) => ({ r: a.r + x.r / res.cleared.length, c: a.c + x.c / res.cleared.length }), { r: 0, c: 0 });
      const p = cellCenter(avg);
      const id = fxId.current++;
      setPops((s) => [...s, { id, x: p.x, y: p.y, text: `+${gain}` }]);
      setTimeout(() => setPops((s) => s.filter((x) => x.id !== id)), 900);
    }
    // particles
    res.cleared.forEach(({ r, c, tile }) => particles.current?.burst(c, r, tile.kind, tile.special !== 'none' ? 14 : 7));
    res.boxesHit.forEach(({ r, c }) => particles.current?.burst(c, r, 7, 10));
    res.sauceCleared.forEach(({ r, c }) => particles.current?.burst(c, r, 8, 6));
    // effects
    if (res.effects.length) {
      const list = res.effects.map((e) => ({ id: fxId.current++, e }));
      setFx((f) => [...f, ...list]);
      setTimeout(() => setFx((f) => f.filter((x) => !list.includes(x))), 750);
      const types = new Set(res.effects.map((e) => e.type));
      if (types.has('bomb') || types.has('nuke')) { sfx.boom(); haptic([30, 30, 40]); setShake((s) => s + 1); }
      if (types.has('line')) { sfx.cut(); haptic(25); }
      if (types.has('zap')) { sfx.zap(); haptic([15, 20, 15, 20, 15]); }
      if (types.has('fly')) sfx.whoosh();
    }
    if (res.boxesHit.length) sfx.box();
    if (res.created.length) { sfx.special(); store.getState().set((s) => ({ stats: { ...s.stats, specials: s.stats.specials + res.created.length } })); }
    if (res.matchedGroups) { sfx.match(combo - 1); haptic(10); }
    if (combo >= 3) {
      setPraise({ id: fxId.current++, text: PRAISE[Math.min(PRAISE.length - 1, combo)] });
      setMood('wow');
    }
  };

  // ---------------------------------------------------------------- main resolve loop
  const resolve = async (hintPos: Pos[], acts: Activation[], extra: Pos[] = []) => {
    let combo = 0;
    let first = true;
    for (;;) {
      const res = eng.step(goalsRef.current, first ? hintPos : [], first ? acts : [], first ? extra : []);
      first = false;
      if (!res) break;
      combo++;
      const born = new Set(res.created.map((c) => c.tile.id));
      showStep(res, combo);
      commit({ born });
      await wait(res.effects.length ? 300 : 210);
      if (eng.gravity()) {
        commit();
        await wait(270);
      }
    }
    setTimeout(() => setPraise(null), 900);
    setTimeout(() => setMood('happy'), 1400);
  };

  const goalsDone = () => !rushMode && goalsRef.current.every((g) => g.count <= 0);

  const afterTurn = async () => {
    if (goalsDone()) { await pizzaParty(); return; }
    if (!rushMode && movesRef.current <= 0) {
      setPhase('lost');
      setMood('sad');
      sfx.lose();
      haptic([60, 40, 60]);
      return;
    }
    if (!eng.hasValidMove()) {
      setBanner('Tossing the dough… shuffle!');
      await wait(700);
      eng.shuffle();
      commit();
      sfx.whoosh();
      await wait(500);
      setBanner(null);
    }
  };

  const useMove = () => {
    if (rushMode) return;
    movesRef.current--;
    setMoves(movesRef.current);
  };

  const turn = async (fn: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    poke();
    try { await fn(); await afterTurn(); } finally { busy.current = false; idleAt.current = Date.now(); }
  };

  // ---------------------------------------------------------------- player actions
  const trySwap = (a: Pos, b: Pos) => turn(async () => {
    setSelected(null);
    if (!eng.adjacent(a, b) || !eng.tileAt(a.r, a.c) || !eng.tileAt(b.r, b.c)) return;
    if (tutStep === 0) setTutStep(1);
    sfx.swap();
    const valid = eng.swapIsValid(a, b);
    eng.swap(a, b);
    commit();
    await wait(170);
    if (!valid) {
      sfx.bad();
      haptic(40);
      eng.swap(a, b);
      commit();
      await wait(170);
      return;
    }
    useMove();
    const acts = eng.swapActivations(a, b);
    await resolve([b, a], acts);
  });

  const tapCell = (p: Pos) => {
    if (busy.current || phase !== 'play') return;
    poke();
    const t = eng.tileAt(p.r, p.c);
    const cell = eng.grid[p.r][p.c];
    if (booster) {
      if (cell.hole) return;
      const b = booster;
      setBooster(null);
      store.getState().set((s) => ({ boosters: { ...s.boosters, [b]: Math.max(0, s.boosters[b] - 1) } }));
      void turn(async () => {
        sfx.special();
        if (b === 'pin') await resolve([], [], [p]);
        else await resolve([], [{ special: 'cutH', r: p.r, c: p.c }]);
      });
      return;
    }
    if (!t) return;
    if (selected) {
      if (selected.r === p.r && selected.c === p.c) { setSelected(null); return; }
      if (eng.adjacent(selected, p)) { void trySwap(selected, p); return; }
    }
    if (t.special !== 'none') {
      setSelected(null);
      void turn(async () => { useMove(); await resolve([], [{ special: t.special, r: p.r, c: p.c }]); });
      return;
    }
    sfx.tap();
    setSelected(p);
  };

  const shuffleBooster = () => {
    if (busy.current || boosters.shuffle <= 0 || phase !== 'play') return;
    store.getState().set((s) => ({ boosters: { ...s.boosters, shuffle: s.boosters.shuffle - 1 } }));
    void turn(async () => { sfx.whoosh(); eng.shuffle(); commit(); await wait(400); });
  };

  // ---------------------------------------------------------------- win: Pizza Party
  const pizzaParty = async () => {
    setPhase('party');
    setMood('wow');
    setBanner('Pizza Party!');
    sfx.win();
    await wait(900);
    setBanner(null);
    const left = movesRef.current;
    const fire = Math.min(left, 10);
    const acts: Activation[] = [];
    for (let i = 0; i < fire; i++) {
      const cands: Pos[] = [];
      eng.forTiles((t, r, c) => { if (t.special === 'none') cands.push({ r, c }); });
      if (!cands.length) break;
      const p = cands[Math.floor(Math.random() * cands.length)];
      const t = eng.tileAt(p.r, p.c)!;
      t.special = Math.random() < 0.5 ? 'cutH' : 'cutV';
      t.kind = -1;
      acts.push({ special: t.special, r: p.r, c: p.c });
      movesRef.current--;
      setMoves(movesRef.current);
      commit({ born: new Set([t.id]) });
      sfx.pop();
      await wait(110);
    }
    scoreRef.current += Math.max(0, left - fire) * 300;
    if (acts.length) await resolve([], acts);
    // fire any specials still on board
    const leftovers: Activation[] = [];
    eng.forTiles((t, r, c) => { if (t.special !== 'none') leftovers.push({ special: t.special, r, c }); });
    if (leftovers.length) await resolve([], leftovers);
    finishWin();
  };

  const finishWin = () => {
    const stars = starsFor(scoreRef.current, level.moves);
    const s = store.getState();
    const out = s.completeLevel(level.id, stars, scoreRef.current, collected.current);
    if (mode === 'daily') {
      s.set((st) => ({ dailyChallenge: dateKey(), stars: st.stars + 2, totalStars: st.totalStars + 2, coins: st.coins + 300, stats: { ...st.stats, daily: st.stats.daily + 1 } }));
      out.coins += 300; out.newStars += 2;
    }
    if (mode === 'event') {
      const idx = level.id - 800;
      s.set((st) => {
        const creator = st.creator.includes(idx) ? st.creator : [...st.creator, idx];
        return { creator, outfits: creator.length >= 3 && !st.outfits.includes('neon') ? [...st.outfits, 'neon'] : st.outfits };
      });
    }
    if (tutorial) s.set(() => ({ tutorial: 'build' }));
    setResult({ stars, ...out });
    setPhase('won');
    setConfetti((c) => c + 1);
    [0, 1, 2].forEach((i) => { if (i < stars) setTimeout(() => sfx.star(i), 500 + i * 350); });
  };

  // ---------------------------------------------------------------- fail options
  const buyMoves = () => {
    if (coins < 900) return;
    store.getState().set((s) => ({ coins: s.coins - 900 }));
    movesRef.current += 5;
    setMoves(movesRef.current);
    setPhase('play');
    setMood('happy');
    sfx.coin();
  };
  const giveUp = () => {
    store.getState().failLevel(collected.current);
    onExit();
  };

  // ---------------------------------------------------------------- input
  const drag = useRef<{ p: Pos; x: number; y: number } | null>(null);
  const posFromEvent = (e: React.PointerEvent) => {
    const rect = boardRef.current!.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
    if (r < 0 || r >= N || c < 0 || c >= N) return null;
    return { r, c };
  };
  const onDown = (e: React.PointerEvent) => {
    if (phase !== 'play' || paused) return;
    const p = posFromEvent(e);
    if (!p) return;
    try { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* synthetic or stale pointer */ }
    drag.current = { p, x: e.clientX, y: e.clientY };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || booster) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const cell = boardRef.current!.getBoundingClientRect().width / N;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < cell * 0.32) return;
    drag.current = null;
    const to = Math.abs(dx) > Math.abs(dy) ? { r: d.p.r, c: d.p.c + Math.sign(dx) } : { r: d.p.r + Math.sign(dy), c: d.p.c };
    if (to.r < 0 || to.r >= N || to.c < 0 || to.c >= N) return;
    void trySwap(d.p, to);
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d) tapCell(d.p);
  };

  // ---------------------------------------------------------------- render
  const [, two, three] = starThresholds(level.moves);
  const barMax = three * 1.08;
  const hintSet = new Set(hint ? hint.map((p) => p.r * N + p.c) : []);
  const lowMoves = !rushMode && moves <= 5 && phase === 'play';

  return (
    <div className="screen game" ref={rootRef} style={{ ['--city' as string]: city.palette.accent }}>
      <div className="game-bg" />
      {/* ---------------- HUD */}
      <div className="game-top">
        <button className="btn round small cream" aria-label="Pause" onClick={() => { sfx.tap(); setPaused(true); }}>
          <svg viewBox="-50 -50 100 100" width="22" height="22"><rect x="-26" y="-30" width="18" height="60" rx="5" fill="#e2382b" /><rect x="8" y="-30" width="18" height="60" rx="5" fill="#e2382b" /></svg>
        </button>
        <div className="level-pill display">{rushMode ? 'Pizza Rush' : mode === 'daily' ? 'Daily Challenge' : mode === 'event' ? 'Creator Collab' : `Level ${level.id}`}</div>
        <div className={`moves-badge ${lowMoves ? 'low' : ''}`}>
          <div className="moves-num display">{rushMode ? Math.ceil(timeLeft / 1000) : moves}</div>
          <div className="moves-lbl display">{rushMode ? 'secs' : 'moves'}</div>
        </div>
      </div>

      <div className="goal-card panel">
        {rushMode ? (
          <div className="rush-score">
            <div className="display" style={{ fontSize: 14, color: 'var(--red-deep)' }}>SCORE</div>
            <div className="display" style={{ fontSize: 34 }}><CountUp value={score} duration={300} /></div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>Weekly best: {useGame.getState().weekly.rushBest.toLocaleString()}</div>
          </div>
        ) : (
          <div className="goals">
            {goals.map((g, i) => (
              <div key={i} className={`goal ${g.count <= 0 ? 'done' : ''}`} ref={(el) => { goalRefs.current[i] = el; }}>
                <GoalIcon goal={g} />
                <motion.div key={g.count} className="goal-count display" initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
                  {g.count <= 0 ? <Check /> : g.count}
                </motion.div>
              </div>
            ))}
          </div>
        )}
        {!rushMode && (
          <div className="score-bar">
            <div className="score-fill" style={{ width: `${Math.min(100, (score / barMax) * 100)}%` }} />
            {[two, three].map((t, i) => (
              <div key={i} className="score-star" style={{ left: `${(t / barMax) * 100}%` }}><Star size={18} dim={score < t} /></div>
            ))}
            <div className="score-text display"><CountUp value={score} duration={300} /></div>
          </div>
        )}
      </div>

      {/* ---------------- Board */}
      <div className="board-wrap">
        <motion.div className="board-frame" key={shake} animate={shake ? { x: [0, -7, 6, -4, 3, 0], y: [0, 3, -3, 2, 0] } : {}} transition={{ duration: 0.35 }}>
          <div className="board" ref={boardRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; }}>
            {/* cells */}
            {layers.map((L, i) => {
              const r = Math.floor(i / N), c = i % N;
              if (L.hole) return null;
              return (
                <div key={i} className={`cell ${(r + c) % 2 ? 'b' : 'a'}`} style={{ left: `${c * 12.5}%`, top: `${r * 12.5}%` }}>
                  {L.sauce > 0 && (
                    <svg viewBox="0 0 100 100" className="sauce" style={{ opacity: L.sauce > 1 ? 1 : 0.75 }}>
                      <use href="#ob-sauce" width="100" height="100" />
                      {L.sauce > 1 && <use href="#ob-sauce" width="100" height="100" transform="rotate(90 50 50) scale(.8) translate(12 12)" />}
                    </svg>
                  )}
                </div>
              );
            })}
            {/* tiles */}
            <AnimatePresence>
              {tiles.map((t) => {
                const sel = selected && selected.r === t.r && selected.c === t.c;
                const wig = hintSet.has(t.r * N + t.c);
                return (
                  <motion.div key={t.id} className="tile"
                    initial={t.spawn !== undefined ? { x: `${t.c * 100}%`, y: `${t.spawn * 100}%`, scale: 1, opacity: 1 } : t.born ? { x: `${t.c * 100}%`, y: `${t.r * 100}%`, scale: 0.2, opacity: 1 } : false}
                    animate={{ x: `${t.c * 100}%`, y: `${t.r * 100}%`, scale: 1, opacity: 1 }}
                    exit={{ scale: [1, 1.28, 0], opacity: [1, 1, 0], transition: { duration: 0.22, times: [0, 0.35, 1] } }}
                    transition={{ type: 'spring', stiffness: 560, damping: 34, mass: 0.9 }}>
                    <div className={`tile-in ${sel ? 'sel' : ''} ${wig ? 'hint' : ''} ${t.special !== 'none' ? 'special' : ''}`}>
                      <svg viewBox="0 0 100 100">
                        <use href={t.special === 'none' ? `#pc-${t.kind}` : specialHref(t.special)} width="100" height="100" transform={t.special === 'cutV' ? 'rotate(90 50 50)' : undefined} />
                      </svg>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {/* boxes */}
            <AnimatePresence>
              {layers.map((L, i) => L.box > 0 && (
                <motion.div key={`box${i}`} className="boxcell" style={{ left: `${(i % N) * 12.5}%`, top: `${Math.floor(i / N) * 12.5}%` }}
                  initial={{ scale: 0.8 }} animate={{ scale: [1.12, 1], rotate: [0, -4, 0] }} exit={{ scale: 1.4, opacity: 0, rotate: 15 }} transition={{ duration: 0.25 }}>
                  <motion.svg key={L.box} viewBox="0 0 100 100" animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 0.25 }}>
                    <use href="#ob-box" width="100" height="100" />
                    {L.box >= 2 && <use href="#ob-tape" width="100" height="100" />}
                    {L.box >= 3 && <use href="#ob-tape" width="100" height="100" transform="scale(-1 1) translate(-100 0)" />}
                  </motion.svg>
                </motion.div>
              ))}
            </AnimatePresence>
            {/* effects */}
            {fx.map(({ id, e }) => <EffectView key={id} e={e} />)}
            {pops.map((p) => (
              <motion.div key={p.id} className="pop display stroke-sm" style={{ left: `${p.x}%`, top: `${p.y}%` }}
                initial={{ y: 0, scale: 0.5, opacity: 0 }} animate={{ y: -40, scale: 1, opacity: [0, 1, 1, 0] }} transition={{ duration: 0.85 }}>{p.text}</motion.div>
            ))}
            <Particles ref={particles} />
            <AnimatePresence>
              {tutStep === 0 && hint && <TutorialHand from={hint[0]} to={hint[1]} />}
            </AnimatePresence>
            {booster && <div className="booster-hint display">{booster === 'pin' ? 'Tap a piece to roll it flat!' : 'Tap a row to slice it!'}</div>}
          </div>
        </motion.div>

        <AnimatePresence>
          {praise && (
            <motion.div key={praise.id} className="praise display stroke" initial={{ scale: 0.3, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }} exit={{ scale: 1.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 14 }}>{praise.text}</motion.div>
          )}
          {banner && (
            <motion.div key={banner} className="banner" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0, opacity: 0 }}>
              <span className="display stroke cream">{banner}</span>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* mascot buddy */}
      <div className="game-buddy">
        <Mascot outfit={outfit} mood={mood} size={74} />
        <AnimatePresence>
          {tutStep === 0 && (
            <motion.div className="speech" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>
              Swipe a piece to line up <b>3 or more</b> of the same ingredient!
            </motion.div>
          )}
          {tutStep === 1 && phase === 'play' && (
            <motion.div className="speech" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} onAnimationComplete={() => setTimeout(() => setTutStep(2), 3500)}>
              Bellissimo! Match <b>4</b> for a Pizza Cutter, <b>5</b> for a Supreme!
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------------- Boosters */}
      <div className="booster-bar">
        {(['pin', 'cutter'] as const).map((b) => (
          <button key={b} className={`booster ${booster === b ? 'on' : ''}`} disabled={boosters[b] <= 0 || phase !== 'play'}
            onClick={() => { sfx.tap(); setBooster(booster === b ? null : b); }} aria-label={b === 'pin' ? 'Rolling Pin booster' : 'Pizza Cutter booster'}>
            <BoosterIcon name={b} size={42} />
            <span className="booster-n display">{boosters[b]}</span>
            <span className="booster-name">{b === 'pin' ? 'Rolling Pin' : 'Slicer'}</span>
          </button>
        ))}
        <button className="booster" disabled={boosters.shuffle <= 0 || phase !== 'play'} onClick={shuffleBooster} aria-label="Lazy Susan shuffle booster">
          <BoosterIcon name="shuffle" size={42} />
          <span className="booster-n display">{boosters.shuffle}</span>
          <span className="booster-name">Lazy Susan</span>
        </button>
        <button className="booster gear" onClick={() => { sfx.tap(); setPaused(true); }} aria-label="Settings"><Gear size={36} /></button>
      </div>

      {/* flying collected pieces */}
      {flyers.map((f) => (
        <motion.div key={f.id} className="flyer" style={{ width: `calc(var(--app-w) / 9.4)` }} initial={{ x: f.x0, y: f.y0, scale: 1 }}
          animate={{ x: [f.x0, (f.x0 + f.x1) / 2 + 30, f.x1], y: [f.y0, Math.min(f.y0, f.y1) - 50, f.y1], scale: [1, 1.15, 0.55], opacity: [1, 1, 0.2] }} transition={{ duration: 0.75, ease: 'easeInOut' }}>
          <svg viewBox="0 0 100 100"><use href={`#pc-${f.kind}`} width="100" height="100" /></svg>
        </motion.div>
      ))}

      <Confetti run={confetti} />

      {/* ---------------- Pause */}
      <Modal open={paused} onClose={() => setPaused(false)} title="Paused">
        <div className="stack">
          <SettingsToggles />
          <button className="btn green block" onClick={() => { sfx.tap(); setPaused(false); }}>Keep Playing</button>
          <button className="btn block" onClick={() => { sfx.tap(); setPaused(false); giveUp(); }}>Quit Level</button>
          {!rushMode && <p className="fine">Quitting costs the heart you spent on this level.</p>}
        </div>
      </Modal>

      {/* ---------------- Win */}
      <Modal open={phase === 'won'} noClose title={mode === 'daily' ? 'Daily Champ!' : 'Level Complete!'} tone="green">
        {result && (
          <div className="stack center">
            <div className="win-stars">
              {[0, 1, 2].map((i) => (
                <motion.div key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: i < result.stars ? 1 : 0.8, rotate: 0 }} transition={{ delay: 0.45 + i * 0.35, type: 'spring', stiffness: 300, damping: 12 }}
                  style={{ marginTop: i === 1 ? -18 : 0 }}>
                  <Star size={i === 1 ? 78 : 62} dim={i >= result.stars} />
                </motion.div>
              ))}
            </div>
            <div className="display cream" style={{ fontSize: 34 }}><CountUp value={score} /></div>
            <div className="reward-row">
              <div className="reward-chip"><Coin size={26} /> +{result.coins}</div>
              {result.newStars > 0 && <div className="reward-chip"><Star size={24} /> +{result.newStars}</div>}
              <div className="reward-chip pts">+{result.points} pts</div>
            </div>
            <Mascot outfit={outfit} mood="wink" size={92} />
            <div className="row">
              <button className="btn cream small" onClick={() => { sfx.tap(); void shareLevelCard({ level: level.id, mode, stars: result.stars, score, outfit }); store.getState().set((s) => ({ stats: { ...s.stats, shared: s.stats.shared + 1 } })); }}>Share</button>
              {onNext && !tutorial ? (
                <button className="btn green" onClick={() => { sfx.tap(); onNext(); }}>Next Level</button>
              ) : (
                <button className="btn green" onClick={() => { sfx.tap(); onExit(); }}>{tutorial ? 'Back to my shop!' : 'Continue'}</button>
              )}
            </div>
            {onNext && !tutorial && <button className="link" onClick={onExit}>Back to restaurant</button>}
          </div>
        )}
      </Modal>

      {/* ---------------- Rush end */}
      <Modal open={phase === 'rushEnd'} noClose title="Time's Up!" tone="green">
        {result && (
          <div className="stack center">
            <div className="display cream" style={{ fontSize: 16 }}>YOUR SCORE</div>
            <div className="display gold stroke" style={{ fontSize: 52 }}><CountUp value={score} /></div>
            <div className="reward-row"><div className="reward-chip"><Coin size={26} /> +{result.coins}</div><div className="reward-chip pts">+20 pts</div></div>
            {score >= 6000 && <div className="cream">You unlocked the <b>Pizza Rush Crown</b> outfit!</div>}
            <div className="row">
              <button className="btn cream small" onClick={() => { void shareLevelCard({ level: 0, mode: 'rush', stars: 0, score, outfit }); }}>Share</button>
              <button className="btn green" onClick={onExit}>Leaderboard</button>
            </div>
          </div>
        )}
      </Modal>

      {/* ---------------- Fail */}
      <Modal open={phase === 'lost'} noClose title="Out of Moves!">
        <div className="stack center">
          <Mascot outfit={outfit} mood="sad" size={96} />
          <div className="goals small">
            {goals.filter((g) => g.count > 0).map((g, i) => (
              <div key={i} className="goal"><GoalIcon goal={g} /><div className="goal-count display">{g.count}</div></div>
            ))}
          </div>
          <p style={{ margin: 0 }}>So close! Keep the oven hot?</p>
          <button className="btn green block" disabled={coins < 900} onClick={buyMoves}>+5 Moves &nbsp;<Coin size={22} /> 900</button>
          <div className="row">
            <button className="btn small cream" onClick={() => { store.getState().failLevel(collected.current); onRetry(); }}>Retry</button>
            <button className="btn small" onClick={giveUp}>Give Up</button>
          </div>
          <p className="fine">You lose a heart when you give up or retry.</p>
        </div>
      </Modal>
      {settings && null}
    </div>
  );
}

function snapLayers(eng: Match3) {
  return eng.grid.flat().map((c) => ({ hole: c.hole, box: c.box, sauce: c.sauce }));
}

function Check() {
  return (
    <svg viewBox="-50 -50 100 100" width="24" height="24"><circle r="44" fill="#3fa34d" stroke="#2b160f" strokeWidth="8" /><path d="M-20 0 L-5 16 L22 -16" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
}

export function GoalIcon({ goal, size = 46 }: { goal: Goal; size?: number }) {
  const href = goal.type === 'collect' ? `#pc-${goal.kind}` : goal.type === 'box' ? '#ob-box' : '#ob-sauce';
  return <svg viewBox="0 0 100 100" width={size} height={size} style={{ overflow: 'visible' }}><use href={href} width="100" height="100" /></svg>;
}

function EffectView({ e }: { e: Effect }) {
  if (e.type === 'line') {
    const horiz = e.dir === 'h';
    return (
      <>
        <motion.div className="fx-line" style={horiz ? { left: 0, right: 0, top: `${e.r * 12.5}%`, height: '12.5%' } : { top: 0, bottom: 0, left: `${e.c * 12.5}%`, width: '12.5%' }}
          initial={{ [horiz ? 'scaleX' : 'scaleY']: 0, opacity: 1 }} animate={{ [horiz ? 'scaleX' : 'scaleY']: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.5 }} />
        {[-1, 1].map((d) => (
          <motion.div key={d} className="fx-wheel" style={{ left: `${e.c * 12.5}%`, top: `${e.r * 12.5}%` }}
            initial={{ x: 0, y: 0, rotate: 0 }} animate={horiz ? { x: `${d * 800}%`, rotate: d * 720 } : { y: `${d * 800}%`, rotate: d * 720 }} transition={{ duration: 0.5, ease: 'easeIn' }}>
            <svg viewBox="0 0 100 100"><use href="#sp-cut" width="100" height="100" /></svg>
          </motion.div>
        ))}
      </>
    );
  }
  if (e.type === 'bomb') {
    const size = (e.radius * 2 + 1) * 12.5;
    return (
      <motion.div className="fx-bomb" style={{ left: `${(e.c + 0.5) * 12.5 - size / 2}%`, top: `${(e.r + 0.5) * 12.5 - size / 2}%`, width: `${size}%`, height: `${size}%` }}
        initial={{ scale: 0.2, opacity: 1 }} animate={{ scale: 1.1, opacity: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }} />
    );
  }
  if (e.type === 'nuke') {
    return <motion.div className="fx-nuke" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} />;
  }
  if (e.type === 'zap') {
    return (
      <svg className="fx-zap" viewBox="0 0 800 800" preserveAspectRatio="none">
        {e.targets.map((t, i) => (
          <motion.path key={i} d={bolt(e.c * 100 + 50, e.r * 100 + 50, t.c * 100 + 50, t.r * 100 + 50, i)} fill="none" stroke="#fff6a8" strokeWidth="9" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.5, delay: i * 0.02 }} style={{ filter: 'drop-shadow(0 0 6px #ffb21e)' }} />
        ))}
      </svg>
    );
  }
  // fly
  return (
    <motion.div className="fx-fly" style={{ left: `${e.from.c * 12.5}%`, top: `${e.from.r * 12.5}%` }}
      initial={{ x: 0, y: 0, rotate: 0, scale: 1 }}
      animate={{ x: `${(e.to.c - e.from.c) * 100}%`, y: [`0%`, `${(Math.min(e.to.r, e.from.r) - e.from.r - 2) * 100}%`, `${(e.to.r - e.from.r) * 100}%`], rotate: 540, scale: [1, 1.5, 1] }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}>
      <svg viewBox="0 0 100 100"><use href="#sp-double" width="100" height="100" /></svg>
    </motion.div>
  );
}

function bolt(x1: number, y1: number, x2: number, y2: number, seed: number) {
  const pts = [`M${x1} ${y1}`];
  for (let i = 1; i < 5; i++) {
    const k = i / 5;
    const jit = ((seed * 7 + i * 13) % 11) - 5;
    pts.push(`L${x1 + (x2 - x1) * k + jit * 4} ${y1 + (y2 - y1) * k - jit * 4}`);
  }
  pts.push(`L${x2} ${y2}`);
  return pts.join(' ');
}

function TutorialHand({ from, to }: { from: Pos; to: Pos }) {
  return (
    <motion.div className="tut-hand" style={{ left: `calc(${(from.c + 0.55) * 12.5}%)`, top: `calc(${(from.r + 0.55) * 12.5}%)` }}
      initial={{ opacity: 0 }} animate={{ opacity: 1, x: ['0%', `${(to.c - from.c) * 100}%`, `${(to.c - from.c) * 100}%`], y: ['0%', `${(to.r - from.r) * 100}%`, `${(to.r - from.r) * 100}%`] }}
      exit={{ opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}>
      <svg viewBox="-50 -50 100 100" width="100%" height="100%">
        <path d="M-6 -36 C-6 -46 8 -46 8 -36 L8 -6 C12 -12 24 -10 24 0 C28 -6 40 -2 38 8 C44 6 50 12 46 22 L40 40 C36 48 30 50 20 50 L-6 50 C-16 50 -20 44 -24 36 L-38 8 C-42 0 -32 -8 -24 0 L-6 16Z" fill="#fff" stroke="#2b160f" strokeWidth="5" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}

export function SettingsToggles() {
  const settings = useGame((s) => s.settings);
  const set = useGame((s) => s.set);
  const row = (k: keyof typeof settings, label: string) => (
    <button className="toggle-row" onClick={() => { set((s) => ({ settings: { ...s.settings, [k]: !s.settings[k] } })); sfx.tap(); }}>
      <span className="display">{label}</span>
      <span className={`toggle ${settings[k] ? 'on' : ''}`}><i /></span>
    </button>
  );
  return <div className="toggles">{row('sound', 'Sound FX')}{row('music', 'Music')}{row('haptics', 'Haptics')}</div>;
}

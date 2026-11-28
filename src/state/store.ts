import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CityId } from '../game/levels';
import { LEVEL_COUNT } from '../game/levels';
import { CITIES, PIZZAS, UPGRADES, upgradeById, upgradeCost, type PizzaRecipe } from '../game/catalog';

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 20 * 60 * 1000;
export const TIP_INTERVAL_MS = 45 * 1000;

export interface CustomPizza { id: string; name: string; sauce: string; crust: string; cheese: string; toppings: string[]; createdAt: number }
export interface Redemption { id: string; rewardId: string; code: string; at: number }

export interface Location { open: boolean; upgrades: Record<string, number> }

export interface SaveState {
  onboarded: boolean;
  tutorial: 'intro' | 'firstLevel' | 'build' | 'done';
  coins: number;
  stars: number;          // spendable
  totalStars: number;     // lifetime earned
  points: number;         // Doughbrik's Rewards points
  hearts: number;
  heartsAt: number;
  levelStars: Record<number, number>;
  levelBest: Record<number, number>;
  unlocked: number;
  boosters: { pin: number; cutter: number; shuffle: number };
  locations: Record<CityId, Location>;
  city: CityId;
  ingredients: number[];
  pizzas: string[];
  custom: CustomPizza[];
  outfits: string[];
  outfit: string;
  redemptions: Redemption[];
  daily: { last: string; streak: number };
  dailyChallenge: string;
  missionsClaimed: string[];
  stats: { won: number; played: number; specials: number; rush: number; daily: number; lab: number; redeemed: number; shared: number; challenges: number };
  weekly: { week: string; stars: number; rushBest: number };
  event: { week: string; points: number; claimed: number[] };
  creator: number[];
  tipsAt: number;
  shopFreeAt: number;
  settings: { sound: boolean; music: boolean; haptics: boolean };
  name: string;
}

export interface Actions {
  set: (fn: (s: SaveState) => Partial<SaveState>) => void;
  syncHearts: () => void;
  spendHeart: () => boolean;
  refillHearts: () => void;
  addCoins: (n: number) => void;
  completeLevel: (id: number, stars: number, score: number, collected: number[]) => { coins: number; newStars: number; points: number };
  failLevel: (collected: number[]) => void;
  buyUpgrade: (id: string) => boolean;
  openCity: (id: CityId) => boolean;
  bakePizza: (p: PizzaRecipe) => void;
  claimDaily: () => number | null;
  claimTips: () => number;
  reset: () => void;
}

const blankUpgrades = () => Object.fromEntries(UPGRADES.map((u) => [u.id, 0]));
const initialLocations = () =>
  Object.fromEntries(CITIES.map((c, i) => [c.id, { open: i === 0, upgrades: blankUpgrades() }])) as Record<CityId, Location>;

export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function weekKey(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return dateKey(m);
}
export function weekEndsIn(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7) + 7);
  return m.getTime() - d.getTime();
}

const initial = (): SaveState => ({
  onboarded: false,
  tutorial: 'intro',
  coins: 500,
  stars: 0,
  totalStars: 0,
  points: 0,
  hearts: MAX_HEARTS,
  heartsAt: Date.now(),
  levelStars: {},
  levelBest: {},
  unlocked: 1,
  boosters: { pin: 3, cutter: 3, shuffle: 3 },
  locations: initialLocations(),
  city: 'hollywood',
  ingredients: [0, 0, 0, 0, 0, 0],
  pizzas: [],
  custom: [],
  outfits: ['classic'],
  outfit: 'classic',
  redemptions: [],
  daily: { last: '', streak: 0 },
  dailyChallenge: '',
  missionsClaimed: [],
  stats: { won: 0, played: 0, specials: 0, rush: 0, daily: 0, lab: 0, redeemed: 0, shared: 0, challenges: 0 },
  weekly: { week: weekKey(), stars: 0, rushBest: 0 },
  event: { week: weekKey(), points: 0, claimed: [] },
  creator: [],
  tipsAt: Date.now(),
  shopFreeAt: 0,
  settings: { sound: true, music: true, haptics: true },
  name: 'You',
});

export const DAILY_REWARDS = [
  { coins: 100 }, { coins: 150, booster: 'pin' as const }, { coins: 200 }, { coins: 250, booster: 'cutter' as const },
  { coins: 300 }, { coins: 400, booster: 'shuffle' as const }, { coins: 750, stars: 2 },
];

export const useGame = create<SaveState & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      set: (fn) => set((s) => fn(s)),
      syncHearts: () => {
        const s = get();
        const wk = weekKey();
        const patch: Partial<SaveState> = {};
        if (s.weekly.week !== wk) patch.weekly = { week: wk, stars: 0, rushBest: 0 };
        if (s.event.week !== wk) patch.event = { week: wk, points: 0, claimed: [] };
        if (s.hearts >= MAX_HEARTS) {
          patch.heartsAt = Date.now();
        } else {
          const gained = Math.floor((Date.now() - s.heartsAt) / HEART_REGEN_MS);
          if (gained > 0) {
            const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
            patch.hearts = hearts;
            patch.heartsAt = hearts >= MAX_HEARTS ? Date.now() : s.heartsAt + gained * HEART_REGEN_MS;
          }
        }
        set(patch);
      },
      spendHeart: () => {
        get().syncHearts();
        const s = get();
        if (s.hearts <= 0) return false;
        set({ hearts: s.hearts - 1, heartsAt: s.hearts >= MAX_HEARTS ? Date.now() : s.heartsAt });
        return true;
      },
      refillHearts: () => set({ hearts: MAX_HEARTS, heartsAt: Date.now() }),
      addCoins: (n) => set((s) => ({ coins: s.coins + n })),
      completeLevel: (id, stars, score, collected) => {
        const s = get();
        const prev = s.levelStars[id] ?? 0;
        const newStars = id < 800 ? Math.max(0, stars - prev) : stars;
        const first = id < 800 && !s.levelStars[id];
        const coins = 40 + stars * 25 + (first ? 60 : 0);
        const points = 25 + newStars * 10;
        const ingredients = s.ingredients.map((n, i) => n + (collected[i] ?? 0));
        const patch: Partial<SaveState> = {
          coins: s.coins + coins,
          stars: s.stars + newStars,
          totalStars: s.totalStars + newStars,
          points: s.points + points,
          ingredients,
          stats: { ...s.stats, won: s.stats.won + 1, played: s.stats.played + 1 },
          weekly: { ...s.weekly, stars: s.weekly.stars + stars },
          event: { ...s.event, points: s.event.points + stars * 20 + 20 },
          // a win refunds the heart spent to start the level
          hearts: Math.min(MAX_HEARTS, s.hearts + 1),
        };
        if (id < 800) {
          patch.levelStars = { ...s.levelStars, [id]: Math.max(prev, stars) };
          patch.levelBest = { ...s.levelBest, [id]: Math.max(s.levelBest[id] ?? 0, score) };
          patch.unlocked = Math.min(LEVEL_COUNT + 1, Math.max(s.unlocked, id + 1));
          // city completion → outfit
          const city = CITIES.find((c) => c.lastLevel === id);
          if (city && !s.outfits.includes(city.outfit)) patch.outfits = [...s.outfits, city.outfit];
        }
        set(patch);
        return { coins, newStars, points };
      },
      failLevel: (collected) => {
        const s = get();
        set({
          ingredients: s.ingredients.map((n, i) => n + (collected[i] ?? 0)),
          stats: { ...s.stats, played: s.stats.played + 1 },
        });
      },
      buyUpgrade: (id) => {
        const s = get();
        const loc = s.locations[s.city];
        const up = upgradeById(id);
        const lvl = loc.upgrades[id] ?? 0;
        if (lvl >= up.levels.length) return false;
        const cost = upgradeCost(s.city, up, lvl);
        if (s.stars < cost.stars || s.coins < cost.coins) return false;
        set({
          stars: s.stars - cost.stars,
          coins: s.coins - cost.coins,
          points: s.points + 15,
          locations: { ...s.locations, [s.city]: { ...loc, upgrades: { ...loc.upgrades, [id]: lvl + 1 } } },
        });
        return true;
      },
      openCity: (id) => {
        const s = get();
        const city = CITIES.find((c) => c.id === id)!;
        if (s.locations[id].open) { set({ city: id }); return true; }
        if (s.coins < city.openCost || s.unlocked < city.firstLevel) return false;
        set({ coins: s.coins - city.openCost, city: id, locations: { ...s.locations, [id]: { ...s.locations[id], open: true } } });
        return true;
      },
      bakePizza: (p) => {
        const s = get();
        if (s.pizzas.includes(p.id)) return;
        set({ pizzas: [...s.pizzas, p.id], coins: s.coins + p.reward, points: s.points + 50 });
      },
      claimDaily: () => {
        const s = get();
        const today = dateKey();
        if (s.daily.last === today) return null;
        const y = new Date(); y.setDate(y.getDate() - 1);
        const streak = s.daily.last === dateKey(y) ? (s.daily.streak % 7) + 1 : 1;
        const r = DAILY_REWARDS[streak - 1];
        const boosters = { ...s.boosters };
        if (r.booster) boosters[r.booster] += 1;
        set({ daily: { last: today, streak }, coins: s.coins + r.coins, stars: s.stars + (r.stars ?? 0), totalStars: s.totalStars + (r.stars ?? 0), boosters, points: s.points + 10 });
        return streak;
      },
      claimTips: () => {
        const s = get();
        const tips = pendingTips(s);
        if (tips <= 0) return 0;
        set({ coins: s.coins + tips, tipsAt: Date.now() });
        return tips;
      },
      reset: () => set(initial()),
    }),
    { name: 'doughbriks-save-v1', version: 1 },
  ),
);

export function rating(s: SaveState, city: CityId = s.city) {
  return Object.values(s.locations[city].upgrades).reduce((a, b) => a + b, 0);
}

/** passive tips: customers leave coins based on restaurant rating */
export function pendingTips(s: SaveState) {
  const r = rating(s);
  const ticks = Math.floor((Date.now() - s.tipsAt) / TIP_INTERVAL_MS);
  const per = 2 + r;
  return Math.min(ticks * per, 60 + r * 25);
}

export function pizzaProgress(s: SaveState, p: PizzaRecipe) {
  const parts: { label: string; have: number; need: number }[] = [];
  const names = ['Pepperoni', 'Mozzarella', 'Tomato', 'Basil', 'Mushroom', 'Slice'];
  if (p.needs.ingredients)
    Object.entries(p.needs.ingredients).forEach(([k, n]) => parts.push({ label: names[Number(k)], have: Math.min(n!, s.ingredients[Number(k)]), need: n! }));
  if (p.needs.city) {
    const c = CITIES.find((x) => x.id === p.needs.city)!;
    parts.push({ label: `Complete ${c.name}`, have: Math.max(0, Math.min(c.lastLevel - c.firstLevel + 1, s.unlocked - c.firstLevel)), need: c.lastLevel - c.firstLevel + 1 });
  }
  if (p.needs.stars) parts.push({ label: 'Total stars', have: Math.min(p.needs.stars, s.totalStars), need: p.needs.stars });
  if (p.needs.level) parts.push({ label: `Reach level ${p.needs.level}`, have: Math.min(p.needs.level, s.unlocked), need: p.needs.level });
  const ready = parts.every((x) => x.have >= x.need);
  return { parts, ready, frac: parts.reduce((a, x) => a + x.have / x.need, 0) / parts.length };
}

export const allPizzaIds = PIZZAS.map((p) => p.id);

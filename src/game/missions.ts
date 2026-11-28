import type { SaveState } from '../state/store';

export interface Mission {
  id: string;
  title: string;
  line: string; // Doughbrik's dialogue
  reward: { coins?: number; stars?: number; points?: number };
  progress: (s: SaveState) => [number, number];
  go?: 'play' | 'build' | 'daily' | 'collection' | 'lab' | 'rush' | 'rewards' | 'map';
}

const up = (s: SaveState, id: string) => s.locations.hollywood.upgrades[id] ?? 0;
const beat = (n: number) => (s: SaveState): [number, number] => [Math.min(n, s.unlocked - 1), n];

export const MISSIONS: Mission[] = [
  { id: 'm1', title: 'Win your first level', line: "Let's cook! Beat Level 1 and the stars will roll in.", reward: { coins: 100 }, progress: beat(1), go: 'play' },
  { id: 'm2', title: 'Fire up a Brick Oven', line: 'A pizzeria without an oven is just a room. Build one!', reward: { coins: 150 }, progress: (s) => [Math.min(1, up(s, 'oven')), 1], go: 'build' },
  { id: 'm3', title: 'Claim a Daily Reward', line: 'Free dough every day. Grab it from the gift box!', reward: { coins: 100 }, progress: (s) => [s.daily.streak > 0 ? 1 : 0, 1], go: 'daily' },
  { id: 'm4', title: 'Lay the checkerboard floor', line: 'Every great pizzeria has a red-and-cream floor.', reward: { coins: 150, points: 20 }, progress: (s) => [Math.min(1, up(s, 'floor')), 1], go: 'build' },
  { id: 'm5', title: 'Beat Level 3', line: 'The neighbours are watching. Show them what you can do!', reward: { coins: 200 }, progress: beat(3), go: 'play' },
  { id: 'm6', title: 'Put up the Neon Sign', line: 'Sunset Boulevard needs to see our name glowing!', reward: { coins: 200 }, progress: (s) => [Math.min(1, up(s, 'sign')), 1], go: 'build' },
  { id: 'm7', title: 'Seat your first regulars', line: 'Customers want to sit down. Bistro tables, please!', reward: { coins: 200 }, progress: (s) => [Math.min(1, up(s, 'seating')), 1], go: 'build' },
  { id: 'm8', title: 'Bake a Signature Pizza', line: 'Collect ingredients in levels, then bake a recipe in the Recipe Book.', reward: { coins: 250, points: 30 }, progress: (s) => [Math.min(1, s.pizzas.length), 1], go: 'collection' },
  { id: 'm9', title: 'Invent a pizza in the Lab', line: 'Your pizza, your name. Make something legendary!', reward: { coins: 150, points: 20 }, progress: (s) => [Math.min(1, s.custom.length), 1], go: 'lab' },
  { id: 'm10', title: 'Reach Beverly Hills', line: 'Finish Hollywood and the map opens up. Fancy!', reward: { coins: 300, stars: 1 }, progress: beat(5), go: 'play' },
  { id: 'm11', title: 'Open the patio', line: 'Al fresco slices with a sunset view. Chef\'s kiss.', reward: { coins: 300 }, progress: (s) => [Math.min(1, up(s, 'patio')), 1], go: 'build' },
  { id: 'm12', title: 'Play a Daily Pizza Challenge', line: 'A new challenge every day. Bonus stars for winners!', reward: { coins: 200 }, progress: (s) => [Math.min(1, s.stats.daily), 1], go: 'daily' },
  { id: 'm13', title: 'Enter the Pizza Rush tournament', line: '60 seconds. Unlimited moves. Climb the weekly leaderboard!', reward: { coins: 200 }, progress: (s) => [Math.min(1, s.stats.rush), 1], go: 'rush' },
  { id: 'm14', title: 'Install an Arcade Cabinet', line: 'Kids love it. Grown-ups love it more.', reward: { coins: 300 }, progress: (s) => [Math.min(1, up(s, 'arcade')), 1], go: 'build' },
  { id: 'm15', title: 'Create 25 power-ups', line: 'Match 4 or 5 to make Cutters, Bombs and Supremes!', reward: { coins: 250 }, progress: (s) => [Math.min(25, s.stats.specials), 25], go: 'play' },
  { id: 'm16', title: 'Upgrade to a Wood-Fired Dome', line: 'Real fire. Real flavour. Real Doughbrik\'s.', reward: { coins: 400, points: 40 }, progress: (s) => [Math.min(2, up(s, 'oven')), 2], go: 'build' },
  { id: 'm17', title: 'Redeem a demo reward', line: 'See how game points could turn into real slices!', reward: { coins: 200 }, progress: (s) => [Math.min(1, s.redemptions.length), 1], go: 'rewards' },
  { id: 'm18', title: 'Open Doughbrik\'s Beverly Hills', line: 'Time for location number two. Let\'s expand!', reward: { coins: 500, stars: 2 }, progress: (s) => [s.locations.beverly.open ? 1 : 0, 1], go: 'map' },
  { id: 'm19', title: 'Beat Level 15', line: 'Santa Monica\'s pier awaits. Keep going!', reward: { coins: 500 }, progress: beat(15), go: 'play' },
  { id: 'm20', title: 'Earn 60 stars', line: 'Legends are made of stars. Lots of them.', reward: { coins: 800, stars: 3 }, progress: (s) => [Math.min(60, s.totalStars), 60], go: 'play' },
];

/** first three missions not yet claimed */
export function activeMissions(s: SaveState) {
  return MISSIONS.filter((m) => !s.missionsClaimed.includes(m.id)).slice(0, 3);
}
export const missionDone = (s: SaveState, m: Mission) => { const [a, b] = m.progress(s); return a >= b; };

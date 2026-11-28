import type { Goal } from './engine';

export type CityId = 'hollywood' | 'beverly' | 'santamonica' | 'vegas' | 'newyork' | 'miami' | 'london' | 'tokyo';

export interface LevelDef {
  id: number;
  city: CityId;
  moves: number;
  kinds: number;
  goals: Goal[];
  layout?: string[];
  hard?: boolean;
  seed: number;
}

// 0 Pepperoni, 1 Mozzarella, 2 Tomato, 3 Basil, 4 Mushroom, 5 Slice
const col = (kind: number, count: number): Goal => ({ type: 'collect', kind, count });
const box = (count: number): Goal => ({ type: 'box', count });
const sauce = (count: number): Goal => ({ type: 'sauce', count });

const L = {
  corners: ['#......#', '........', '........', '........', '........', '........', '........', '#......#'],
  boxRow: ['........', '........', '........', '........', '........', 'bbbbbbbb', '........', '........'],
  boxBottom: ['........', '........', '........', '........', '........', '........', 'bbbbbbbb', 'bbbbbbbb'],
  sauceMid: ['........', '........', '..ssss..', '..ssss..', '..ssss..', '..ssss..', '........', '........'],
  sauceAll: ['ssssssss', 'ssssssss', '........', '........', '........', '........', 'ssssssss', 'ssssssss'],
  diamond: ['###..###', '##....##', '#......#', '........', '........', '#......#', '##....##', '###..###'],
  hourglass: ['........', '#......#', '##....##', '###..###', '###..###', '##....##', '#......#', '........'],
  boxCorners: ['bb....bb', 'bb....bb', '........', '........', '........', '........', 'bb....bb', 'bb....bb'],
  pillars: ['.#....#.', '.#....#.', '........', '........', '........', '........', '.#....#.', '.#....#.'],
  boxCross: ['...bb...', '...bb...', '...bb...', 'bbbBBbbb', 'bbbBBbbb', '...bb...', '...bb...', '...bb...'],
  sauceRing: ['SSSSSSSS', 'S......S', 'S......S', 'S......S', 'S......S', 'S......S', 'S......S', 'SSSSSSSS'],
  boxTop: ['BBBBBBBB', 'bbbbbbbb', '........', '........', '........', '........', '........', '........'],
  checkerSauce: ['s.s.s.s.', '.s.s.s.s', 's.s.s.s.', '.s.s.s.s', 's.s.s.s.', '.s.s.s.s', 's.s.s.s.', '.s.s.s.s'],
  heart: ['.##..##.', '........', '........', '........', '#......#', '##....##', '###..###', '########'].map((r, i) => (i === 7 ? '###..###' : r)),
  vault: ['xBBBBBBx', 'B......B', 'B......B', 'B......B', 'B......B', 'B......B', 'B......B', 'xBBBBBBx'],
  sauceBoxes: ['SSbbbbSS', 'SS....SS', '........', '..SSSS..', '..SSSS..', '........', 'SS....SS', 'SSbbbbSS'],
  stairs: ['b.......', 'bb......', 'bbb.....', 'Bbbb....', '....bbbB', '.....bbb', '......bb', '.......b'],
  frame: ['########', '#......#', '#......#', '#......#', '#......#', '#......#', '#......#', '########'],
  sauceStripes: ['SSSSSSSS', '........', 'SSSSSSSS', '........', 'SSSSSSSS', '........', 'SSSSSSSS', '........'],
  fortress: ['..BBBB..', '..B..B..', 'BBB..BBB', 'B......B', 'B......B', 'BBB..BBB', '..B..B..', '..BBBB..'],
};

const count = (layout: string[], chars: string, w = 1) => layout.join('').split('').reduce((n, ch) => n + (chars.includes(ch) ? (ch === ch.toUpperCase() && ch !== '.' && w > 1 ? 2 : 1) : 0), 0);
const boxes = (l: string[]) => l.join('').split('').filter((ch) => 'bBx'.includes(ch)).length;
const sauces = (l: string[]) => l.join('').split('').reduce((n, ch) => n + (ch === 's' ? 1 : ch === 'S' ? 2 : 0), 0);
void count;

type Raw = Omit<LevelDef, 'id' | 'seed' | 'goals'> & { goals?: Goal[] };
const raw: Raw[] = [
  // Hollywood — learn the ropes
  { city: 'hollywood', moves: 22, kinds: 5, goals: [col(2, 12)] },
  { city: 'hollywood', moves: 22, kinds: 5, goals: [col(0, 15), col(1, 15)] },
  { city: 'hollywood', moves: 22, kinds: 5, goals: [col(3, 18), col(0, 14)], layout: L.corners },
  { city: 'hollywood', moves: 24, kinds: 5, layout: L.boxRow },
  { city: 'hollywood', moves: 24, kinds: 5, goals: [col(4, 20), col(2, 20)], layout: L.diamond, hard: true },
  // Beverly Hills — sauce stains
  { city: 'beverly', moves: 22, kinds: 5, layout: L.sauceMid },
  { city: 'beverly', moves: 24, kinds: 5, goals: [col(1, 22), col(3, 22)], layout: L.pillars },
  { city: 'beverly', moves: 26, kinds: 5, layout: L.sauceAll },
  { city: 'beverly', moves: 25, kinds: 6, layout: L.boxCorners, goals: [box(16), col(5, 15)] },
  { city: 'beverly', moves: 26, kinds: 6, layout: L.hourglass, goals: [col(0, 25), col(2, 25), col(4, 20)], hard: true },
  // Santa Monica
  { city: 'santamonica', moves: 26, kinds: 6, layout: L.boxBottom },
  { city: 'santamonica', moves: 24, kinds: 6, layout: L.checkerSauce },
  { city: 'santamonica', moves: 24, kinds: 6, goals: [col(3, 28), col(5, 22)], layout: L.corners },
  { city: 'santamonica', moves: 26, kinds: 6, layout: L.boxCross },
  { city: 'santamonica', moves: 25, kinds: 6, layout: L.sauceRing, hard: true },
  // Las Vegas
  { city: 'vegas', moves: 24, kinds: 6, goals: [col(0, 30), col(1, 30)], layout: L.heart },
  { city: 'vegas', moves: 26, kinds: 6, layout: L.boxTop },
  { city: 'vegas', moves: 25, kinds: 6, layout: L.sauceBoxes },
  { city: 'vegas', moves: 22, kinds: 6, goals: [col(2, 25), col(3, 25), col(4, 25)] },
  { city: 'vegas', moves: 27, kinds: 6, layout: L.vault, hard: true },
  // New York
  { city: 'newyork', moves: 25, kinds: 6, layout: L.stairs },
  { city: 'newyork', moves: 24, kinds: 6, layout: L.sauceStripes },
  { city: 'newyork', moves: 24, kinds: 6, goals: [col(5, 32), col(0, 28)], layout: L.diamond },
  { city: 'newyork', moves: 27, kinds: 6, layout: L.fortress },
  { city: 'newyork', moves: 24, kinds: 6, layout: L.boxCorners, goals: [box(16), col(1, 25), col(4, 25)], hard: true },
  // Miami
  { city: 'miami', moves: 24, kinds: 6, layout: L.sauceAll, goals: [sauce(32), col(2, 20)] },
  { city: 'miami', moves: 25, kinds: 6, layout: L.hourglass, goals: [col(3, 30), col(5, 30)] },
  { city: 'miami', moves: 26, kinds: 6, layout: L.boxRow, goals: [box(8), col(0, 30), col(1, 30)] },
  { city: 'miami', moves: 24, kinds: 6, layout: L.checkerSauce, goals: [sauce(32), col(4, 25)] },
  { city: 'miami', moves: 27, kinds: 6, layout: L.vault, goals: [box(28), col(5, 20)], hard: true },
  // London
  { city: 'london', moves: 25, kinds: 6, layout: L.frame, goals: [col(0, 30), col(2, 30), col(3, 25)] },
  { city: 'london', moves: 26, kinds: 6, layout: L.sauceBoxes },
  { city: 'london', moves: 26, kinds: 6, layout: L.fortress, goals: [box(28), col(1, 25)] },
  { city: 'london', moves: 24, kinds: 6, layout: L.sauceRing, goals: [sauce(56), col(5, 25)] },
  { city: 'london', moves: 28, kinds: 6, layout: L.stairs, goals: [box(20), col(4, 30), col(0, 30)], hard: true },
  // Tokyo
  { city: 'tokyo', moves: 25, kinds: 6, layout: L.pillars, goals: [col(1, 35), col(3, 35), col(5, 30)] },
  { city: 'tokyo', moves: 26, kinds: 6, layout: L.boxCross, goals: [box(20), col(2, 30)] },
  { city: 'tokyo', moves: 25, kinds: 6, layout: L.sauceStripes, goals: [sauce(64), col(0, 25)] },
  { city: 'tokyo', moves: 27, kinds: 6, layout: L.vault, goals: [box(28), col(4, 30), col(1, 30)] },
  { city: 'tokyo', moves: 30, kinds: 6, layout: L.sauceBoxes, goals: [box(8), sauce(40), col(5, 35), col(0, 35)], hard: true },
];

// [moves, goal scale] tuned with a simulated player so the curve rises smoothly
const TUNE: [number, number][] = [[16,1],[18,0.95],[21,1],[23,0.9],[22,0.95],[23,1],[23,0.95],[23,0.75],[23,0.65],[24,0.5],[24,0.3],[24,0.75],[24,0.6],[24,0.75],[24,0.5],[25,0.45],[25,0.65],[25,0.55],[25,0.7],[25,0.45],[25,0.7],[26,0.75],[26,0.6],[26,0.6],[26,0.7],[26,0.75],[26,0.55],[27,0.75],[27,0.8],[27,0.5],[27,0.65],[27,0.65],[27,0.65],[28,0.65],[28,0.8],[28,0.65],[28,0.85],[28,0.8],[28,0.55],[29,0.75]];

export const LEVELS: LevelDef[] = raw.map((r, i) => {
  let goals = r.goals;
  if (!goals) {
    goals = [];
    const lay = r.layout ?? [];
    if (boxes(lay)) goals.push(box(boxes(lay)));
    if (sauces(lay)) goals.push(sauce(sauces(lay)));
  }
  const [moves, f] = TUNE[i] ?? [r.moves, 1];
  goals = goals.map((g) => ({ ...g, count: Math.max(4, Math.round(g.count * f)) }));
  return { ...r, moves, goals, id: i + 1, seed: 1000 + i * 7919 };
});

export const LEVEL_COUNT = LEVELS.length;

export function starThresholds(moves: number): [number, number, number] {
  return [1, moves * 170, moves * 300];
}

export function starsFor(score: number, moves: number) {
  const [, two, three] = starThresholds(moves);
  return score >= three ? 3 : score >= two ? 2 : 1;
}

/** Daily Pizza Challenge: a deterministic level built from the date */
export function dailyLevel(dateKey: string): LevelDef {
  let h = 0;
  for (const ch of dateKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const layouts = [L.corners, L.sauceMid, L.boxRow, L.diamond, L.checkerSauce, L.heart, L.boxCorners];
  const layout = layouts[h % layouts.length];
  const goals: Goal[] = [];
  if (boxes(layout)) goals.push(box(Math.round(boxes(layout) * 0.6)));
  if (sauces(layout)) goals.push(sauce(Math.round(sauces(layout) * 0.6)));
  goals.push(col(h % 6, 16 + (h % 3) * 3));
  if (goals.length < 2) goals.push(col((h + 3) % 6, 22));
  return { id: 900, city: 'hollywood', moves: 24, kinds: 6, goals, layout, seed: h };
}

/** Creator Collab event levels */
export function eventLevel(index: number): LevelDef {
  const lays = [L.heart, L.sauceBoxes, L.fortress];
  const layout = lays[index % 3];
  const goals: Goal[] = [];
  if (boxes(layout)) goals.push(box(Math.round(boxes(layout) * 0.6)));
  if (sauces(layout)) goals.push(sauce(Math.round(sauces(layout) * 0.6)));
  goals.push(col(5, 16 + index * 4));
  return { id: 800 + index, city: 'vegas', moves: 26, kinds: 6, goals, layout, seed: 4242 + index * 13 };
}

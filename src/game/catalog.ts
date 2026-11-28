import type { CityId } from './levels';

// ------------------------------------------------------------------ Cities
export interface City {
  id: CityId;
  name: string;
  tagline: string;
  firstLevel: number;
  lastLevel: number;
  openCost: number;
  outfit: string;
  pizza: string;
  palette: { sky: [string, string, string]; ground: string; street: string; accent: string };
}

export const CITIES: City[] = [
  { id: 'hollywood', name: 'Hollywood', tagline: 'Sunset Boulevard, where it all begins', firstLevel: 1, lastLevel: 5, openCost: 0, outfit: 'shades', pizza: 'walkoffame',
    palette: { sky: ['#4a3f97', '#c25b8f', '#ffb36b'], ground: '#e8c79a', street: '#4b3f4f', accent: '#ffb36b' } },
  { id: 'beverly', name: 'Beverly Hills', tagline: 'Palm-lined luxury and golden crusts', firstLevel: 6, lastLevel: 10, openCost: 1500, outfit: 'tux', pizza: 'goldleaf',
    palette: { sky: ['#5b6fc4', '#e48fb4', '#ffe0a3'], ground: '#f2dcae', street: '#5c5266', accent: '#ffd36b' } },
  { id: 'santamonica', name: 'Santa Monica', tagline: 'Pier-side slices and ocean breeze', firstLevel: 11, lastLevel: 15, openCost: 2500, outfit: 'surfer', pizza: 'pierside',
    palette: { sky: ['#3f8fd0', '#8fd0f0', '#ffe9b8'], ground: '#f4dfae', street: '#59606e', accent: '#4fc3e8' } },
  { id: 'vegas', name: 'Las Vegas', tagline: 'Neon nights, jackpot pies', firstLevel: 16, lastLevel: 20, openCost: 4000, outfit: 'cowboy', pizza: 'jackpot',
    palette: { sky: ['#1b1440', '#5a2a8a', '#e0478a'], ground: '#d9a970', street: '#2a2238', accent: '#ff4fd8' } },
  { id: 'newyork', name: 'New York', tagline: 'Big slices for the big city', firstLevel: 21, lastLevel: 25, openCost: 6000, outfit: 'newsboy', pizza: 'bigapple',
    palette: { sky: ['#30406b', '#7d6fa0', '#f2b28a'], ground: '#cfc3b3', street: '#3a3a44', accent: '#ffcf3a' } },
  { id: 'miami', name: 'Miami', tagline: 'Art-deco heat and hot honey', firstLevel: 26, lastLevel: 30, openCost: 8000, outfit: 'sunhat', pizza: 'heatwave',
    palette: { sky: ['#ff7ab8', '#ffb38a', '#ffe7a8'], ground: '#f7dcc0', street: '#5a4a62', accent: '#2fd6c8' } },
  { id: 'london', name: 'London', tagline: 'Proper pizza, rain or shine', firstLevel: 31, lastLevel: 35, openCost: 10000, outfit: 'bowler', pizza: 'londonfog',
    palette: { sky: ['#5c6b85', '#97a3b8', '#e5d7c4'], ground: '#cbbfae', street: '#3e4250', accent: '#e2382b' } },
  { id: 'tokyo', name: 'Tokyo', tagline: 'Neon alleys and umami pies', firstLevel: 36, lastLevel: 40, openCost: 12000, outfit: 'headband', pizza: 'tokyonights',
    palette: { sky: ['#20194a', '#6a2f7a', '#ff7a9a'], ground: '#e0c8b0', street: '#2b2638', accent: '#ff5a8a' } },
];
export const cityById = (id: CityId) => CITIES.find((c) => c.id === id)!;
export const cityForLevel = (lvl: number) => CITIES.find((c) => lvl >= c.firstLevel && lvl <= c.lastLevel) ?? CITIES[CITIES.length - 1];

// ------------------------------------------------------------------ Upgrades
export interface UpgradeLevel { name: string; stars: number; coins: number; blurb: string }
export interface Upgrade { id: string; name: string; category: 'Kitchen' | 'Dining' | 'Signage' | 'Fun' | 'Style'; levels: UpgradeLevel[] }

export const UPGRADES: Upgrade[] = [
  { id: 'oven', name: 'Pizza Oven', category: 'Kitchen', levels: [
    { name: 'Brick Oven', stars: 1, coins: 0, blurb: 'Every legend starts with fire.' },
    { name: 'Wood-Fired Dome', stars: 3, coins: 400, blurb: 'Blistered crusts in 90 seconds.' },
    { name: 'Golden Triple Oven', stars: 6, coins: 1500, blurb: 'Three decks. Zero waiting.' },
  ] },
  { id: 'sign', name: 'Neon Sign', category: 'Signage', levels: [
    { name: 'Neon Script', stars: 2, coins: 150, blurb: 'Glows all the way down Sunset.' },
    { name: 'Mascot Neon', stars: 4, coins: 700, blurb: 'Doughbrik himself, in pink and gold.' },
  ] },
  { id: 'seating', name: 'Dining Room', category: 'Dining', levels: [
    { name: 'Bistro Tables', stars: 2, coins: 200, blurb: 'Room for the first regulars.' },
    { name: 'Retro Booths', stars: 4, coins: 650, blurb: 'Cherry-red vinyl, chrome trim.' },
    { name: 'Diner Deluxe', stars: 6, coins: 1400, blurb: 'Every seat is the best seat.' },
  ] },
  { id: 'counter', name: 'Kitchen Counter', category: 'Kitchen', levels: [
    { name: 'Dough Station', stars: 2, coins: 250, blurb: 'Hand-stretched, never rushed.' },
    { name: 'Marble Pizza Bar', stars: 5, coins: 1100, blurb: 'Watch the chefs toss it live.' },
  ] },
  { id: 'patio', name: 'Outdoor Patio', category: 'Dining', levels: [
    { name: 'Sidewalk Tables', stars: 2, coins: 300, blurb: 'Sunset views included.' },
    { name: 'Umbrella Patio', stars: 4, coins: 800, blurb: 'Red & white, as it should be.' },
    { name: 'Palm Lounge', stars: 6, coins: 1600, blurb: 'Fairy lights and fan-palms.' },
  ] },
  { id: 'roof', name: 'Rooftop Sign', category: 'Signage', levels: [
    { name: 'Marquee Lights', stars: 3, coins: 500, blurb: 'Bulbs that chase like a movie premiere.' },
    { name: 'Giant Mascot Billboard', stars: 6, coins: 2000, blurb: 'Visible from the Hollywood Hills.' },
  ] },
  { id: 'arcade', name: 'Arcade Corner', category: 'Fun', levels: [
    { name: 'Retro Cabinet', stars: 3, coins: 600, blurb: 'High score: DGH 999,999.' },
    { name: 'Arcade Row + Claw', stars: 5, coins: 1400, blurb: 'Win a plush slice!' },
  ] },
  { id: 'floor', name: 'Floor & Walls', category: 'Style', levels: [
    { name: 'Checkerboard Floor', stars: 1, coins: 100, blurb: 'The classic pizzeria look.' },
    { name: 'Glossy Diner Finish', stars: 4, coins: 900, blurb: 'Polished checkers, red tile walls.' },
  ] },
  { id: 'decor', name: 'Decorations', category: 'Style', levels: [
    { name: 'Potted Palms', stars: 1, coins: 120, blurb: 'A little LA in every corner.' },
    { name: 'Jukebox', stars: 3, coins: 700, blurb: 'Plays doo-wop on the hour.' },
    { name: 'Golden Mascot Statue', stars: 7, coins: 2500, blurb: 'Exclusive. Polished daily.' },
  ] },
  { id: 'uniform', name: 'Staff Uniforms', category: 'Style', levels: [
    { name: 'Classic Reds', stars: 2, coins: 250, blurb: 'Red caps, crisp aprons.' },
    { name: 'Retro Diner Crew', stars: 4, coins: 800, blurb: 'Bow ties and paper hats.' },
    { name: 'Gold Star Crew', stars: 6, coins: 1600, blurb: 'For a five-star kitchen.' },
  ] },
];
export const upgradeById = (id: string) => UPGRADES.find((u) => u.id === id)!;
export const MAX_RATING = UPGRADES.reduce((n, u) => n + u.levels.length, 0);

/** star/coin cost scaled per city */
export function upgradeCost(city: CityId, up: Upgrade, lvl: number) {
  const base = up.levels[lvl];
  const idx = CITIES.findIndex((c) => c.id === city);
  if (idx === 0) return { stars: base.stars, coins: base.coins };
  return { stars: Math.max(1, Math.ceil(base.stars * 0.6)), coins: Math.round((base.coins + 200) * (1 + idx * 0.25)) };
}

// ------------------------------------------------------------------ Pizzas
export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export interface PizzaRecipe {
  id: string; name: string; rarity: Rarity; blurb: string;
  sauce: 'red' | 'white' | 'pesto' | 'bbq';
  toppings: string[];
  needs: { ingredients?: Partial<Record<number, number>>; level?: number; stars?: number; city?: CityId };
  reward: number;
}

export const PIZZAS: PizzaRecipe[] = [
  { id: 'margherita', name: 'Sunset Margherita', rarity: 'Common', sauce: 'red', toppings: ['mozz', 'basil', 'tomato'], blurb: 'Tomato, fior di latte, fresh basil. The one that started it all.', needs: { ingredients: { 2: 40, 1: 40, 3: 20 } }, reward: 150 },
  { id: 'pepperoni', name: 'Classic Pepperoni', rarity: 'Common', sauce: 'red', toppings: ['pepperoni'], blurb: 'Cup-and-char pepperoni, edge to edge.', needs: { ingredients: { 0: 60, 1: 30 } }, reward: 150 },
  { id: 'funghi', name: 'Canyon Funghi', rarity: 'Common', sauce: 'white', toppings: ['mushroom', 'garlic'], blurb: 'Roasted mushrooms over garlic cream.', needs: { ingredients: { 4: 60, 1: 30 } }, reward: 150 },
  { id: 'cheese', name: 'Triple Cheese', rarity: 'Common', sauce: 'red', toppings: ['mozz', 'mozz'], blurb: 'Mozzarella, provolone, parmesan. No apologies.', needs: { ingredients: { 1: 90 } }, reward: 150 },
  { id: 'garden', name: 'Garden Party', rarity: 'Common', sauce: 'pesto', toppings: ['tomato', 'pepper', 'olive', 'basil'], blurb: 'Market veg on basil pesto.', needs: { ingredients: { 3: 60, 2: 40 } }, reward: 150 },
  { id: 'hothoney', name: 'Hot Honey Pepperoni', rarity: 'Rare', sauce: 'red', toppings: ['pepperoni', 'honey', 'jalapeno'], blurb: 'Sweet heat, drizzled to order.', needs: { ingredients: { 0: 150, 5: 80 } }, reward: 300 },
  { id: 'supreme', name: 'Boulevard Supreme', rarity: 'Rare', sauce: 'red', toppings: ['pepperoni', 'sausage', 'mushroom', 'pepper', 'onion', 'olive'], blurb: 'Everything on it. Twice on Sundays.', needs: { ingredients: { 0: 120, 4: 120, 2: 80 } }, reward: 300 },
  { id: 'pesto', name: 'Pesto Bianca', rarity: 'Rare', sauce: 'pesto', toppings: ['mozz', 'tomato', 'arugula'], blurb: 'Bright, green and gorgeous.', needs: { ingredients: { 3: 160, 1: 100 } }, reward: 300 },
  { id: 'bbq', name: 'Studio BBQ Chicken', rarity: 'Rare', sauce: 'bbq', toppings: ['sausage', 'onion', 'arugula'], blurb: 'Smoky, tangy, red-carpet ready.', needs: { ingredients: { 5: 150, 4: 80 } }, reward: 300 },
  { id: 'walkoffame', name: 'Walk of Fame', rarity: 'Epic', sauce: 'red', toppings: ['pepperoni', 'mozz', 'basil', 'honey'], blurb: 'Star-shaped pepperoni for a star player.', needs: { city: 'hollywood' }, reward: 500 },
  { id: 'goldleaf', name: 'Gold Leaf Truffle', rarity: 'Epic', sauce: 'white', toppings: ['mushroom', 'arugula', 'garlic'], blurb: 'Truffle cream and edible gold. Very Rodeo Drive.', needs: { city: 'beverly' }, reward: 500 },
  { id: 'pierside', name: 'Pier-Side Pineapple', rarity: 'Epic', sauce: 'red', toppings: ['pineapple', 'sausage', 'jalapeno'], blurb: 'Sweet, salty, sandy toes.', needs: { city: 'santamonica' }, reward: 500 },
  { id: 'jackpot', name: 'Vegas Jackpot', rarity: 'Epic', sauce: 'bbq', toppings: ['pepperoni', 'sausage', 'pepper', 'onion'], blurb: 'Loaded like a lucky streak.', needs: { city: 'vegas' }, reward: 600 },
  { id: 'bigapple', name: 'Big Apple Fold', rarity: 'Epic', sauce: 'red', toppings: ['pepperoni', 'mozz', 'garlic'], blurb: 'Thin, wide, foldable. Classic five-borough style.', needs: { city: 'newyork' }, reward: 600 },
  { id: 'heatwave', name: 'Miami Heatwave', rarity: 'Epic', sauce: 'red', toppings: ['jalapeno', 'pineapple', 'honey', 'pepper'], blurb: 'Tropical heat with a hot honey finish.', needs: { city: 'miami' }, reward: 700 },
  { id: 'londonfog', name: 'London Fog', rarity: 'Epic', sauce: 'white', toppings: ['mushroom', 'onion', 'mozz'], blurb: 'Caramelised onion and a white-sauce mist.', needs: { city: 'london' }, reward: 700 },
  { id: 'tokyonights', name: 'Tokyo Nights', rarity: 'Legendary', sauce: 'bbq', toppings: ['sausage', 'onion', 'arugula', 'jalapeno'], blurb: 'Teriyaki glaze, scallion, neon glow.', needs: { city: 'tokyo' }, reward: 1000 },
  { id: 'golden', name: 'The Golden Slice', rarity: 'Legendary', sauce: 'red', toppings: ['pepperoni', 'mozz', 'basil', 'honey', 'mushroom'], blurb: 'Only for those with 60 stars to their name.', needs: { stars: 60 }, reward: 1200 },
  { id: 'signature', name: "Doughbrik's Signature", rarity: 'Legendary', sauce: 'red', toppings: ['pepperoni', 'sausage', 'mozz', 'basil', 'honey', 'garlic'], blurb: 'The secret recipe. Reach level 25 to earn it.', needs: { level: 25 }, reward: 1500 },
];

export const RARITY_COLORS: Record<Rarity, { bg: string; edge: string; text: string }> = {
  Common: { bg: '#fff4dd', edge: '#c9a06a', text: '#7a5a34' },
  Rare: { bg: '#e2f4e4', edge: '#2f7a56', text: '#1f4d3a' },
  Epic: { bg: '#ffe3dc', edge: '#e2382b', text: '#b8231b' },
  Legendary: { bg: '#fff1c2', edge: '#e0900f', text: '#9a5a00' },
};

export const TOPPINGS: { id: string; name: string; spice: number; cheese: number }[] = [
  { id: 'pepperoni', name: 'Pepperoni', spice: 1, cheese: 0 },
  { id: 'mushroom', name: 'Mushroom', spice: 0, cheese: 0 },
  { id: 'basil', name: 'Basil', spice: 0, cheese: 0 },
  { id: 'tomato', name: 'Tomato', spice: 0, cheese: 0 },
  { id: 'mozz', name: 'Fresh Mozz', spice: 0, cheese: 2 },
  { id: 'olive', name: 'Olives', spice: 0, cheese: 0 },
  { id: 'pepper', name: 'Peppers', spice: 1, cheese: 0 },
  { id: 'onion', name: 'Red Onion', spice: 0, cheese: 0 },
  { id: 'jalapeno', name: 'Jalapeño', spice: 3, cheese: 0 },
  { id: 'pineapple', name: 'Pineapple', spice: 0, cheese: 0 },
  { id: 'sausage', name: 'Sausage', spice: 1, cheese: 0 },
  { id: 'honey', name: 'Hot Honey', spice: 2, cheese: 0 },
  { id: 'arugula', name: 'Arugula', spice: 0, cheese: 0 },
  { id: 'garlic', name: 'Garlic', spice: 0, cheese: 0 },
];

// ------------------------------------------------------------------ Outfits
export interface Outfit { id: string; name: string; how: string; cost?: number }
export const OUTFITS: Outfit[] = [
  { id: 'classic', name: 'Classic Cap', how: 'Original look' },
  { id: 'chef', name: "Chef's Toque", how: 'Shop', cost: 1200 },
  { id: 'shades', name: 'Hollywood Shades', how: 'Complete Hollywood' },
  { id: 'tux', name: 'Red Carpet Top Hat', how: 'Complete Beverly Hills' },
  { id: 'surfer', name: 'Surf Shack Lei', how: 'Complete Santa Monica' },
  { id: 'cowboy', name: 'High Roller Hat', how: 'Complete Las Vegas' },
  { id: 'newsboy', name: 'Big Apple Newsboy', how: 'Complete New York' },
  { id: 'sunhat', name: 'Ocean Drive Sun Hat', how: 'Complete Miami' },
  { id: 'bowler', name: 'Proper Bowler', how: 'Complete London' },
  { id: 'headband', name: 'Tokyo Headband', how: 'Complete Tokyo' },
  { id: 'neon', name: 'Neon Visor', how: 'Creator Collab event' },
  { id: 'crown', name: 'Pizza Rush Crown', how: 'Pizza Rush: score 6,000+' },
  { id: 'party', name: 'Party Hat', how: 'Hot Honey Week event' },
];

// ------------------------------------------------------------------ Real-world rewards (demo)
export interface RewardDef { id: string; name: string; desc: string; points: number; art: 'slice' | 'drink' | 'percent' | 'secret' | 'merch' | 'box' }
export const REWARDS: RewardDef[] = [
  { id: 'drink', name: 'Free Fountain Drink', desc: 'Any size soda with your order.', points: 400, art: 'drink' },
  { id: 'slice', name: 'Free Pizza Slice', desc: 'One classic slice, on the house.', points: 600, art: 'slice' },
  { id: 'off10', name: '10% Off Your Order', desc: 'Valid on any in-store order.', points: 900, art: 'percent' },
  { id: 'secret', name: 'Secret Menu Access', desc: 'Unlock the off-menu "Night Owl" pie.', points: 1500, art: 'secret' },
  { id: 'merch', name: 'Exclusive Mascot Tee', desc: 'Limited Doughbrik\'s merch drop.', points: 2500, art: 'merch' },
  { id: 'box', name: 'Limited-Edition Pizza Box', desc: 'Collector\'s neon Sunset box art.', points: 3500, art: 'box' },
];

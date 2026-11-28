import { create } from 'zustand';
import type { LevelDef } from '../game/levels';
import type { GameMode } from '../game/GameScreen';

export type Tab = 'home' | 'map' | 'collection' | 'rewards' | 'shop';
export type Route =
  | { name: Tab }
  | { name: 'social'; tab?: 'leaders' | 'friends' | 'events' | 'rush' }
  | { name: 'game'; level: LevelDef; mode: GameMode; key: number; tutorial?: boolean };

interface Nav {
  route: Route;
  prev: Route;
  pending: { level: LevelDef; mode: GameMode } | null;
  go: (r: Route) => void;
  ask: (level: LevelDef, mode?: GameMode) => void;
  closeAsk: () => void;
}

export const useNav = create<Nav>((set, get) => ({
  route: { name: 'home' },
  prev: { name: 'home' },
  pending: null,
  go: (r) => set({ route: r, prev: get().route.name === 'game' ? get().prev : get().route }),
  ask: (level, mode = 'level') => set({ pending: { level, mode } }),
  closeAsk: () => set({ pending: null }),
}));

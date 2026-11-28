# Doughbrik's Pizza: The Game

A mobile-first match-3 + restaurant-builder prototype for Doughbrik's. Built with React, TypeScript, Vite, Framer Motion and Zustand. Everything runs in the browser: no backend, no external APIs. Progress is saved to `localStorage`.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build && npm run preview
```

Deploy: import the repo in Vercel. `vercel.json` sets the Vite build and an SPA fallback. The app installs as a PWA (manifest + offline service worker).

## What's in it

- **Onboarding**: the mascot welcomes you to Hollywood, then a guided Level 1, your first stars and your first oven upgrade (with a before/after reveal). Takes about 30 seconds.
- **Match-3 engine** (`src/game/engine.ts`): 8×8 board, swipe/drag or tap-tap, valid-move detection, cascades, gravity and refill, auto-shuffle, hints, holes, Dough Boxes (1–3 hits) and sauce stains.
  - Pizza Cutter (match 4): clears a row or column. Hot Honey Bomb (L/T): clears a blast area. Supreme Pizza (match 5): clears one ingredient everywhere. Double Slice (2×2): flies to a goal tile and doubles any special it is swapped with.
  - Every special-on-special combination has its own effect. Tap a special to fire it.
  - Leftover moves turn into cutters in a "Pizza Party" finale.
- **40 levels** across 8 cities. Difficulty was tuned with a simulated player (`src/game/levels.ts`).
- **Restaurant** (`src/art/Restaurant.tsx`): an animated isometric diorama with customers, chef, waiter, passers-by and traffic. It has 10 upgrade lines (26 levels) and each one visibly changes the scene. Customers leave tips you can collect.
- **World map** with 8 fictional expansion cities. Each city has its own scene, opening cost, outfit and epic recipe.
- **Recipe Book** with 19 pizzas in 4 rarities, unlocked from ingredients you collect in play. **Pizza Lab** lets you build, name and share your own pizza cards (PNG export / Web Share).
- **Rewards**: demo-only real-world rewards with points, tiers, progress bars and a simulated QR redemption with a countdown. Every reward is clearly marked as a demonstration.
- **Social**: weekly star league, friend challenges (shareable deep links), shareable level cards, Daily Pizza Challenge, Hot Honey Week event track, a fictional creator collab, collectible mascot outfits and the weekly 60-second **Pizza Rush** tournament.
- **Economy**: hearts (regen + refills), coins, stars, boosters, daily login calendar, missions led by the mascot, and a shop (coin packs are simulated, with no payments).
- Sound effects and music are synthesised with WebAudio. Haptics are used where supported.

Brand artwork (logo, mascot) lives in `public/brand/` and was taken from the supplied concept art. Leaderboard players, the creator and the expansion cities are fictional placeholders.

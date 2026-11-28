/**
 * Doughbrik's match-3 engine. Pure game logic, no rendering.
 * The UI drives it phase by phase (swap → clear → gravity → repeat) so each
 * phase can be animated.
 */
export const N = 8;
export type Special = 'none' | 'cutH' | 'cutV' | 'bomb' | 'supreme' | 'double';
export interface Tile { id: number; kind: number; special: Special }
export interface Cell { tile: Tile | null; hole: boolean; box: number; sauce: number }
export type Pos = { r: number; c: number };

export type Goal =
  | { type: 'collect'; kind: number; count: number }
  | { type: 'box'; count: number }
  | { type: 'sauce'; count: number };

export type Effect =
  | { type: 'line'; dir: 'h' | 'v'; r: number; c: number }
  | { type: 'bomb'; r: number; c: number; radius: number }
  | { type: 'zap'; r: number; c: number; targets: Pos[] }
  | { type: 'fly'; from: Pos; to: Pos }
  | { type: 'nuke'; r: number; c: number };

export interface Activation {
  special: Special;
  r: number;
  c: number;
  kind?: number;      // supreme target colour
  partner?: Special;  // second special for swap combos
  carry?: Special;    // double slice carrying another special
}

export interface StepResult {
  cleared: { r: number; c: number; tile: Tile }[];
  effects: Effect[];
  created: { r: number; c: number; tile: Tile }[];
  boxesHit: Pos[];
  boxesBroken: number;
  sauceCleared: Pos[];
  score: number;
  matchedGroups: number;
}

export interface LevelLayout { layout?: string[]; preset?: string[] }

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (r: number, c: number) => r * N + c;
const inB = (r: number, c: number) => r >= 0 && r < N && c >= 0 && c < N;

export class Match3 {
  grid: Cell[][];
  kinds: number;
  rnd: () => number;
  nextId = 1;
  /** spawn offsets (in rows above the top) for tiles created by the last gravity pass */
  spawnFrom = new Map<number, number>();

  constructor(kinds: number, seed: number, level: LevelLayout = {}) {
    this.kinds = kinds;
    this.rnd = mulberry32(seed);
    this.grid = [];
    for (let r = 0; r < N; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < N; c++) {
        const ch = level.layout?.[r]?.[c] ?? '.';
        row.push({
          tile: null,
          hole: ch === '#',
          box: ch === 'b' ? 1 : ch === 'B' ? 2 : ch === 'x' ? 3 : 0,
          sauce: ch === 's' ? 1 : ch === 'S' ? 2 : 0,
        });
      }
      this.grid.push(row);
    }
    if (level.preset) {
      for (let r = 0; r < N; r++)
        for (let c = 0; c < N; c++) {
          const cell = this.grid[r][c];
          const k = Number(level.preset[r][c]);
          if (this.playable(r, c) && !Number.isNaN(k)) cell.tile = this.newTile(k);
        }
      this.fillEmpty(true);
    } else {
      this.fillEmpty(true);
      let guard = 0;
      while (!this.hasValidMove() && guard++ < 30) this.regenerate();
    }
  }

  newTile(kind: number, special: Special = 'none'): Tile {
    return { id: this.nextId++, kind: special === 'none' ? kind : -1, special };
  }

  /** a cell that can hold a tile */
  playable(r: number, c: number) {
    const cell = this.grid[r][c];
    return !cell.hole && cell.box === 0;
  }

  tileAt(r: number, c: number) { return inB(r, c) ? this.grid[r][c].tile : null; }

  private safeKind(r: number, c: number) {
    const opts: number[] = [];
    for (let k = 0; k < this.kinds; k++) {
      const L1 = this.tileAt(r, c - 1), L2 = this.tileAt(r, c - 2);
      const U1 = this.tileAt(r - 1, c), U2 = this.tileAt(r - 2, c);
      const R1 = this.tileAt(r, c + 1), R2 = this.tileAt(r, c + 2);
      const D1 = this.tileAt(r + 1, c), D2 = this.tileAt(r + 2, c);
      const UL = this.tileAt(r - 1, c - 1);
      const bad =
        (L1?.kind === k && L2?.kind === k) ||
        (U1?.kind === k && U2?.kind === k) ||
        (R1?.kind === k && R2?.kind === k) ||
        (D1?.kind === k && D2?.kind === k) ||
        (L1?.kind === k && R1?.kind === k) ||
        (U1?.kind === k && D1?.kind === k) ||
        (L1?.kind === k && U1?.kind === k && UL?.kind === k);
      if (!bad) opts.push(k);
    }
    if (!opts.length) return Math.floor(this.rnd() * this.kinds);
    return opts[Math.floor(this.rnd() * opts.length)];
  }

  private fillEmpty(safe: boolean) {
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        if (this.playable(r, c) && !this.grid[r][c].tile)
          this.grid[r][c].tile = this.newTile(safe ? this.safeKind(r, c) : Math.floor(this.rnd() * this.kinds));
  }

  private regenerate() {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = this.grid[r][c].tile;
      if (t && t.special === 'none') this.grid[r][c].tile = null;
    }
    this.fillEmpty(true);
  }

  // ---------------------------------------------------------------- matching
  findGroups(hint: Pos[] = []) {
    const owner = new Map<number, number>(); // cell key -> group index
    const parent: number[] = [];
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const union = (a: number, b: number) => { parent[find(a)] = find(b); };
    const runs: { cells: number[]; dir: 'h' | 'v'; len: number }[] = [];
    const squares: number[][] = [];
    const k = (r: number, c: number) => {
      const t = this.tileAt(r, c);
      return t && t.special === 'none' ? t.kind : -9;
    };
    for (let r = 0; r < N; r++) {
      let c = 0;
      while (c < N) {
        const kk = k(r, c);
        let e = c + 1;
        while (e < N && kk >= 0 && k(r, e) === kk) e++;
        if (kk >= 0 && e - c >= 3) runs.push({ cells: range(c, e).map((x) => key(r, x)), dir: 'h', len: e - c });
        c = e;
      }
    }
    for (let c = 0; c < N; c++) {
      let r = 0;
      while (r < N) {
        const kk = k(r, c);
        let e = r + 1;
        while (e < N && kk >= 0 && k(e, c) === kk) e++;
        if (kk >= 0 && e - r >= 3) runs.push({ cells: range(r, e).map((y) => key(y, c)), dir: 'v', len: e - r });
        r = e;
      }
    }
    for (let r = 0; r < N - 1; r++)
      for (let c = 0; c < N - 1; c++) {
        const kk = k(r, c);
        if (kk >= 0 && k(r, c + 1) === kk && k(r + 1, c) === kk && k(r + 1, c + 1) === kk)
          squares.push([key(r, c), key(r, c + 1), key(r + 1, c), key(r + 1, c + 1)]);
      }
    const all = [...runs.map((x) => x.cells), ...squares];
    all.forEach((cells) => cells.forEach((ck) => { if (!owner.has(ck)) { owner.set(ck, parent.length); parent.push(parent.length); } }));
    all.forEach((cells) => cells.forEach((ck) => union(owner.get(cells[0])!, owner.get(ck)!)));
    const groups = new Map<number, { cells: Set<number>; maxH: number; maxV: number; square: boolean }>();
    const g = (ck: number) => {
      const root = find(owner.get(ck)!);
      if (!groups.has(root)) groups.set(root, { cells: new Set(), maxH: 0, maxV: 0, square: false });
      return groups.get(root)!;
    };
    runs.forEach((run) => {
      const grp = g(run.cells[0]);
      run.cells.forEach((ck) => grp.cells.add(ck));
      if (run.dir === 'h') grp.maxH = Math.max(grp.maxH, run.len); else grp.maxV = Math.max(grp.maxV, run.len);
    });
    squares.forEach((sq) => { const grp = g(sq[0]); sq.forEach((ck) => grp.cells.add(ck)); grp.square = true; });

    const hintKeys = hint.map((p) => key(p.r, p.c));
    return [...groups.values()].map((grp) => {
      let special: Special = 'none';
      if (grp.maxH >= 5 || grp.maxV >= 5) special = 'supreme';
      else if (grp.maxH >= 3 && grp.maxV >= 3) special = 'bomb';
      else if (grp.maxH === 4) special = 'cutH';
      else if (grp.maxV === 4) special = 'cutV';
      else if (grp.square) special = 'double';
      const cells = [...grp.cells].sort((a, b) => a - b);
      let at = hintKeys.find((h) => grp.cells.has(h));
      if (at === undefined) {
        if (special === 'bomb') {
          // intersection of the h-run and v-run
          at = cells.find((ck) => {
            const r = Math.floor(ck / N), c = ck % N;
            const h = grp.cells.has(key(r, c - 1)) || grp.cells.has(key(r, c + 1));
            const v = grp.cells.has(key(r - 1, c)) || grp.cells.has(key(r + 1, c));
            return h && v;
          });
        }
        if (at === undefined) at = cells[Math.floor(cells.length / 2)];
      }
      const t = this.grid[Math.floor(cells[0] / N)][cells[0] % N].tile!;
      return { cells, kind: t.kind, special, at };
    });
  }

  // ---------------------------------------------------------------- swapping
  adjacent(a: Pos, b: Pos) { return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1; }

  swap(a: Pos, b: Pos) {
    const A = this.grid[a.r][a.c], B = this.grid[b.r][b.c];
    [A.tile, B.tile] = [B.tile, A.tile];
  }

  /** would swapping these two create anything? */
  swapIsValid(a: Pos, b: Pos) {
    const ta = this.tileAt(a.r, a.c), tb = this.tileAt(b.r, b.c);
    if (!ta || !tb || !this.adjacent(a, b)) return false;
    if (ta.special !== 'none' || tb.special !== 'none') return true;
    this.swap(a, b);
    const ok = this.findGroups().length > 0;
    this.swap(a, b);
    return ok;
  }

  /** activations caused by swapping (after the tiles have been swapped: a now holds what was at b) */
  swapActivations(from: Pos, to: Pos): Activation[] {
    const tMoved = this.tileAt(to.r, to.c)!;   // tile the player dragged
    const tOther = this.tileAt(from.r, from.c)!;
    const sm = tMoved.special, so = tOther.special;
    if (sm !== 'none' && so !== 'none') {
      return [{ special: sm, partner: so, r: to.r, c: to.c }];
    }
    const acts: Activation[] = [];
    if (sm !== 'none') acts.push({ special: sm, r: to.r, c: to.c, kind: tOther.kind });
    if (so !== 'none') acts.push({ special: so, r: from.r, c: from.c, kind: tMoved.kind });
    return acts;
  }

  // ---------------------------------------------------------------- resolving
  private mostCommonKind(): number {
    const counts = new Array(this.kinds).fill(0);
    this.forTiles((t) => { if (t.kind >= 0) counts[t.kind]++; });
    let best = 0;
    counts.forEach((n, i) => { if (n > counts[best]) best = i; });
    return best;
  }

  forTiles(fn: (t: Tile, r: number, c: number) => void) {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = this.grid[r][c].tile; if (t) fn(t, r, c); }
  }

  /** choose a useful target for a flying Double Slice */
  pickTarget(goals: Goal[], exclude: Set<number>): Pos {
    const cands: { p: Pos; w: number }[] = [];
    const wantKinds = new Set(goals.filter((g) => g.type === 'collect' && g.count > 0).map((g) => (g as { kind: number }).kind));
    const wantBox = goals.some((g) => g.type === 'box' && g.count > 0);
    const wantSauce = goals.some((g) => g.type === 'sauce' && g.count > 0);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (exclude.has(key(r, c))) continue;
      const cell = this.grid[r][c];
      if (cell.hole) continue;
      let w = 1;
      if (cell.box > 0) w = wantBox ? 40 : 0;
      else if (!cell.tile) continue;
      if (cell.sauce > 0 && wantSauce) w += 30;
      if (cell.tile && wantKinds.has(cell.tile.kind)) w += 8;
      if (w > 0) cands.push({ p: { r, c }, w });
    }
    if (!cands.length) return { r: 3, c: 3 };
    const top = Math.max(...cands.map((x) => x.w));
    const best = cands.filter((x) => x.w === top);
    return best[Math.floor(this.rnd() * best.length)].p;
  }

  /**
   * One clear phase. Combines matches on the board with explicit activations
   * (from swaps/taps/boosters), chains specials, removes tiles and places new specials.
   */
  step(goals: Goal[], hint: Pos[] = [], activations: Activation[] = [], extraClears: Pos[] = []): StepResult | null {
    const groups = this.findGroups(hint);
    if (!groups.length && !activations.length && !extraClears.length) return null;

    const clear = new Set<number>();
    const matchedCells = new Set<number>();
    const effects: Effect[] = [];
    const triggered = new Set<number>(); // tile ids already activated
    const queue: Activation[] = [...activations];
    const created: { r: number; c: number; tile: Tile }[] = [];
    const reserved = new Set<number>();
    let score = 0;

    activations.forEach((a) => { const t = this.tileAt(a.r, a.c); if (t) triggered.add(t.id); });

    for (const grp of groups) {
      grp.cells.forEach((ck) => { clear.add(ck); matchedCells.add(ck); });
      score += grp.cells.length * 20;
      if (grp.special !== 'none') {
        const r = Math.floor(grp.at / N), c = grp.at % N;
        created.push({ r, c, tile: this.newTile(grp.kind, grp.special) });
        reserved.add(grp.at);
        score += 80;
      }
    }
    extraClears.forEach((p) => clear.add(key(p.r, p.c)));

    // any special caught in a plain match/extra clear fires too
    const enqueueCaught = () => {
      clear.forEach((ck) => {
        const r = Math.floor(ck / N), c = ck % N;
        const t = this.grid[r][c].tile;
        if (t && t.special !== 'none' && !triggered.has(t.id)) {
          triggered.add(t.id);
          queue.push({ special: t.special, r, c });
        }
      });
    };
    enqueueCaught();

    const add = (r: number, c: number) => { if (inB(r, c) && !this.grid[r][c].hole) clear.add(key(r, c)); };
    let guard = 0;
    while (queue.length && guard++ < 200) {
      const a = queue.shift()!;
      clear.add(key(a.r, a.c));
      const s = a.special, p = a.partner;
      const isCut = (x?: Special) => x === 'cutH' || x === 'cutV';
      if (p) {
        // ------- two specials swapped together
        const pair = [s, p];
        if (s === 'supreme' && p === 'supreme') {
          effects.push({ type: 'nuke', r: a.r, c: a.c });
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) add(r, c);
          score += 2000;
        } else if (pair.includes('supreme')) {
          const other = s === 'supreme' ? p : s;
          const kind = this.mostCommonKind();
          const targets: Pos[] = [];
          this.forTiles((t, r, c) => {
            if (t.kind === kind) {
              targets.push({ r, c });
              const sp: Special = isCut(other) ? (this.rnd() < 0.5 ? 'cutH' : 'cutV') : other;
              t.special = sp; t.kind = -1;
              triggered.add(t.id);
              queue.push({ special: sp, r, c });
            }
          });
          effects.push({ type: 'zap', r: a.r, c: a.c, targets });
          score += 600;
        } else if (pair.includes('double')) {
          const other = s === 'double' ? p : s;
          if (other === 'double') {
            for (let i = 0; i < 3; i++) queue.push({ special: 'double', r: a.r, c: a.c });
          } else {
            queue.push({ special: other, r: a.r, c: a.c });
            queue.push({ special: 'double', r: a.r, c: a.c, carry: other });
          }
          score += 300;
        } else if (isCut(s) && isCut(p)) {
          effects.push({ type: 'line', dir: 'h', r: a.r, c: a.c }, { type: 'line', dir: 'v', r: a.r, c: a.c });
          for (let i = 0; i < N; i++) { add(a.r, i); add(i, a.c); }
          score += 300;
        } else if (pair.includes('bomb') && (isCut(s) || isCut(p))) {
          for (let d = -1; d <= 1; d++) {
            effects.push({ type: 'line', dir: 'h', r: a.r + d, c: a.c }, { type: 'line', dir: 'v', r: a.r, c: a.c + d });
            for (let i = 0; i < N; i++) { add(a.r + d, i); add(i, a.c + d); }
          }
          score += 500;
        } else {
          // bomb + bomb
          effects.push({ type: 'bomb', r: a.r, c: a.c, radius: 4 });
          for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) if (Math.abs(dr) + Math.abs(dc) <= 4) add(a.r + dr, a.c + dc);
          score += 500;
        }
      } else if (s === 'cutH') {
        effects.push({ type: 'line', dir: 'h', r: a.r, c: a.c });
        for (let i = 0; i < N; i++) add(a.r, i);
        score += 120;
      } else if (s === 'cutV') {
        effects.push({ type: 'line', dir: 'v', r: a.r, c: a.c });
        for (let i = 0; i < N; i++) add(i, a.c);
        score += 120;
      } else if (s === 'bomb') {
        effects.push({ type: 'bomb', r: a.r, c: a.c, radius: 2 });
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (Math.abs(dr) + Math.abs(dc) <= 2) add(a.r + dr, a.c + dc);
        score += 150;
      } else if (s === 'supreme') {
        const kind = a.kind !== undefined && a.kind >= 0 ? a.kind : this.mostCommonKind();
        const targets: Pos[] = [];
        this.forTiles((t, r, c) => { if (t.kind === kind) { targets.push({ r, c }); add(r, c); } });
        effects.push({ type: 'zap', r: a.r, c: a.c, targets });
        score += 300;
      } else if (s === 'double') {
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => add(a.r + dr, a.c + dc));
        const to = this.pickTarget(goals, clear);
        effects.push({ type: 'fly', from: { r: a.r, c: a.c }, to });
        add(to.r, to.c);
        if (a.carry) queue.push({ special: a.carry, r: to.r, c: to.c });
        score += 150;
      }
      enqueueCaught();
    }

    // ---- apply
    const cleared: StepResult['cleared'] = [];
    const sauceCleared: Pos[] = [];
    const boxesHit: Pos[] = [];
    let boxesBroken = 0;
    const boxHitOnce = new Set<number>();
    const hitBox = (r: number, c: number) => {
      const ck = key(r, c);
      if (!inB(r, c) || boxHitOnce.has(ck)) return;
      const cell = this.grid[r][c];
      if (cell.box > 0) {
        boxHitOnce.add(ck);
        cell.box--;
        boxesHit.push({ r, c });
        score += 40;
        if (cell.box === 0) boxesBroken++;
      }
    };
    clear.forEach((ck) => {
      const r = Math.floor(ck / N), c = ck % N;
      const cell = this.grid[r][c];
      if (cell.box > 0) { hitBox(r, c); return; }
      if (cell.tile) {
        cleared.push({ r, c, tile: cell.tile });
        cell.tile = null;
        if (cell.sauce > 0) { cell.sauce--; sauceCleared.push({ r, c }); score += 30; }
      }
    });
    matchedCells.forEach((ck) => {
      const r = Math.floor(ck / N), c = ck % N;
      hitBox(r - 1, c); hitBox(r + 1, c); hitBox(r, c - 1); hitBox(r, c + 1);
    });
    created.forEach((cr) => { if (this.playable(cr.r, cr.c)) this.grid[cr.r][cr.c].tile = cr.tile; });
    score += Math.max(0, cleared.length - 3) * 10;
    return { cleared, effects, created, boxesHit, boxesBroken, sauceCleared, score, matchedGroups: groups.length };
  }

  /** drop tiles and refill. Returns true if anything moved. */
  gravity(): boolean {
    this.spawnFrom.clear();
    let moved = false;
    for (let c = 0; c < N; c++) {
      const slots: number[] = [];
      for (let r = 0; r < N; r++) if (this.playable(r, c)) slots.push(r);
      const tiles = slots.map((r) => this.grid[r][c].tile).filter(Boolean) as Tile[];
      const missing = slots.length - tiles.length;
      if (missing === 0) continue;
      moved = true;
      const fresh: Tile[] = [];
      for (let i = 0; i < missing; i++) {
        const t = this.newTile(Math.floor(this.rnd() * this.kinds));
        this.spawnFrom.set(t.id, -(missing - i));
        fresh.push(t);
      }
      const col = [...fresh, ...tiles];
      slots.forEach((r, i) => { this.grid[r][c].tile = col[i]; });
    }
    return moved;
  }

  // ---------------------------------------------------------------- moves
  findHint(): [Pos, Pos] | null {
    let special: Pos | null = null;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = this.tileAt(r, c);
      if (!t) continue;
      if (t.special !== 'none' && !special) special = { r, c };
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const b = { r: r + dr, c: c + dc };
        if (!inB(b.r, b.c) || !this.tileAt(b.r, b.c)) continue;
        const tb = this.tileAt(b.r, b.c)!;
        if (t.special !== 'none' || tb.special !== 'none') continue;
        if (this.swapIsValid({ r, c }, b)) return [{ r, c }, b];
      }
    }
    if (special) {
      const nb = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dr, dc]) => ({ r: special!.r + dr, c: special!.c + dc })).find((p) => inB(p.r, p.c) && this.tileAt(p.r, p.c));
      if (nb) return [special, nb];
    }
    return null;
  }

  hasValidMove() { return this.findHint() !== null; }

  shuffle() {
    const pos: Pos[] = [];
    const ks: number[] = [];
    this.forTiles((t, r, c) => { if (t.special === 'none') { pos.push({ r, c }); ks.push(t.kind); } });
    for (let attempt = 0; attempt < 60; attempt++) {
      for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
      pos.forEach((p, i) => { this.grid[p.r][p.c].tile!.kind = ks[i]; });
      if (!this.findGroups().length && this.hasValidMove()) return;
    }
    this.regenerate();
    let g = 0;
    while (!this.hasValidMove() && g++ < 30) this.regenerate();
  }

  countBoxes() { let n = 0; this.grid.forEach((row) => row.forEach((c) => { if (c.box > 0) n++; })); return n; }
  countSauce() { let n = 0; this.grid.forEach((row) => row.forEach((c) => { n += c.sauce; })); return n; }
}

function range(a: number, b: number) { const out: number[] = []; for (let i = a; i < b; i++) out.push(i); return out; }

// The block grid: one floating island's generation (grass over dirt over stone, a sandy rim, sand
// pockets, and the beacon arch at the centre), reading and writing cells, digging and placing, the
// twist's planted seeds growing through three stages, and the loose sand that falls when nothing holds it.
import { AIR, BEACON, BLOCKS, CRYSTALBLOOM, DIRT, FALL_EVERY, GRASS, GROW_SECONDS, SAND, SEED_KINDS, SPROUT, STONE, WORLD, YOUNG } from './config.js';

export function createWorld(random) {
  const w = WORLD.width;
  const h = WORLD.height;
  const cells = new Uint8Array(w * h);
  /** Planted seeds not yet mature, by cell index: { kind, stage, timer }. */
  const growth = new Map();
  const state = { cells, growth, surface: new Int16Array(w), beacon: { x: 0, y: 0, lit: false }, fallClock: 0 };

  const index = (x, y) => y * w + x;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const get = (x, y) => (inside(x, y) ? cells[index(x, y)] : AIR);
  const set = (x, y, id) => {
    if (inside(x, y)) cells[index(x, y)] = id;
  };
  const solid = (x, y) => BLOCKS[get(x, y)].solid;

  /**
   * Build the island: a rounded body of stone under a dirt crust and a grass top, widest at the middle
   * and tapering away into the rift, with sand pockets in the crust and the beacon arch at the centre.
   */
  function generate() {
    cells.fill(AIR);
    growth.clear();
    const cx = Math.floor(w / 2);
    const half = w * 0.45;
    for (let x = 0; x < w; x += 1) {
      const t = (x - cx) / half;
      if (Math.abs(t) > 1) {
        state.surface[x] = -1;
        continue;
      }
      const rim = Math.round(t * t * 9);
      const hills = Math.round(Math.sin(x * 0.16) * 1.7 + Math.sin(x * 0.052 + 1.1) * 2.3);
      const ground = WORLD.surface + rim + (Math.abs(x - cx) <= 5 ? 0 : hills);
      state.surface[x] = ground;
      const depth = Math.round(9 * Math.sqrt(Math.max(0.1, 1 - t * t))) + 2;
      for (let y = ground; y < ground + depth && y < h; y += 1) {
        const d = y - ground;
        let id = d === 0 ? GRASS : d < 4 ? DIRT : STONE;
        if (d > 0 && d < 6 && Math.abs(t) > 0.6) id = SAND;
        set(x, y, id);
      }
    }
    // Sand pockets in the crust, so every kind of seed is only a short dig away.
    for (let pocket = 0; pocket < 8; pocket += 1) {
      const px = 6 + Math.floor(random() * (w - 12));
      const base = state.surface[px];
      if (base < 0) continue;
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dy = 2; dy <= 3; dy += 1) if (get(px + dx, base + dy) === DIRT) set(px + dx, base + dy, SAND);
      }
    }
    // The beacon: an arch over the centre, its pillars lifted so the gardener walks under it, and a
    // bar across the top where its six sockets sit.
    const gy = state.surface[cx];
    for (const px of [cx - 3, cx + 3]) {
      set(px, gy - 3, BEACON);
      set(px, gy - 4, BEACON);
    }
    for (let dx = -3; dx <= 3; dx += 1) set(cx + dx, gy - 5, BEACON);
    state.beacon = { x: cx, y: gy - 4, lit: false };
  }

  /**
   * Dig a cell and return the block that was there (or AIR when nothing could be dug). A shoot above
   * the hole goes with it, since it no longer has soil to stand in.
   */
  function dig(x, y) {
    const id = get(x, y);
    if (!inside(x, y) || id === AIR || id === BEACON) return AIR;
    set(x, y, AIR);
    growth.delete(index(x, y));
    if (growth.delete(index(x, y - 1))) set(x, y - 1, AIR);
    return id;
  }

  /** Place a carried block in an empty cell; false when the cell is already taken. */
  function place(x, y, id) {
    if (!inside(x, y) || get(x, y) !== AIR) return false;
    set(x, y, id);
    return true;
  }

  /** Plant a seed of `kind` in an empty cell over dirt or grass — the twist. It grows in place. */
  function plant(x, y, kind) {
    if (!inside(x, y) || get(x, y) !== AIR) return false;
    const below = get(x, y + 1);
    if (below !== DIRT && below !== GRASS) return false;
    set(x, y, SPROUT);
    growth.set(index(x, y), { kind, stage: 0, timer: 0 });
    return true;
  }

  /** Advance every planted seed one step, then let the loose blocks fall. */
  function tick(dt) {
    for (const [key, cell] of growth) {
      cell.timer += dt;
      if (cell.timer < GROW_SECONDS[cell.stage]) continue;
      cell.timer -= GROW_SECONDS[cell.stage];
      if (cell.stage === 0) {
        cell.stage = 1;
        cells[key] = YOUNG;
      } else {
        cells[key] = SEED_KINDS[cell.kind].mature;
        growth.delete(key);
      }
    }
    settle(dt);
  }

  /** The twist's other half: every loose block with air under it drops a tile. Returns how many fell. */
  function settle(dt) {
    state.fallClock += dt;
    if (state.fallClock < FALL_EVERY) return 0;
    state.fallClock -= FALL_EVERY;
    let fell = 0;
    for (let y = h - 2; y >= 0; y -= 1) {
      for (let x = 0; x < w; x += 1) {
        const id = get(x, y);
        if (!BLOCKS[id].loose) continue;
        // A shoot growing in the cell below holds the block up, as any block would.
        if (get(x, y + 1) !== AIR || growth.has(index(x, y + 1))) continue;
        set(x, y + 1, id);
        set(x, y, AIR);
        fell += 1;
      }
    }
    return fell;
  }

  /** The topmost solid cell of column x, which is where a body stands. */
  function topAt(x) {
    for (let y = 0; y < h; y += 1) if (solid(x, y)) return y;
    return WORLD.surface;
  }

  generate();
  return { state, growth, get, set, solid, dig, place, plant, tick, settle, topAt, generate, width: w, height: h };
}

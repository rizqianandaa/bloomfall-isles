// Bloomfall Isles' tuning, all in one place: the island's dimensions and the fixed step, the block ids,
// the three seed kinds and the block each one becomes, the growth timings, the hotbar, the drop odds,
// the beacon's goal and the gardener's own measurements.

/** The simulation advances in fixed steps of this length, in seconds. */
export const STEP = 1 / 60;
/** The canvas's own pixel size; CSS stretches it to whatever window it lands in. */
export const VIEW = { width: 1280, height: 720 };
/** The size of one cell on screen, in pixels. */
export const TILE = 32;
/** The island in cells: sky overhead, ground around row 15, and the rift below. */
export const WORLD = { width: 64, height: 46, surface: 15 };

export const AIR = 0;
export const GRASS = 1;
export const DIRT = 2;
export const STONE = 3;
export const SAND = 4;
export const BLOOMWOOD = 5;
export const CRYSTALBLOOM = 6;
export const CLOUDTUFT = 7;
export const BEACON = 8;
export const SPROUT = 9;
export const YOUNG = 10;

/**
 * The block table, indexed by id: each kind's name, whether the gardener is stopped by it, its fill
 * colour, and the twist's traits — a grown block that glows, a loose block that drops, a bouncy block,
 * or the seed a mined one can leave behind.
 */
export const BLOCKS = [
  { name: 'Sky', solid: false, color: null },
  { name: 'Grass', solid: true, color: '#4f9c46', seed: 'grass' },
  { name: 'Dirt', solid: true, color: '#8a5a36' },
  { name: 'Stone', solid: true, color: '#7d8593', seed: 'stone' },
  { name: 'Sand', solid: true, color: '#e0c98a', loose: true, seed: 'sand' },
  { name: 'Bloomwood', solid: true, color: '#2f7f66', glow: '#8ff0c0' },
  { name: 'Crystalbloom', solid: true, color: '#3f5cb8', glow: '#a9c8ff' },
  { name: 'Cloudtuft', solid: true, color: '#dbe8f7', bouncy: true },
  { name: 'Beacon', solid: true, color: '#5f4d86', glow: '#ffd479' },
  { name: 'Sprout', solid: false, color: null },
  { name: 'Young shoot', solid: false, color: null },
];

/** The three seeds: the block a full-grown one turns into, plus the two colours its shoot is drawn in. */
export const SEED_KINDS = {
  grass: { name: 'Grass Seed', mature: BLOOMWOOD, grow: '#84e6a2', bud: '#4f9c46' },
  stone: { name: 'Stone Seed', mature: CRYSTALBLOOM, grow: '#a8c4ff', bud: '#3f5cb8' },
  sand: { name: 'Sand Seed', mature: CLOUDTUFT, grow: '#f2ebc8', bud: '#e0c98a' },
};

/** Seconds a planted seed spends in each of its stages: the sprout first, then the young shoot. */
export const GROW_SECONDS = [1.8, 2.4];

/** How often a loose block sitting on air drops a cell, in seconds. */
export const FALL_EVERY = 0.12;

/** The six hotbar slots in order: three blocks to build with, then the three seeds to sow. */
export const HOTBAR = [
  { name: 'Dirt', type: 'block', id: DIRT },
  { name: 'Stone', type: 'block', id: STONE },
  { name: 'Sand', type: 'block', id: SAND },
  { name: 'Grass Seed', type: 'seed', kind: 'grass' },
  { name: 'Stone Seed', type: 'seed', kind: 'stone' },
  { name: 'Sand Seed', type: 'seed', kind: 'sand' },
];

/** The odds a mined block leaves a seed of its kind, and the odds a mined crystal leaves a shard. */
export const SEED_CHANCE = { grass: 0.4, stone: 0.5, sand: 0.55 };
export const SHARD_CHANCE = 0.6;

/** The shards the beacon asks for; and the gardener's box, walk speed, jump, gravity, reach and bounce. */
export const GOAL_SHARDS = 6;
export const PLAYER = { width: 0.75, height: 1.7, speed: 6.2, jump: 11.8, gravity: 32, reach: 5, bounce: 17 };

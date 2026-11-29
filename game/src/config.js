// One place for every tuning number of Bloomfall Isles: the world's size and the fixed step, the block
// kinds, the three seeds and what each grows into, how long a shoot takes, the hotbar, the drop chances,
// the shards the beacon wants and the gardener's own body.

/** The fixed simulation step, in seconds. */
export const STEP = 1 / 60;
/** The drawing surface, in pixels; the canvas is scaled to the window. */
export const VIEW = { width: 1280, height: 720 };
/** One tile on screen, in pixels. */
export const TILE = 32;
/** The world, in tiles: a floating island with open sky above and the rift beneath. */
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
 * Every block kind in id order: its name, whether it is solid, its colour, and the traits the twist
 * gives it — a glowing grown block, a loose block that falls, a bouncy block, or the seed a dig of it
 * can leave behind.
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

/** The three seeds: the block a mature one becomes, and the two colours its shoot is drawn in. */
export const SEED_KINDS = {
  grass: { name: 'Grass Seed', mature: BLOOMWOOD, grow: '#84e6a2', bud: '#4f9c46' },
  stone: { name: 'Stone Seed', mature: CRYSTALBLOOM, grow: '#a8c4ff', bud: '#3f5cb8' },
  sand: { name: 'Sand Seed', mature: CLOUDTUFT, grow: '#f2ebc8', bud: '#e0c98a' },
};

/** How long each stage of a planted seed lasts, in seconds: first the shoot, then the young stem. */
export const GROW_SECONDS = [1.8, 2.4];

/** Every this many seconds a loose block with air beneath it drops one tile. */
export const FALL_EVERY = 0.12;

/** The six hotbar slots, in order: three blocks to build with, then the three seeds to plant. */
export const HOTBAR = [
  { name: 'Dirt', type: 'block', id: DIRT },
  { name: 'Stone', type: 'block', id: STONE },
  { name: 'Sand', type: 'block', id: SAND },
  { name: 'Grass Seed', type: 'seed', kind: 'grass' },
  { name: 'Stone Seed', type: 'seed', kind: 'stone' },
  { name: 'Sand Seed', type: 'seed', kind: 'sand' },
];

/** How often a mined block leaves a seed of its kind, and how often a mined crystal leaves a shard. */
export const SEED_CHANCE = { grass: 0.4, stone: 0.5, sand: 0.55 };
export const SHARD_CHANCE = 0.6;

/** The shards the beacon wants, and the gardener: body size, walk speed, jump, gravity, reach, bounce. */
export const GOAL_SHARDS = 6;
export const PLAYER = { width: 0.75, height: 1.7, speed: 6.2, jump: 11.8, gravity: 32, reach: 5, bounce: 17 };

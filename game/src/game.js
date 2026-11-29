// A single run's rules: the island and the gardener, carried blocks and seeds, the sky shards, the clock
// and the beacon. A mined block may leave its seed, a planted seed becomes its grown block, a full-grown
// Crystalbloom may give up a Sky Shard, and six shards light the beacon to win.
import {
  AIR, BEACON, BLOOMWOOD, CLOUDTUFT, CRYSTALBLOOM, DIRT, GOAL_SHARDS, GRASS, HOTBAR, PLAYER, SAND,
  SEED_CHANCE, SHARD_CHANCE, STONE, TILE, VIEW,
} from './config.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_PAUSED = 'paused';
export const MODE_WON = 'won';
export const MODE_LOST = 'lost';

export function createGame(random) {
  const world = createWorld(random);
  const player = createPlayer(world);
  const camera = { x: 0, y: 0 };
  const run = {
    mode: MODE_TITLE, time: 0, slot: 0, shards: 0, lit: false, message: '', messageTime: 0,
    carried: { [DIRT]: 0, [STONE]: 0, [SAND]: 0 }, seeds: { grass: 0, stone: 0, sand: 0 },
    dug: 0, planted: 0,
  };

  /** A new island, a new gardener, and the few blocks plus one grass seed a run starts with. */
  function reset() {
    world.generate();
    player.spawn(world.state.beacon.x);
    Object.assign(run, {
      time: 0, slot: 0, shards: 0, lit: false, message: '', messageTime: 0,
      carried: { [DIRT]: 4, [STONE]: 0, [SAND]: 0 }, seeds: { grass: 1, stone: 0, sand: 0 }, dug: 0, planted: 0,
    });
    follow(1);
  }

  /** Show a short line of feedback above the hotbar for a while. */
  function say(text) {
    run.message = text;
    run.messageTime = 2.4;
  }

  /** Glide the camera toward the gardener, never past the island's edges. */
  function follow(rate) {
    const b = player.body;
    const tx = (b.x + PLAYER.width / 2) * TILE - VIEW.width / 2;
    const ty = (b.y + PLAYER.height / 2) * TILE - VIEW.height / 2;
    camera.x += (tx - camera.x) * rate;
    camera.y += (ty - camera.y) * rate;
    camera.x = Math.max(0, Math.min(world.width * TILE - VIEW.width, camera.x));
    camera.y = Math.max(0, Math.min(world.height * TILE - VIEW.height, camera.y));
  }

  /** The cell a screen point falls in. */
  function cellAt(px, py) {
    return { x: Math.floor((px + camera.x) / TILE), y: Math.floor((py + camera.y) / TILE) };
  }

  /** Mine a cell and keep what it leaves; when nothing is left, say so. */
  function digAt(cx, cy) {
    if (!player.reaches(cx, cy)) return false;
    const id = world.get(cx, cy);
    if (id === AIR) return false;
    if (id === BEACON) {
      say('The beacon is not mine to break');
      return false;
    }
    world.dig(cx, cy);
    run.dug += 1;
    if (id === GRASS || id === DIRT) {
      run.carried[DIRT] += 1;
      if (id === GRASS && random() < SEED_CHANCE.grass) {
        run.seeds.grass += 1;
        say('A grass seed drops');
      } else say('Dirt');
    } else if (id === STONE) {
      run.carried[STONE] += 1;
      if (random() < SEED_CHANCE.stone) {
        run.seeds.stone += 1;
        say('A stone seed drops');
      } else say('Stone');
    } else if (id === SAND) {
      run.carried[SAND] += 1;
      if (random() < SEED_CHANCE.sand) {
        run.seeds.sand += 1;
        say('A sand seed drops');
      } else say('Sand');
    } else if (id === CRYSTALBLOOM) {
      if (random() < SHARD_CHANCE && run.shards < GOAL_SHARDS) {
        run.shards += 1;
        say(`Sky Shard ${run.shards} / ${GOAL_SHARDS}`);
      } else say('The crystal shatters without a shard');
    } else if (id === BLOOMWOOD) say('Bloomwood cut');
    else if (id === CLOUDTUFT) say('The cloudtuft bursts');
    return true;
  }

  /** Apply the chosen hotbar slot to a cell: build with a block, or sow a seed over dirt or grass. */
  function useAt(cx, cy) {
    const slot = HOTBAR[run.slot];
    if (!player.reaches(cx, cy)) return false;
    if (player.overlaps(cx, cy)) return false;
    if (slot.type === 'block') {
      if (run.carried[slot.id] <= 0) {
        say(`No ${slot.name.toLowerCase()} left`);
        return false;
      }
      if (!world.place(cx, cy, slot.id)) return false;
      run.carried[slot.id] -= 1;
      return true;
    }
    if (run.seeds[slot.kind] <= 0) {
      say(`No ${slot.name.toLowerCase()} — mine one first`);
      return false;
    }
    if (!world.plant(cx, cy, slot.kind)) {
      say('Seeds take root on dirt or grass');
      return false;
    }
    run.seeds[slot.kind] -= 1;
    run.planted += 1;
    say(`${slot.name} planted`);
    return true;
  }

  /** The beacon: six shards light it and win the run, though the gardener may wander on afterwards. */
  function interact() {
    const b = world.state.beacon;
    const mx = player.body.x + PLAYER.width / 2;
    const my = player.body.y + PLAYER.height / 2;
    if (Math.hypot(b.x + 0.5 - mx, b.y + 0.5 - my) > 7) {
      say('Walk under the beacon arch at the island centre');
      return false;
    }
    if (run.lit) {
      say('The beacon already burns');
      return false;
    }
    if (run.shards < GOAL_SHARDS) {
      say(`The beacon wants ${GOAL_SHARDS} Sky Shards (${run.shards} so far)`);
      return false;
    }
    run.lit = true;
    world.state.beacon.lit = true;
    run.mode = MODE_WON;
    return true;
  }

  /** A single step of play. */
  function step(dt, controls) {
    if (run.mode !== MODE_PLAY) return;
    run.time += dt;
    if (run.messageTime > 0) {
      run.messageTime -= dt;
      if (run.messageTime <= 0) run.message = '';
    }
    world.tick(dt);
    if (player.update(dt, controls.move, controls.jump)) {
      run.mode = MODE_LOST;
      run.message = 'You fell into the rift';
      follow(1);
      return;
    }
    if (controls.slot >= 0) run.slot = controls.slot;
    const cell = cellAt(controls.mouse.x, controls.mouse.y);
    if (controls.dig) digAt(cell.x, cell.y);
    else if (controls.place) useAt(cell.x, cell.y);
    follow(0.14);
  }

  reset();
  return { world, player, run, camera, reset, step, follow, cellAt, digAt, useAt, interact, say };
}

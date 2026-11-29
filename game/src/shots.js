// The screenshot scenes behind ?shot=start|play|grow|beacon. Each starts a fresh island from the seed
// and plays the real rules forward: real seeds are planted in real soil, real time passes so they grow
// through their stages, and the beacon's sockets fill from the shards a run has gathered.
import { GOAL_SHARDS, STEP } from './config.js';
import { MODE_PLAY, MODE_TITLE } from './game.js';

/** Hold the controls for `seconds` of play. */
function play(game, seconds, controls) {
  for (let t = 0; t < seconds; t += STEP) {
    game.step(STEP, { move: 0, jump: false, slot: -1, dig: false, place: false, mouse: { x: 0, y: 0 }, ...controls });
  }
}

/**
 * Set `game` to the named scene (start, play, grow or beacon; any other name is start).
 */
export function stageShot(name, game) {
  game.reset();
  const { run, world, player } = game;
  const cx = world.state.beacon.x;
  if (name !== 'play' && name !== 'grow' && name !== 'beacon') {
    run.mode = MODE_TITLE;
    return;
  }
  run.mode = MODE_PLAY;
  // Stand west of the beacon, so the isle's floating rim, the garden and the arch are all in frame.
  player.spawn(cx - 10);
  play(game, 0.4, {});

  // A garden planted on the isle's real ground: a seed of each kind, and more stone seeds to the west.
  const garden = [
    [cx + 4, 'grass'],
    [cx + 5, 'stone'],
    [cx + 6, 'sand'],
    [cx - 7, 'stone'],
    [cx - 8, 'stone'],
  ];
  for (const [x, kind] of garden) world.plant(x, world.topAt(x) - 1, kind);
  run.seeds.grass = 2;
  run.seeds.stone = 1;
  run.seeds.sand = 1;
  run.carried[2] = 3;
  run.carried[3] = 2;
  run.carried[4] = 1;

  if (name === 'grow') {
    play(game, 1.1, {});
    run.shards = 1;
    run.time = 74;
    run.message = 'Seeds sprout, then grow into blocks';
    run.messageTime = 99;
    return;
  }
  if (name === 'play') {
    play(game, 4.1, {});
    run.shards = 2;
    run.time = 128;
    run.message = 'Bloomwood, Crystalbloom and Cloudtuft, grown from seeds';
    run.messageTime = 99;
    return;
  }
  // beacon: the garden has matured, the six sockets are full and the beam is lit.
  play(game, 6.6, {});
  run.shards = GOAL_SHARDS;
  run.lit = true;
  world.state.beacon.lit = true;
  run.time = 296;
  run.message = 'The beacon blazes';
  run.messageTime = 99;
}

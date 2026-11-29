// The four scenes behind ?shot=start|play|grow|beacon. Each starts from a fresh island of the chosen seed
// and then uses the real rules: seeds are sown in real soil, real steps pass so they grow stage by stage,
// and the beacon's sockets fill with the shards a run has gathered.
import { DIRT, GOAL_SHARDS, SAND, STEP, STONE } from './config.js';
import { MODE_PLAY, MODE_TITLE } from './game.js';

/** Hold one fixed set of controls for `seconds` worth of real play steps. */
function play(game, seconds, controls) {
  for (let t = 0; t < seconds; t += STEP) {
    game.step(STEP, { move: 0, jump: false, slot: -1, dig: false, place: false, mouse: { x: 0, y: 0 }, ...controls });
  }
}

/**
 * Put `game` into the named scene: start (the title), play, grow or beacon; any other name is the title.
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
  // Stand the gardener west of the beacon, so the isle's floating rim, the garden and the arch all show.
  player.spawn(cx - 10);
  play(game, 0.4, {});

  // A garden on the isle's real ground: one seed of each kind near the arch, and two stone seeds west.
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
  run.carried[DIRT] = 3;
  run.carried[STONE] = 2;
  run.carried[SAND] = 1;

  if (name === 'grow') {
    // Shoots are up but nothing is full-grown: the twist caught halfway.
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
  // beacon: the garden is full-grown, the six sockets are full and the beam is lit.
  play(game, 6.6, {});
  run.shards = GOAL_SHARDS;
  run.lit = true;
  world.state.beacon.lit = true;
  run.time = 296;
  run.message = 'The beacon blazes';
  run.messageTime = 99;
}

// Boot and the one loop: input is read every frame, the game advances in fixed 1/60 s steps and the
// renderer paints what is there. Between them sit the title, play, paused, won and fallen screens.
//
// ?seed=N fixes the island. ?shot=start|play|grow|beacon (with &seed=N) stages that scene instead of
// running the loop, paints it twice and then sets window.__shotReady for the screenshot tool.
import { STEP, VIEW } from './config.js';
import { createRandom } from './random.js';
import { createGame, MODE_LOST, MODE_PAUSED, MODE_PLAY, MODE_TITLE, MODE_WON } from './game.js';
import { ACTION_CONFIRM, ACTION_INTERACT, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest slice of real time one frame may simulate, so a stalled tab does not leap the gardener. */
const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);

/** Stage one screenshot scene, paint it twice, and let the screenshot tool know it is ready. */
function runShot(name) {
  stageShot(name, game);
  const mouse = { x: VIEW.width / 2 + 96, y: VIEW.height / 2 };
  let painted = 0;
  function paint() {
    renderer.draw(game, mouse, 12);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, VIEW);
  let accumulator = 0;
  let last = performance.now();
  let clock = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    accumulator += elapsed;
    last = now;
    clock += elapsed;

    // The screens first: one press starts, resumes, or carries on after the beacon.
    const actions = input.takeActions();
    const { run } = game;
    if (actions & ACTION_INTERACT && run.mode === MODE_PLAY) game.interact();
    if (actions & ACTION_CONFIRM && (run.mode === MODE_TITLE || run.mode === MODE_LOST)) {
      game.reset();
      run.mode = MODE_PLAY;
      input.takeClicks();
    } else if (actions & ACTION_CONFIRM && run.mode === MODE_WON) run.mode = MODE_PLAY;
    else if (actions & ACTION_PAUSE && run.mode === MODE_PLAY) run.mode = MODE_PAUSED;
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && run.mode === MODE_PAUSED) run.mode = MODE_PLAY;

    // Then play, in as many fixed steps as the frame is worth.
    while (accumulator >= STEP) {
      const clicks = input.takeClicks();
      game.step(STEP, {
        move: input.move(), jump: input.jump(), slot: input.takeSlot(),
        dig: clicks.dig, place: clicks.place, mouse: input.mouse,
      });
      accumulator -= STEP;
    }
    renderer.draw(game, input.mouse, clock);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.run.mode === MODE_PLAY) game.run.mode = MODE_PAUSED;
  });
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

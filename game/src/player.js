// The gardener is a single axis-aligned box worked through the block grid: it walks, jumps and falls, is
// stopped by solid cells one axis at a time, is thrown back up by a Cloudtuft it lands on, and offers
// the reach and overlap tests the pointer aims with.
import { CLOUDTUFT, PLAYER, WORLD } from './config.js';

export function createPlayer(world) {
  const body = { x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: 1, bounce: 0 };

  /** Put the gardener on top of column `x`, centred over it, at rest. */
  function spawn(x) {
    body.x = x + 0.5 - PLAYER.width / 2;
    body.y = world.topAt(x) - PLAYER.height - 0.01;
    body.vx = 0;
    body.vy = 0;
    body.facing = 1;
    body.bounce = 0;
  }

  /** Whether the box, with its top-left corner at (x, y), would sit over a solid cell. */
  function blocked(x, y) {
    const x0 = Math.floor(x);
    const x1 = Math.floor(x + PLAYER.width - 1e-4);
    const y0 = Math.floor(y);
    const y1 = Math.floor(y + PLAYER.height - 1e-4);
    for (let cy = y0; cy <= y1; cy += 1) for (let cx = x0; cx <= x1; cx += 1) if (world.solid(cx, cy)) return true;
    return false;
  }

  /** One step with `move` (-1, 0, 1) and `jump`; true once the box has dropped into the rift. */
  function update(dt, move, jump) {
    body.vx = move * PLAYER.speed;
    if (move !== 0) body.facing = move;
    if (jump && body.onGround) body.vy = -PLAYER.jump;
    body.vy = Math.min(body.vy + PLAYER.gravity * dt, 30);
    body.bounce = Math.max(0, body.bounce - dt);

    // Across first, then down: walking into a wall stops the walk without spoiling the fall.
    const nx = body.x + body.vx * dt;
    if (!blocked(nx, body.y)) body.x = nx;
    else body.vx = 0;

    const ny = body.y + body.vy * dt;
    body.onGround = false;
    if (!blocked(body.x, ny)) body.y = ny;
    else if (body.vy > 0) {
      // Land feet-first on the first solid row — unless that row is a Cloudtuft, which flings the body up.
      const feet = Math.floor(ny + PLAYER.height);
      body.y = feet - PLAYER.height - 0.001;
      if (world.get(Math.floor(body.x + PLAYER.width / 2), feet) === CLOUDTUFT) {
        body.vy = -PLAYER.bounce;
        body.bounce = 0.45;
      } else {
        body.vy = 0;
        body.onGround = true;
      }
    } else {
      body.y = Math.ceil(ny);
      body.vy = 0;
    }
    return body.y > WORLD.height + 2;
  }

  /** Whether a cell lies within reach of the middle of the body. */
  function reaches(cx, cy) {
    const mx = body.x + PLAYER.width / 2;
    const my = body.y + PLAYER.height / 2;
    return Math.hypot(cx + 0.5 - mx, cy + 0.5 - my) <= PLAYER.reach;
  }

  /** Whether a cell overlaps the body, so that nothing gets built or planted inside the gardener. */
  function overlaps(cx, cy) {
    return cx + 1 > body.x && cx < body.x + PLAYER.width && cy + 1 > body.y && cy < body.y + PLAYER.height;
  }

  return { body, spawn, update, reaches, overlaps };
}

// All of the drawing: the dusk sky and its drifting clouds, the island's blocks, planted seeds as they
// grow, the glowing grown blocks, the beacon with its six sockets, the gardener, the HUD, the aimed
// cell, and the title, paused, won and fallen screens.
import {
  AIR, BEACON, BLOCKS, CLOUDTUFT, CRYSTALBLOOM, GOAL_SHARDS, GRASS, HOTBAR, PLAYER, SAND, SEED_KINDS,
  SPROUT, STONE, TILE, VIEW, YOUNG,
} from './config.js';
import { MODE_LOST, MODE_PAUSED, MODE_PLAY, MODE_TITLE, MODE_WON } from './game.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** The run clock as mm:ss. */
export function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Trace a rounded rectangle, never rounding by more than the box can take. */
function roundRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

/** A block as a flat colour with a soft crown; grown blocks add a glow and a little flower. */
function drawBlock(g, id, sx, sy, size = TILE) {
  const block = BLOCKS[id];
  const k = size / TILE;
  if (id === CLOUDTUFT) {
    g.fillStyle = 'rgba(240,248,255,0.95)';
    for (const [dx, dy, r] of [[0.32, 0.45, 0.34], [0.6, 0.38, 0.4], [0.72, 0.62, 0.3], [0.3, 0.66, 0.26]]) {
      g.beginPath();
      g.ellipse(sx + dx * size, sy + dy * size, r * size, r * size * 0.86, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(180,205,235,0.55)';
    g.beginPath();
    g.ellipse(sx + size * 0.5, sy + size * 0.82, size * 0.36, size * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    return;
  }
  if (id === BEACON) {
    g.fillStyle = block.color;
    g.fillRect(sx, sy, size, size);
    roundRect(g, sx + 1, sy + 1, size - 2, size - 2, 5 * k);
    g.fill();
    g.strokeStyle = 'rgba(255,214,140,0.75)';
    g.lineWidth = Math.max(1, 2 * k);
    roundRect(g, sx + 6 * k, sy + 6 * k, size - 12 * k, size - 12 * k, 3 * k);
    g.stroke();
    return;
  }
  g.fillStyle = block.color;
  g.fillRect(sx, sy, size, size);
  roundRect(g, sx + 1, sy + 1, size - 2, size - 2, 6 * k);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(g, sx + 3 * k, sy + 2.5 * k, size - 6 * k, 5 * k, 2.5 * k);
  g.fill();
  if (id === GRASS) {
    g.fillStyle = '#8ee06e';
    roundRect(g, sx + 1, sy + 1, size - 2, 9 * k, 5 * k);
    g.fill();
  }
  if (id === SAND) {
    g.fillStyle = 'rgba(150,120,60,0.35)';
    for (const [dx, dy] of [[0.25, 0.4], [0.62, 0.58], [0.4, 0.78], [0.78, 0.3]]) {
      g.fillRect(sx + dx * size, sy + dy * size, 2.5 * k, 2.5 * k);
    }
  }
  if (id === STONE) {
    g.fillStyle = 'rgba(40,46,58,0.35)';
    for (const [dx, dy] of [[0.3, 0.34], [0.66, 0.55], [0.45, 0.76]]) {
      g.beginPath();
      g.arc(sx + dx * size, sy + dy * size, 3 * k, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (block.glow) {
    const glow = g.createRadialGradient(sx + size / 2, sy + size / 2, 1, sx + size / 2, sy + size / 2, size * 0.85);
    glow.addColorStop(0, 'rgba(255,255,255,0.5)');
    glow.addColorStop(0.45, block.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = glow;
    g.fillRect(sx - size * 0.4, sy - size * 0.4, size * 1.8, size * 1.8);
    g.restore();
    g.fillStyle = block.glow;
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI / 2) * i + Math.PI / 4;
      g.beginPath();
      g.ellipse(sx + size / 2 + Math.cos(a) * size * 0.19, sy + size / 2 + Math.sin(a) * size * 0.19, size * 0.18, size * 0.11, a, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#fff8e6';
    g.beginPath();
    g.arc(sx + size / 2, sy + size / 2, size * 0.09, 0, Math.PI * 2);
    g.fill();
  }
}

/** A planted seed: a shoot in its first stage; a taller stem with a bud in its second. */
function drawSeed(g, cell, sx, sy) {
  const kind = SEED_KINDS[cell.kind];
  g.fillStyle = 'rgba(40,26,52,0.3)';
  g.beginPath();
  g.ellipse(sx + 16, sy + 29, 11, 4, 0, 0, Math.PI * 2);
  g.fill();
  if (cell.stage === 0) {
    g.fillStyle = kind.grow;
    roundRect(g, sx + 14.5, sy + 16, 3.5, 13, 1.8);
    g.fill();
    g.beginPath();
    g.ellipse(sx + 11, sy + 16, 4.6, 2.8, -0.6, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(sx + 21, sy + 18, 3.8, 2.4, 0.6, 0, Math.PI * 2);
    g.fill();
    return;
  }
  g.strokeStyle = kind.grow;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(sx + 16, sy + 29);
  g.lineTo(sx + 16, sy + 11);
  g.stroke();
  g.fillStyle = kind.grow;
  g.beginPath();
  g.ellipse(sx + 10, sy + 18, 4.8, 2.6, -0.6, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(sx + 22, sy + 18, 4.8, 2.6, 0.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = kind.bud;
  g.beginPath();
  g.ellipse(sx + 16, sy + 10, 6, 5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.beginPath();
  g.ellipse(sx + 14, sy + 8, 2.2, 1.5, -0.4, 0, Math.PI * 2);
  g.fill();
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const g = canvas.getContext('2d');

  /** Dusk over the isles: one vertical gradient, with a scatter of faint stars in its upper half. */
  function drawSky() {
    const sky = g.createLinearGradient(0, 0, 0, VIEW.height);
    sky.addColorStop(0, '#150f33');
    sky.addColorStop(0.4, '#3b2a63');
    sky.addColorStop(0.66, '#8c4d84');
    sky.addColorStop(0.86, '#e58a6d');
    sky.addColorStop(1, '#f7c493');
    g.fillStyle = sky;
    g.fillRect(0, 0, VIEW.width, VIEW.height);
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 173 + 41) % VIEW.width;
      const y = (i * 97 + 23) % 250;
      g.globalAlpha = 0.2 + ((i * 29) % 7) / 14;
      g.fillStyle = '#ffffff';
      g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
  }

  /** Three layers of soft cloud, drifting faster the lower they hang, nudged only slightly by the camera. */
  function drawClouds(clock, camera) {
    const layers = [
      { speed: 5, y: 84, scale: 1.4, alpha: 0.18 },
      { speed: 11, y: 172, scale: 1, alpha: 0.26 },
      { speed: 20, y: 268, scale: 0.7, alpha: 0.34 },
    ];
    const span = VIEW.width + 640;
    for (const layer of layers) {
      for (let i = 0; i < 5; i += 1) {
        const drift = clock * layer.speed + camera.x * layer.speed * 0.02;
        const x = ((((i * 397 - drift) % span) + span) % span) - 320;
        const y = layer.y + ((i * 53) % 26);
        g.save();
        g.globalAlpha = layer.alpha;
        g.fillStyle = '#ffe6f0';
        for (const [dx, dy, r] of [[0, 0, 30], [34, -12, 38], [72, 2, 28], [40, 14, 26]]) {
          g.beginPath();
          g.ellipse(x + dx * layer.scale, y + dy * layer.scale, r * layer.scale, r * layer.scale * 0.62, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
    }
  }

  /** The rift: the dark swallowing the bottom of the frame beneath the isle. */
  function drawVoid(game) {
    const horizon = (game.world.height - 4) * TILE - game.camera.y;
    const rift = g.createLinearGradient(0, horizon - 80, 0, VIEW.height);
    rift.addColorStop(0, 'rgba(20,12,38,0)');
    rift.addColorStop(0.5, 'rgba(18,10,34,0.72)');
    rift.addColorStop(1, 'rgba(9,5,20,0.95)');
    g.fillStyle = rift;
    g.fillRect(0, Math.max(0, horizon - 80), VIEW.width, VIEW.height);
  }

  /** The grid's visible cells, then any shoots growing inside them. */
  function drawWorld(game) {
    const { world, camera } = game;
    const x0 = Math.floor(camera.x / TILE) - 1;
    const y0 = Math.floor(camera.y / TILE) - 1;
    const x1 = x0 + VIEW.width / TILE + 2;
    const y1 = y0 + VIEW.height / TILE + 2;
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const id = world.get(x, y);
        if (id === AIR || id === SPROUT || id === YOUNG) continue;
        drawBlock(g, id, Math.round(x * TILE - camera.x), Math.round(y * TILE - camera.y));
      }
    }
    for (const [key, cell] of world.growth) {
      const sx = Math.round((key % world.width) * TILE - camera.x);
      const sy = Math.round(Math.floor(key / world.width) * TILE - camera.y);
      if (sx < -TILE || sy < -TILE || sx > VIEW.width || sy > VIEW.height) continue;
      drawSeed(g, cell, sx, sy);
    }
  }

  /** The arch's beam when the beacon burns, and its six sockets, filled one per shard. */
  function drawBeacon(game) {
    const b = game.world.state.beacon;
    const sx = (b.x + 0.5) * TILE - game.camera.x;
    const sy = (b.y + 1) * TILE - game.camera.y;
    if (b.lit) {
      const beam = g.createLinearGradient(sx, sy, sx, sy - 640);
      beam.addColorStop(0, 'rgba(255,228,150,0.85)');
      beam.addColorStop(1, 'rgba(255,228,150,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(sx - 24, sy);
      g.lineTo(sx + 24, sy);
      g.lineTo(sx + 66, sy - 640);
      g.lineTo(sx - 66, sy - 640);
      g.closePath();
      g.fill();
      const halo = g.createRadialGradient(sx, sy, 6, sx, sy, 140);
      halo.addColorStop(0, 'rgba(255,244,200,0.85)');
      halo.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = halo;
      g.fillRect(sx - 140, sy - 140, 280, 280);
    }
    const rowY = sy - 2.5 * TILE;
    for (let i = 0; i < GOAL_SHARDS; i += 1) {
      const px = sx + (i - 2.5) * 17;
      const filled = i < game.run.shards;
      g.fillStyle = filled ? '#ffe6a1' : 'rgba(22,16,38,0.8)';
      g.strokeStyle = filled ? '#fff7d8' : 'rgba(255,214,140,0.5)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(px, rowY - 8);
      g.lineTo(px + 6.5, rowY);
      g.lineTo(px, rowY + 8);
      g.lineTo(px - 6.5, rowY);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }

  /** The gardener: a small hooded figure carrying a lantern, turned the way it last walked. */
  function drawPlayer(game) {
    const b = game.player.body;
    const px = b.x * TILE - game.camera.x;
    const py = b.y * TILE - game.camera.y;
    const w = PLAYER.width * TILE;
    const h = PLAYER.height * TILE;
    g.fillStyle = 'rgba(10,6,20,0.25)';
    g.beginPath();
    g.ellipse(px + w / 2, py + h - 1, w * 0.62, 5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2b9a86';
    roundRect(g, px + 1, py + 9, w - 2, h - 12, 9);
    g.fill();
    g.fillStyle = '#1d6f61';
    roundRect(g, px + 1, py + h - 20, w - 2, 12, 6);
    g.fill();
    g.fillStyle = '#7fe3cf';
    roundRect(g, px + 3, py + 1, w - 6, 21, 10);
    g.fill();
    g.fillStyle = '#152a30';
    g.fillRect(px + (b.facing > 0 ? w - 11 : 6), py + 12, 5, 5);
    g.fillStyle = '#f0c65a';
    g.beginPath();
    g.arc(px + (b.facing > 0 ? w - 4 : 4), py + 36, 4.6, 0, Math.PI * 2);
    g.fill();
    if (b.bounce > 0) {
      g.strokeStyle = 'rgba(230,245,255,0.8)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(px + w / 2, py + h + 3, w * (2.4 - b.bounce * 3), 6, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  /** Outline the cell under the pointer, only while it is within reach. */
  function drawAim(game, mouse) {
    const cell = game.cellAt(mouse.x, mouse.y);
    if (!game.player.reaches(cell.x, cell.y)) return;
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 2;
    g.strokeRect(cell.x * TILE - game.camera.x + 1, cell.y * TILE - game.camera.y + 1, TILE - 2, TILE - 2);
  }

  /** Shard count, clock, the six hotbar slots and their counts, the hint line, and the latest message. */
  function drawHud(game) {
    const { run } = game;
    g.textAlign = 'left';
    g.font = `bold 20px ${FONT}`;
    g.fillStyle = '#fff6dc';
    g.fillText('Sky Shards', 24, 40);
    for (let i = 0; i < GOAL_SHARDS; i += 1) {
      const x = 32 + i * 24;
      const y = 62;
      g.fillStyle = i < run.shards ? '#ffe6a1' : 'rgba(255,255,255,0.22)';
      g.beginPath();
      g.moveTo(x, y - 9);
      g.lineTo(x + 8, y);
      g.lineTo(x, y + 9);
      g.lineTo(x - 8, y);
      g.closePath();
      g.fill();
    }
    g.textAlign = 'right';
    g.font = `bold 20px ${FONT}`;
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillText(formatTime(run.time), VIEW.width - 24, 40);

    const slotW = 62;
    const startX = VIEW.width / 2 - (HOTBAR.length * slotW) / 2;
    const y = VIEW.height - 78;
    HOTBAR.forEach((slot, i) => {
      const x = startX + i * slotW;
      const active = i === run.slot;
      g.fillStyle = active ? 'rgba(22,16,38,0.85)' : 'rgba(22,16,38,0.55)';
      roundRect(g, x + 3, y, slotW - 6, slotW - 6, 9);
      g.fill();
      g.strokeStyle = active ? '#ffe9a8' : 'rgba(255,255,255,0.18)';
      g.lineWidth = active ? 2.5 : 1.5;
      roundRect(g, x + 3, y, slotW - 6, slotW - 6, 9);
      g.stroke();
      if (slot.type === 'block') drawBlock(g, slot.id, x + 17, y + 9, 24);
      else {
        const kind = SEED_KINDS[slot.kind];
        g.fillStyle = kind.grow;
        g.beginPath();
        g.ellipse(x + slotW / 2, y + 22, 8, 11, 0.4, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = kind.bud;
        g.beginPath();
        g.ellipse(x + slotW / 2 + 2, y + 24, 3.4, 4.4, 0.4, 0, Math.PI * 2);
        g.fill();
      }
      const count = slot.type === 'block' ? run.carried[slot.id] : run.seeds[slot.kind];
      g.textAlign = 'right';
      g.font = `bold 13px ${FONT}`;
      g.fillStyle = count > 0 ? '#ffffff' : 'rgba(255,255,255,0.45)';
      g.fillText(String(count), x + slotW - 8, y + slotW - 11);
      g.textAlign = 'center';
      g.font = `11px ${FONT}`;
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillText(String(i + 1), x + 12, y + 13);
    });

    g.textAlign = 'center';
    g.font = `14px ${FONT}`;
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.fillText('1-6 pick · left click mine · right click build or plant · E light the beacon', VIEW.width / 2, VIEW.height - 20);
    if (run.message) {
      g.font = `bold 20px ${FONT}`;
      g.fillStyle = '#fff3c4';
      g.fillText(run.message, VIEW.width / 2, VIEW.height - 104);
    }
  }

  /** Darken the world behind a full-screen screen. */
  function veil() {
    g.fillStyle = 'rgba(12,7,26,0.62)';
    g.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  /** The title: the name, how the twist works, the controls, and the invitation to begin. */
  function drawTitle() {
    veil();
    g.textAlign = 'center';
    g.fillStyle = '#ffe9b0';
    g.font = `bold 74px ${FONT}`;
    g.fillText('BLOOMFALL ISLES', VIEW.width / 2, 232);
    g.fillStyle = '#bfe9d6';
    g.font = `22px ${FONT}`;
    g.fillText('Mine the isle. Plant its seeds. Grow the blocks you climb.', VIEW.width / 2, 282);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.font = `18px ${FONT}`;
    const lines = [
      'Mined grass, stone and sand can leave a seed of their kind.',
      'Plant a seed on dirt or grass: it sprouts, then young, then blooms into Bloomwood,',
      'Crystalbloom (a Sky Shard when mined) or Cloudtuft, which bounces you high.',
      'Carry 6 Sky Shards to the beacon arch at the island centre and press E to light it.',
    ];
    lines.forEach((line, i) => g.fillText(line, VIEW.width / 2, 344 + i * 27));
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.font = `17px ${FONT}`;
    g.fillText('A / D walk · W or Space jump · left click mine · right click place or plant · 1-6 pick · E beacon', VIEW.width / 2, 486);
    g.fillStyle = '#ffe9b0';
    g.font = `bold 26px ${FONT}`;
    g.fillText('Click to play', VIEW.width / 2, 552);
  }

  /** Paint one whole frame: the world, then the HUD or whichever screen the run is on. */
  function draw(game, mouse, clock) {
    drawSky();
    drawClouds(clock, game.camera);
    drawVoid(game);
    drawWorld(game);
    drawBeacon(game);
    drawPlayer(game);
    const { run } = game;
    if (run.mode === MODE_PLAY) {
      drawAim(game, mouse);
      drawHud(game);
    } else if (run.mode === MODE_PAUSED) {
      drawHud(game);
      veil();
      g.textAlign = 'center';
      g.fillStyle = '#ffffff';
      g.font = `bold 46px ${FONT}`;
      g.fillText('Paused', VIEW.width / 2, 330);
      g.font = `20px ${FONT}`;
      g.fillText('Press P or Space to go on', VIEW.width / 2, 378);
    } else if (run.mode === MODE_WON) {
      drawHud(game);
      veil();
      g.textAlign = 'center';
      g.fillStyle = '#ffe9b0';
      g.font = `bold 50px ${FONT}`;
      g.fillText('The beacon blazes', VIEW.width / 2, 286);
      g.fillStyle = '#ffffff';
      g.font = `26px ${FONT}`;
      g.fillText(`Six shards gathered in ${formatTime(run.time)}`, VIEW.width / 2, 340);
      g.font = `20px ${FONT}`;
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.fillText(`${run.dug} blocks mined · ${run.planted} seeds planted`, VIEW.width / 2, 382);
      g.fillStyle = '#ffe9b0';
      g.font = `bold 22px ${FONT}`;
      g.fillText('Space to keep exploring the isles', VIEW.width / 2, 446);
    } else if (run.mode === MODE_LOST) {
      veil();
      g.textAlign = 'center';
      g.fillStyle = '#ffb4a2';
      g.font = `bold 50px ${FONT}`;
      g.fillText('You fell into the rift', VIEW.width / 2, 300);
      g.fillStyle = '#ffffff';
      g.font = `24px ${FONT}`;
      g.fillText(`${run.shards} of ${GOAL_SHARDS} shards in ${formatTime(run.time)}`, VIEW.width / 2, 356);
      g.fillStyle = '#ffe9b0';
      g.font = `bold 22px ${FONT}`;
      g.fillText('Space to start again', VIEW.width / 2, 420);
    } else {
      drawTitle();
    }
  }

  return { draw };
}

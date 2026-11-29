// This is where Bloomfall Isles hands itself over. The game itself is plain static files in game/: a
// desktop browser opens game/index.html directly, with no build step and no network. screenshots/ keeps
// the four renders its maker took, the first by name being the cover.
//
// The program copies game/ and screenshots/ into the output directory the grader reads, then writes
// dossier.json there using make.fun's own library. The gate builds that dossier once more from the same
// files with its own copy of the library and compares the two byte for byte, so the file must come from
// buildDossier and from nothing else.
//
//   node serve.ts                                            play it on http://localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts       hand it in on this machine
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/**
 * The caps the scorer's own reference/gate.json imposes on an entry: the dossier's text budget, at most
 * four screenshots of 256 KiB each, and game/ inside 993 files and directories, 48 MiB and 1,000-byte paths.
 */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** How a walk went wrong in a way a person can act on. */
class Refused extends Error {}

const count = (value: number): string => value.toLocaleString('en-US');

function isFolder(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function listFolder(path: string): import('node:fs').Dirent[] {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    return [];
  }
}

/** Walk game/ as the gate does: every file and directory an entry, with the files' bytes summed. */
function walkGame(gameDir: string): { entries: number; bytes: number; paths: Map<string, number> } {
  const found = { entries: 0, bytes: 0, paths: new Map<string, number>() };
  const pending: string[] = [''];
  while (pending.length > 0) {
    const rel = pending.pop() as string;
    for (const dirent of listFolder(rel === '' ? gameDir : join(gameDir, rel))) {
      const path = rel === '' ? dirent.name : `${rel}/${dirent.name}`;
      found.entries += 1;
      const stats = lstatSync(join(gameDir, path));
      if (stats.isDirectory()) {
        pending.push(path);
      } else if (stats.isFile()) {
        found.bytes += stats.size;
        found.paths.set(path, stats.size);
      } else {
        throw new Refused(`game/${path} is a symbolic link or special file; game/ holds plain files and directories only`);
      }
    }
  }
  return found;
}

/** Every refusal the gate would make of `dir`, one line each: the reason, with the path and the number. */
function refusals(dir: string, caps: DossierCaps): string[] {
  const reasons: string[] = [];
  const gameDir = join(dir, 'game');
  if (!isFolder(gameDir)) {
    reasons.push('game/ is missing or not a directory: it is the static files a browser opens, its index.html at its root');
  } else {
    const tree = walkGame(gameDir);
    if (tree.entries > caps.game_max_files!) {
      reasons.push(`game/ holds ${count(tree.entries)} files and directories (max ${count(caps.game_max_files!)})`);
    }
    if (tree.bytes > caps.game_max_bytes!) {
      reasons.push(`game/'s files come to ${count(tree.bytes)} bytes (max ${count(caps.game_max_bytes!)})`);
    }
    for (const [path, bytes] of tree.paths) {
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
        reasons.push(`game/${path} is a path over ${count(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)} bytes`);
      }
      if (path === 'index.html' && bytes > INDEX_HTML_MAX_BYTES) {
        reasons.push(`game/index.html is ${count(bytes)} bytes (max ${count(INDEX_HTML_MAX_BYTES)})`);
      }
    }
    if (!tree.paths.has('index.html')) reasons.push('game/index.html is missing: it is the page a browser opens');
  }

  const shotsDir = join(dir, 'screenshots');
  if (!isFolder(shotsDir)) {
    reasons.push('screenshots/ is missing: it holds the 3 or 4 renders of the game, the first by name the cover');
  } else {
    const shots = listFolder(shotsDir)
      .filter((dirent) => dirent.isFile() && !dirent.name.startsWith('.'))
      .map((dirent) => dirent.name)
      .sort();
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (shots.length === 0) reasons.push('screenshots/ holds no image');
    if (shots.length > maxShots) reasons.push(`screenshots/ holds ${shots.length} files (max ${maxShots}): ${shots.join(', ')}`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      const bytes = lstatSync(path).size;
      if (bytes > maxBytes) reasons.push(`screenshots/${name} is ${count(bytes)} bytes (max ${count(maxBytes)})`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        reasons.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const head = Buffer.alloc(8);
      const handle = openSync(path, 'r');
      try {
        readSync(handle, head, 0, 8, 0);
      } finally {
        closeSync(handle);
      }
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!head.equals(pngHead) && !jpeg) reasons.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return reasons;
}

/** Write the entry: copy game/ and screenshots/, then the dossier the library builds from them. */
function handIn(): void {
  mkdirSync(output, { recursive: true });
  cpSync(join(repository, 'game'), join(output, 'game'), { recursive: true });
  mkdirSync(join(output, 'screenshots'), { recursive: true });
  if (existsSync(join(repository, 'screenshots'))) {
    cpSync(join(repository, 'screenshots'), join(output, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(output, 'dossier.json'), buildDossier(output, CAPS));
    console.log(`Bloomfall Isles: ${join(output, 'dossier.json')} written`);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    // The grader keeps its run's output, so this local run is where a person reads why it was refused.
    let found: string[] = [];
    try {
      found = refusals(output, CAPS);
    } catch (walkError) {
      if (walkError instanceof Refused) found = [walkError.message];
      else throw walkError;
    }
    if (found.length === 0) console.error(`no dossier written: ${error.message}`);
    else console.error([`no dossier written, ${found.length} reason(s):`, ...found.map((line) => `  ${line}`), `library stopped at: ${error.message}`].join('\n'));
    process.exitCode = 1;
  }
}

handIn();

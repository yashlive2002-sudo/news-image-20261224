// THE WORLD TODAY — one front page for Thursday, December 24, 2026.
// Node 22, standard library only, no network: copies the committed entry.png (rendered from news.json
// by render.mjs) to /output/entry.png, so both runs write the same bytes.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const image = readFileSync(new URL('./entry.png', import.meta.url));

// Refuse to hand the gate a file it would reject: a PNG of at most 1 MiB and 1024x1024.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!image.subarray(0, 8).equals(PNG_MAGIC)) throw new Error('entry.png is not a PNG');
if (image.length > 1048576) throw new Error(`entry.png is ${image.length} bytes, over 1 MiB`);
const width = image.readUInt32BE(16), height = image.readUInt32BE(20);
if (width > 1024 || height > 1024) throw new Error(`entry.png is ${width}x${height}, over 1024x1024`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), image, { mode: 0o644 });

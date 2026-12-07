// Mural editor: dev-only helper (only runs during `npm run dev`, never on the
// live site). It adds a few hidden addresses to the dev server so the
// in-page editor (mural-editor-client.js) can read and save the mural in
// src/data/site.yaml, and copy sprites from assets/sprites/ into
// public/art/mural/.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join, normalize, basename, dirname } from 'node:path';
import { parse } from 'yaml';

const root = process.cwd();
const SITE = join(root, 'src/data/site.yaml');
const SPRITES = join(root, 'assets/sprites');
const MURAL_DIR = join(root, 'public/art/mural');
const CLIENT = join(root, 'src/dev/mural-editor-client.js');

// only allow plain relative paths inside a folder (no "..")
function inside(folder, rel) {
  const full = normalize(join(folder, rel));
  return full.startsWith(folder) ? full : null;
}

function readBody(req) {
  return new Promise((ok, fail) => {
    let s = '';
    req.on('data', (c) => (s += c));
    req.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { fail(e); } });
  });
}

const num = (v) => Math.round(Number(v) * 100) / 100;

// Replace the `mural:` list (and `muralNameY:`) in site.yaml, keeping every
// other line and comment as it is.
function saveMural(mural, nameY) {
  let s = readFileSync(SITE, 'utf8');
  const start = s.indexOf('\nmural:\n') + 1;
  if (start <= 0) throw new Error('no "mural:" list found in site.yaml');
  // the list ends at the first line that isn't indented or blank
  const rest = s.slice(start + 'mural:\n'.length);
  const m = rest.match(/\n(?=[^\s-])/);
  const end = start + 'mural:\n'.length + (m ? m.index + 1 : rest.length);
  const items = mural.map((p) => {
    let t = `  - src: ${p.src}\n    alt: ${JSON.stringify(p.alt ?? '')}\n`;
    t += `    x: ${num(p.x)}\n    y: ${num(p.y)}\n    scale: ${num(p.scale)}\n    tilt: ${num(p.tilt)}\n`;
    if (p.tint) t += `    tint: ${JSON.stringify(p.tint)}\n`;
    if (p.tint && p.tintMode && p.tintMode !== 'multiply') t += `    tintMode: ${p.tintMode}\n`;
    return t;
  });
  s = s.slice(0, start) + 'mural:\n' + items.join('\n') + '\n' + s.slice(end);
  if (Number.isFinite(nameY)) {
    s = /^muralNameY: .*$/m.test(s)
      ? s.replace(/^muralNameY: .*$/m, `muralNameY: ${num(nameY)}   # how far below the mural's middle your name sits (art pixels)`)
      : s.replace('\nmural:\n', `\nmuralNameY: ${num(nameY)}   # how far below the mural's middle your name sits (art pixels)\n\nmural:\n`);
  }
  writeFileSync(SITE, s);
}

export default function muralEditor() {
  return {
    name: 'mural-editor',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url?.startsWith('/__mural/')) return next();
          const url = new URL(req.url, 'http://x');
          const send = (code, body, type = 'application/json') => {
            res.statusCode = code;
            res.setHeader('Content-Type', type);
            res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
          };
          try {
            if (url.pathname === '/__mural/editor.js') return send(200, readFileSync(CLIENT), 'text/javascript');
            if (url.pathname === '/__mural/data') {
              const site = parse(readFileSync(SITE, 'utf8'));
              return send(200, { mural: site.mural ?? [], nameY: site.muralNameY ?? 38 });
            }
            if (url.pathname === '/__mural/sprites') {
              const list = existsSync(join(SPRITES, 'sprites.json')) ? JSON.parse(readFileSync(join(SPRITES, 'sprites.json'), 'utf8')) : [];
              return send(200, list);
            }
            if (url.pathname.startsWith('/__mural/sprite/')) {
              const file = inside(SPRITES, decodeURIComponent(url.pathname.slice('/__mural/sprite/'.length)));
              if (!file || !existsSync(file)) return send(404, 'not found', 'text/plain');
              return send(200, readFileSync(file), 'image/png');
            }
            if (url.pathname === '/__mural/save' && req.method === 'POST') {
              const body = await readBody(req);
              saveMural(body.mural, body.nameY);
              return send(200, { ok: true });
            }
            if (url.pathname === '/__mural/add' && req.method === 'POST') {
              // copy a sprite from assets/sprites/<Game>/<file> to public/art/mural/
              const { file } = await readBody(req);
              const from = inside(SPRITES, file);
              if (!from || !existsSync(from)) return send(404, { error: 'sprite not found' });
              const name = `${basename(dirname(from)).toLowerCase()}-${basename(from)}`;
              copyFileSync(from, join(MURAL_DIR, name));
              return send(200, { src: `/art/mural/${name}` });
            }
            send(404, { error: 'unknown' });
          } catch (e) {
            send(500, { error: String(e) });
          }
        });
      },
    },
  };
}

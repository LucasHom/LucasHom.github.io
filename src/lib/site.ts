// Small helpers shared by pages. You shouldn't need to edit this.
import { getEntry } from 'astro:content';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Everything in src/data/site.yaml */
export async function getSite() {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('src/data/site.yaml is missing');
  return entry.data;
}

/** The icon list from src/data/home-grid.yaml */
export async function getHomeIcons() {
  const entry = await getEntry('homeGrid', 'home-grid');
  return entry?.data.icons ?? [];
}

/**
 * True if an image path like "/art/thing.png" really exists in public/.
 * Runs at build time, so templates can show a placeholder slot instead of
 * a broken image while your art isn't in yet.
 */
export function assetExists(src?: string | null): src is string {
  if (!src) return false;
  if (/^https?:\/\//.test(src)) return true;
  return existsSync(join(process.cwd(), 'public', src));
}

/** Small deterministic random generator so "messy" layouts look the same on every build. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Width and height of a PNG in public/ (read from the file header at build
 * time), or null if it isn't a PNG. Used to scale pixel art by whole numbers.
 */
export function pngSize(src?: string | null): { w: number; h: number } | null {
  if (!assetExists(src) || /^https?:\/\//.test(src) || !src.toLowerCase().endsWith('.png')) return null;
  const head = readFileSync(join(process.cwd(), 'public', src)).subarray(16, 24);
  return { w: head.readUInt32BE(0), h: head.readUInt32BE(4) };
}

/**
 * Length of an MP3 in public/, in seconds (read from the file at build time),
 * or null if it can't be read. Uses the frame count from the file's "Xing" /
 * "Info" header when there is one (exact), otherwise estimates from the
 * bitrate. Used for the song lengths in the music track list.
 */
export function mp3Duration(src?: string | null): number | null {
  if (!assetExists(src) || /^https?:\/\//.test(src) || !src.toLowerCase().endsWith('.mp3')) return null;
  const buf = readFileSync(join(process.cwd(), 'public', src));
  let i = 0;
  // skip an ID3v2 tag at the start
  if (buf.toString('latin1', 0, 3) === 'ID3') {
    i = 10 + ((buf[6] & 0x7f) << 21 | (buf[7] & 0x7f) << 14 | (buf[8] & 0x7f) << 7 | (buf[9] & 0x7f));
  }
  // find the first frame header (11 sync bits)
  while (i < buf.length - 4 && !(buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0)) i++;
  if (i >= buf.length - 4) return null;
  const h = buf.readUInt32BE(i);
  const ver = (h >> 19) & 3;          // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
  const layer = (h >> 17) & 3;        // 1 = Layer III
  const brIdx = (h >> 12) & 15;
  const srIdx = (h >> 10) & 3;
  const mono = ((h >> 6) & 3) === 3;
  if (layer !== 1 || brIdx === 0 || brIdx === 15 || srIdx === 3) return null;
  const mpeg1 = ver === 3;
  const rates = mpeg1
    ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
    : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  const sampleRate = [44100, 48000, 32000][srIdx] / (mpeg1 ? 1 : ver === 2 ? 2 : 4);
  const samplesPerFrame = mpeg1 ? 1152 : 576;
  // Xing/Info header sits right after the side info of the first frame
  const xing = i + 4 + (mpeg1 ? (mono ? 17 : 32) : (mono ? 9 : 17));
  const tag = buf.toString('latin1', xing, xing + 4);
  if ((tag === 'Xing' || tag === 'Info') && buf.readUInt32BE(xing + 4) & 1) {
    return (buf.readUInt32BE(xing + 8) * samplesPerFrame) / sampleRate;
  }
  return ((buf.length - i) * 8) / (rates[brIdx] * 1000);
}

/** Links to other sites and to full-size pictures open in a new tab; my own pages don't. Use: <a href={url} {...newTab(url)}> */
export const newTab = (url?: string | null) =>
  /^https?:|\.(webp|png|jpe?g)$/.test(url ?? '') ? { target: '_blank', rel: 'noopener' } : {};

// Image URLs for the store's WordPress images.
// 1) Pre-compressed WebP files in /img (npm run images): served straight from the CDN.
// 2) Otherwise Vercel Image Optimization (widths must match "images.sizes" in vercel.json).
// In dev the original URL is used.
import MAP from '../data/imgmap.json';

export const WIDTHS = [96, 256, 480, 750, 1080, 1600, 2048];
const ON = import.meta.env.PROD && import.meta.env.VITE_IMG_OPTIMIZE !== 'off';
const WP = /^https:\/\/artxplanet\.com\/wp-content\/uploads\//;

const fit = (w, list = WIDTHS) => list.find((x) => x >= w) || list[list.length - 1];

export function img(url, w = 750, q = 72) {
  if (!url || !ON || !WP.test(url)) return url;
  const pre = MAP[url];
  if (pre) return `/img/${pre.h}-${fit(w, pre.w)}.webp`;
  return `/_vercel/image?url=${encodeURIComponent(encodeURI(decodeURI(url)))}&w=${fit(w)}&q=${q}`;
}

export function srcSet(url, widths, q) {
  if (!url || !ON || !WP.test(url)) return undefined;
  const pre = MAP[url];
  if (pre) {
    const ws = [...new Set(widths.map((w) => fit(w, pre.w)))];
    return ws.length > 1 ? ws.map((w) => `/img/${pre.h}-${w}.webp ${w}w`).join(', ') : undefined;
  }
  return widths.map((w) => `${img(url, w, q)} ${fit(w)}w`).join(', ');
}

// Serves WordPress images through Vercel Image Optimization (resized WebP/AVIF).
// The widths must match "images.sizes" in vercel.json. In dev the original URL is used.
export const WIDTHS = [96, 256, 480, 750, 1080, 1600, 2048];
const ON = import.meta.env.PROD && import.meta.env.VITE_IMG_OPTIMIZE !== 'off';

const fit = (w) => WIDTHS.find((x) => x >= w) || WIDTHS[WIDTHS.length - 1];

export function img(url, w = 750, q = 72) {
  if (!url || !ON || !/^https:\/\/artxplanet\.com\/wp-content\/uploads\//.test(url)) return url;
  return `/_vercel/image?url=${encodeURIComponent(encodeURI(decodeURI(url)))}&w=${fit(w)}&q=${q}`;
}

export function srcSet(url, widths, q) {
  if (!url || !ON) return undefined;
  return widths.map((w) => `${img(url, w, q)} ${fit(w)}w`).join(', ');
}

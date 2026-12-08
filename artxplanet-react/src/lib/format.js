export function decode(html = '') {
  const el = document.createElement('textarea');
  el.innerHTML = html;
  return el.value;
}

export function money(minor, unit = 2) {
  const n = Number(minor) / 10 ** unit;
  return `EGP ${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
export function sortTerms(attrName, terms) {
  if (/size/i.test(attrName)) {
    return [...terms].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a.name.toUpperCase());
      const ib = SIZE_ORDER.indexOf(b.name.toUpperCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      return parseInt(a.name, 10) - parseInt(b.name, 10) || a.name.localeCompare(b.name);
    });
  }
  return terms;
}

const SWATCHES = [
  [/petroleum/i, '#1f4f5c'], [/light gray|light grey/i, '#c9c9c4'], [/gray|grey/i, '#8d8d8d'],
  [/brown/i, '#4a2e1f'], [/beige/i, '#d6c3a3'], [/black/i, '#141210'], [/blue/i, '#1c2a44'], [/white/i, '#fbf8f2'],
];
export function swatchColor(name) {
  const hit = SWATCHES.find(([re]) => re.test(name));
  return hit ? hit[1] : '#b9ab92';
}
export function hasGoldPrint(name) { return /gold/i.test(name); }

export function shortColour(name) {
  return name.replace(/\s*(hoodie|t-shirt|polo)\b/gi, '').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
}

export const isColour = (a) => /colou?r/i.test(a.name);
export const isSize = (a) => /size/i.test(a.name);

// Groups colour names like "Black Hoodie" or "Black polo - gold print" into one family.
const FAMILIES = ['Black', 'White', 'Beige', 'Brown', 'Blue', 'Petroleum', 'Light Gray', 'Gray'];
export function colourFamily(name = '') {
  return FAMILIES.find((f) => new RegExp(`\\b${f}\\b`, 'i').test(name)) || shortColour(name);
}

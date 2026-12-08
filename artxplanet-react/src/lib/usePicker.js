import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchVariation } from './wc.js';
import { isColour, isSize, sortTerms } from './format.js';

// Colour + size selection for a WooCommerce product, resolving the variation id,
// its image and its stock lazily from the Store API.
export function usePicker(product) {
  const attrs = useMemo(
    () => (product.attributes || [])
      .filter((a) => a.has_variations)
      .map((a) => ({ ...a, terms: sortTerms(a.name, a.terms) })),
    [product],
  );
  const colourAttr = attrs.find(isColour);
  const sizeAttr = attrs.find(isSize);

  const [sel, setSel] = useState(() => {
    const s = {};
    for (const a of attrs) if (a.terms.length === 1) s[a.name] = a.terms[0].slug;
    if (colourAttr && !s[colourAttr.name]) s[colourAttr.name] = firstWith(product, colourAttr) || colourAttr.terms[0]?.slug;
    return s;
  });
  const [image, setImage] = useState(product.images?.[0]?.src);
  const [stock, setStock] = useState(null); // null = unknown, true/false after fetch

  const matches = (v, s) => attrs.every((a) => !s[a.name] || v.attributes.some((x) => x.name === a.name && (x.value === s[a.name] || x.value === '')));
  const variation = attrs.length && attrs.every((a) => sel[a.name])
    ? product.variations.find((v) => matches(v, sel))
    : null;

  // Image follows the chosen colour.
  // The product's own first image already shows the default colour, so a colour's
  // image is only fetched once the shopper picks a colour.
  const firstColour = useRef(colourAttr ? sel[colourAttr.name] : undefined);
  useEffect(() => {
    if (!colourAttr) return;
    if (sel[colourAttr.name] === firstColour.current) { setImage(product.images?.[0]?.src); return; }
    const anyOfColour = product.variations.find((v) => matches(v, { [colourAttr.name]: sel[colourAttr.name], ...(sizeAttr && sel[sizeAttr.name] ? { [sizeAttr.name]: sel[sizeAttr.name] } : {}) }));
    if (!anyOfColour) return;
    let alive = true;
    fetchVariation(anyOfColour.id).then((v) => { if (alive && v.images?.[0]?.src) setImage(v.images[0].src); }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colourAttr && sel[colourAttr.name]]);

  useEffect(() => {
    setStock(null);
    if (!variation) return;
    let alive = true;
    fetchVariation(variation.id).then((v) => { if (alive) setStock(v.is_in_stock && v.is_purchasable !== false); }).catch(() => {});
    return () => { alive = false; };
  }, [variation?.id]);

  const pick = (attrName, slug) => setSel((s) => ({ ...s, [attrName]: slug }));
  const missing = attrs.filter((a) => !sel[a.name]).map((a) => a.name);
  const isVariable = product.type === 'variable' && attrs.length > 0;
  const wcId = isVariable ? variation?.id : product.id;
  const termName = (a) => a?.terms.find((t) => t.slug === sel[a.name])?.name;

  return {
    attrs, colourAttr, sizeAttr, sel, pick, image, missing, isVariable, wcId, stock,
    colourName: termName(colourAttr), sizeName: termName(sizeAttr),
    unavailable: isVariable && attrs.every((a) => sel[a.name]) && !variation,
  };
}

function firstWith(product, colourAttr) {
  const v = product.variations?.[0];
  return v?.attributes.find((x) => x.name === colourAttr.name)?.value;
}

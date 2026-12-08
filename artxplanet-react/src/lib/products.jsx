import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import snapshot from '../data/products.snapshot.json';
import { fetchAllProducts } from './wc.js';
import { decode } from './format.js';

const Ctx = createContext(null);

// Make every product safe to render, whatever WooCommerce sends back.
function normalise(p) {
  const prices = p.prices || {};
  return {
    ...p,
    name: decode(p.name || ''),
    slug: p.slug || String(p.id),
    images: Array.isArray(p.images) ? p.images.filter((i) => i && i.src) : [],
    attributes: Array.isArray(p.attributes) ? p.attributes.map((a) => ({ ...a, terms: Array.isArray(a.terms) ? a.terms : [] })) : [],
    variations: Array.isArray(p.variations) ? p.variations.map((v) => ({ ...v, attributes: Array.isArray(v.attributes) ? v.attributes : [] })) : [],
    categories: (p.categories || []).map((c) => ({ ...c, name: decode(c.name || '') })),
    prices: { ...prices, price: prices.price ?? '0', regular_price: prices.regular_price ?? prices.price ?? '0', currency_minor_unit: prices.currency_minor_unit ?? 2 },
  };
}
const usable = (p) => p && p.id && p.name && p.prices && p.prices.price != null;

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => snapshot.map(normalise).filter(usable));
  const [live, setLive] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchAllProducts()
      .then((list) => { const next = Array.isArray(list) ? list.map(normalise).filter(usable) : [];
        if (alive && next.length) { setProducts(next); setLive(true); } })
      .catch(() => { /* keep the bundled snapshot */ });
    return () => { alive = false; };
  }, []);

  const value = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const inCategory = (slug) => products.filter((p) => p.categories.some((c) => c.slug === slug));
    return { products, byId, bySlug, inCategory, live };
  }, [products, live]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useProducts = () => useContext(Ctx);

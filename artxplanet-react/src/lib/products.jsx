import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import snapshot from '../data/products.snapshot.json';
import { fetchAllProducts } from './wc.js';
import { decode } from './format.js';

const Ctx = createContext(null);

function normalise(p) {
  return {
    ...p,
    name: decode(p.name),
    categories: (p.categories || []).map((c) => ({ ...c, name: decode(c.name) })),
  };
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => snapshot.map(normalise));
  const [live, setLive] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchAllProducts()
      .then((list) => { if (alive && list.length) { setProducts(list.map(normalise)); setLive(true); } })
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

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid.jsx';
import { useProducts } from '../lib/products.jsx';
import { collections } from '../data/looks.js';

const PAGE = 24;
const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'new', label: 'Newest' },
  { id: 'low', label: 'Price: low to high' },
  { id: 'high', label: 'Price: high to low' },
];
const price = (p) => Number(p.prices?.price || 0);

export default function Shop() {
  const { products } = useProducts();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const rawQ = params.get('q') || '';
  const q = rawQ.trim().toLowerCase();
  const sort = params.get('sort') || 'featured';
  const inStock = params.get('stock') === '1';
  const [shown, setShown] = useState(PAGE);

  const set = (patch) => {
    const next = Object.fromEntries(params);
    for (const [k, v] of Object.entries(patch)) { if (v) next[k] = v; else delete next[k]; }
    setParams(next, { replace: true });
  };

  useEffect(() => { setShown(PAGE); }, [cat, q, sort, inStock]);

  const list = useMemo(() => {
    const out = products
      .filter((p) => !cat || p.categories.some((c) => c.slug === cat))
      .filter((p) => !inStock || p.is_in_stock)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.categories.some((c) => c.name.toLowerCase().includes(q)));
    const sorters = {
      featured: (a, b) => Number(b.is_in_stock) - Number(a.is_in_stock),
      new: (a, b) => b.id - a.id,
      low: (a, b) => price(a) - price(b),
      high: (a, b) => price(b) - price(a),
    };
    return out.sort(sorters[sort] || sorters.featured);
  }, [products, cat, q, sort, inStock]);

  const current = collections.find((c) => c.slug === cat);
  const catName = current?.label || products.flatMap((p) => p.categories).find((c) => c.slug === cat)?.name || 'Shop all';
  const key = [cat, q, sort, inStock].join('|');

  return (
    <main className="section page-top shop">
      <div className="shop-hero">
        <motion.p className="eyebrow" key={'e' + key} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {q ? 'Search' : 'The store'}{current?.ar && <span dir="rtl"> · {current.ar}</span>}
        </motion.p>
        <motion.h1 className="display xl" key={catName + q} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          {q ? `“${rawQ}”` : catName}
        </motion.h1>
      </div>

      <div className="shop-bar">
        <div className="chips" role="tablist" aria-label="Collections">
          {[{ slug: '', label: 'All' }, ...collections].map((c) => (
            <button key={c.slug || 'all'} role="tab" aria-selected={cat === c.slug} className={`chip${cat === c.slug ? ' on' : ''}`}
              onClick={() => set({ cat: c.slug, q: '' })}>
              {cat === c.slug && <motion.span layoutId="shop-chip" className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span>{c.label}</span>
            </button>
          ))}
        </div>
        <div className="shop-tools">
          <label className="switch">
            <input type="checkbox" checked={inStock} onChange={(e) => set({ stock: e.target.checked ? '1' : '' })} />
            <span className="switch-ui" aria-hidden="true" />In stock
          </label>
          <label className="select">
            <span className="sr">Sort by</span>
            <select value={sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <p className="muted count">{list.length} products</p>
      {list.length
        ? <ProductGrid products={list.slice(0, shown)} gridKey={key} />
        : <p className="muted">Nothing matches yet. Try another word.</p>}

      {shown < list.length && (
        <div className="more">
          <p className="muted">Showing {shown} of {list.length}</p>
          <div className="more-track"><motion.i animate={{ width: `${(shown / list.length) * 100}%` }} /></div>
          <motion.button className="pill dark" whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} onClick={() => setShown((n) => n + PAGE)}>Load more</motion.button>
        </div>
      )}
    </main>
  );
}

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid.jsx';
import { useProducts } from '../lib/products.jsx';
import { collections } from '../data/looks.js';

export default function Shop() {
  const { products } = useProducts();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const q = (params.get('q') || '').trim().toLowerCase();

  const list = useMemo(() => products
    .filter((p) => !cat || p.categories.some((c) => c.slug === cat))
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.categories.some((c) => c.name.toLowerCase().includes(q)))
    .sort((a, b) => Number(b.is_in_stock) - Number(a.is_in_stock)), [products, cat, q]);

  const catName = collections.find((c) => c.slug === cat)?.label
    || products.flatMap((p) => p.categories).find((c) => c.slug === cat)?.name || 'Shop all';

  return (
    <main className="section page-top">
      <div className="section-head row">
        <motion.h1 className="display xl" key={catName + q} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          {q ? `“${params.get('q')}”` : catName}
        </motion.h1>
        <div className="chips" role="tablist" aria-label="Collections">
          {[{ slug: '', label: 'All' }, ...collections].map((c) => (
            <button key={c.slug || 'all'} role="tab" aria-selected={cat === c.slug} className={`chip${cat === c.slug ? ' on' : ''}`}
              onClick={() => setParams(c.slug ? { cat: c.slug } : {})}>
              {cat === c.slug && <motion.span layoutId="shop-chip" className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="muted count">{list.length} products</p>
      {list.length ? <ProductGrid products={list} gridKey={cat + q} /> : <p className="muted">Nothing matches yet. Try another word.</p>}
    </main>
  );
}

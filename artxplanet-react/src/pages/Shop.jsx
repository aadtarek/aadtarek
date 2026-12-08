import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid.jsx';
import { useProducts } from '../lib/products.jsx';
import { collections } from '../data/looks.js';
import { colourFamily, isColour, isSize, money, swatchColor } from '../lib/format.js';
import { CloseIcon, SearchIcon } from '../components/Icons.jsx';

const PAGE = 24;
const SORTS = [
  ['featured', 'Featured'], ['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['sale', 'Biggest discount'],
];
const SIZE_ORDER = ['M', 'L', 'XL', 'XXL', 'XXXL'];
const price = (p) => Number(p.prices?.price || 0);
const unitOf = (p) => p?.prices?.currency_minor_unit ?? 2;
const discount = (p) => (p.on_sale && Number(p.prices.regular_price) ? 1 - price(p) / Number(p.prices.regular_price) : 0);
const listParam = (v) => (v ? v.split(',').filter(Boolean) : []);
const coloursOf = (p) => (p.attributes.find(isColour)?.terms || []).map((t) => colourFamily(t.name));
const sizesOf = (p) => (p.attributes.find(isSize)?.terms || []).map((t) => t.name);

export default function Shop() {
  const { products } = useProducts();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const rawQ = params.get('q') || '';
  const q = rawQ.trim().toLowerCase();
  const sort = params.get('sort') || 'featured';
  const inStock = params.get('stock') === '1';
  const onSale = params.get('sale') === '1';
  const colours = listParam(params.get('color'));
  const sizes = listParam(params.get('size'));
  const unit = unitOf(products[0]);

  const bounds = useMemo(() => {
    const ps = products.map(price);
    return ps.length ? [Math.min(...ps), Math.max(...ps)] : [0, 0];
  }, [products]);
  const min = Number(params.get('min') ?? bounds[0]);
  const max = Number(params.get('max') ?? bounds[1]);

  const [shown, setShown] = useState(PAGE);
  const [sheet, setSheet] = useState(false);
  const [search, setSearch] = useState(rawQ);
  useEffect(() => setSearch(rawQ), [rawQ]);

  const set = (patch) => {
    const next = Object.fromEntries(params);
    for (const [k, v] of Object.entries(patch)) { if (v === '' || v == null || (Array.isArray(v) && !v.length)) delete next[k]; else next[k] = Array.isArray(v) ? v.join(',') : String(v); }
    setParams(next, { replace: true });
  };
  const toggle = (key, list, value) => set({ [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] });
  const clearAll = () => setParams(q ? { q: rawQ } : {}, { replace: true });

  useEffect(() => { setShown(PAGE); }, [params]);
  useEffect(() => {
    const t = setTimeout(() => { if (search.trim() !== rawQ.trim()) set({ q: search.trim() }); }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Filter options, with counts, from the whole catalogue.
  const categories = useMemo(() => {
    const m = new Map();
    products.forEach((p) => p.categories.forEach((c) => m.set(c.slug, { slug: c.slug, name: c.name, count: (m.get(c.slug)?.count || 0) + 1 })));
    const main = collections.map((c) => ({ ...c, name: c.label, count: m.get(c.slug)?.count || 0 }));
    const rest = [...m.values()].filter((c) => !collections.some((x) => x.slug === c.slug)).sort((a, b) => b.count - a.count);
    return { main, rest };
  }, [products]);
  const colourOptions = useMemo(() => {
    const m = new Map();
    products.forEach((p) => new Set(coloursOf(p)).forEach((c) => m.set(c, (m.get(c) || 0) + 1)));
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [products]);
  const sizeOptions = useMemo(() => {
    const m = new Map();
    products.forEach((p) => new Set(sizesOf(p)).forEach((s) => m.set(s, (m.get(s) || 0) + 1)));
    return [...m].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a[0]); const ib = SIZE_ORDER.indexOf(b[0]);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return parseInt(a[0], 10) - parseInt(b[0], 10);
    });
  }, [products]);

  const list = useMemo(() => {
    const out = products.filter((p) => (!cat || p.categories.some((c) => c.slug === cat))
      && (!inStock || p.is_in_stock)
      && (!onSale || discount(p) > 0)
      && price(p) >= min && price(p) <= max
      && (!colours.length || coloursOf(p).some((c) => colours.includes(c)))
      && (!sizes.length || sizesOf(p).some((s) => sizes.includes(s)))
      && (!q || p.name.toLowerCase().includes(q) || p.categories.some((c) => c.name.toLowerCase().includes(q))));
    const sorters = {
      featured: (a, b) => Number(b.is_in_stock) - Number(a.is_in_stock),
      new: (a, b) => b.id - a.id,
      low: (a, b) => price(a) - price(b),
      high: (a, b) => price(b) - price(a),
      sale: (a, b) => discount(b) - discount(a),
    };
    return out.sort(sorters[sort] || sorters.featured);
  }, [products, cat, inStock, onSale, min, max, colours.join(), sizes.join(), q, sort]);

  const catName = categories.main.concat(categories.rest).find((c) => c.slug === cat)?.name;
  const active = [
    cat && { k: 'cat', label: catName || cat, clear: () => set({ cat: '' }) },
    ...colours.map((c) => ({ k: 'c' + c, label: c, clear: () => toggle('color', colours, c) })),
    ...sizes.map((s) => ({ k: 's' + s, label: `Size ${s}`, clear: () => toggle('size', sizes, s) })),
    (min > bounds[0] || max < bounds[1]) && { k: 'price', label: `${money(min, unit)} – ${money(max, unit)}`, clear: () => set({ min: '', max: '' }) },
    inStock && { k: 'stock', label: 'In stock', clear: () => set({ stock: '' }) },
    onSale && { k: 'sale', label: 'On sale', clear: () => set({ sale: '' }) },
  ].filter(Boolean);

  const filters = (
    <div className="filters">
      <FilterGroup title="Category" open>
        <button className={`f-cat${!cat ? ' on' : ''}`} onClick={() => set({ cat: '' })}><span>All products</span><em>{products.length}</em></button>
        {categories.main.map((c) => (
          <button key={c.slug} className={`f-cat${cat === c.slug ? ' on' : ''}`} onClick={() => set({ cat: cat === c.slug ? '' : c.slug })}><span>{c.name}</span><em>{c.count}</em></button>
        ))}
        <details className="f-more">
          <summary>More categories</summary>
          {categories.rest.map((c) => (
            <button key={c.slug} className={`f-cat${cat === c.slug ? ' on' : ''}`} onClick={() => set({ cat: cat === c.slug ? '' : c.slug })}><span>{c.name}</span><em>{c.count}</em></button>
          ))}
        </details>
      </FilterGroup>

      <FilterGroup title="Price" open>
        <PriceRange bounds={bounds} value={[min, max]} unit={unit} onChange={([a, b]) => set({ min: a > bounds[0] ? a : '', max: b < bounds[1] ? b : '' })} />
      </FilterGroup>

      <FilterGroup title="Colour" open>
        <div className="f-swatches">
          {colourOptions.map(([c, n]) => (
            <button key={c} className={`f-swatch${colours.includes(c) ? ' on' : ''}`} onClick={() => toggle('color', colours, c)} aria-pressed={colours.includes(c)}>
              <i style={{ background: swatchColor(c) }} />{c}<em>{n}</em>
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Size" open>
        <div className="f-sizes">
          {sizeOptions.map(([s]) => (
            <button key={s} className={`f-size${sizes.includes(s) ? ' on' : ''}`} onClick={() => toggle('size', sizes, s)} aria-pressed={sizes.includes(s)}>{s}</button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Availability" open>
        <Toggle label="In stock only" on={inStock} onChange={(v) => set({ stock: v ? '1' : '' })} />
        <Toggle label="On sale" on={onSale} onChange={(v) => set({ sale: v ? '1' : '' })} />
      </FilterGroup>
    </div>
  );

  return (
    <main className="shop2 page-top">
      <header className="shop2-head">
        <div>
          <p className="eyebrow">{q ? 'Search results' : 'The store · المتجر'}</p>
          <h1 className="shop2-title">{q ? `“${rawQ}”` : catName || 'Shop all'}</h1>
        </div>
        <label className="shop2-search">
          <SearchIcon />
          <span className="sr">Search products</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" />
          {search && <button aria-label="Clear search" onClick={() => setSearch('')}><CloseIcon width="14" height="14" /></button>}
        </label>
      </header>

      <div className="shop2-body">
        <aside className="shop2-side" aria-label="Filters">{filters}</aside>

        <section className="shop2-main">
          <div className="shop2-bar">
            <button className="f-open" onClick={() => setSheet(true)}>Filters{active.length ? ` · ${active.length}` : ''}</button>
            <p className="shop2-count">{list.length} products</p>
            <label className="shop2-sort">
              <span>Sort</span>
              <select value={sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
                {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
          </div>

          <AnimatePresence initial={false}>
            {active.length > 0 && (
              <motion.div className="f-active" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                {active.map((a) => <button key={a.k} className="f-chip" onClick={a.clear}>{a.label}<CloseIcon width="11" height="11" /></button>)}
                <button className="f-clear" onClick={clearAll}>Clear all</button>
              </motion.div>
            )}
          </AnimatePresence>

          {list.length
            ? <ProductGrid products={list.slice(0, shown)} gridKey={params.toString()} cols={3} />
            : (
              <div className="shop2-empty">
                <p className="shop2-title sm">Nothing matches</p>
                <p className="muted">Try removing a filter.</p>
                <button className="pill dark" onClick={clearAll}>Clear filters</button>
              </div>
            )}

          {shown < list.length && (
            <div className="more">
              <p className="muted">Showing {shown} of {list.length}</p>
              <div className="more-track"><motion.i animate={{ width: `${(shown / list.length) * 100}%` }} /></div>
              <button className="pill outline" onClick={() => setShown((n) => n + PAGE)}>Load more</button>
            </div>
          )}
        </section>
      </div>

      {createPortal(
        <AnimatePresence>
          {sheet && (
            <>
              <motion.button className="scrim" aria-label="Close filters" onClick={() => setSheet(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              <motion.div className="f-sheet" role="dialog" aria-modal="true" aria-label="Filters"
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}
                drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(e, i) => { if (i.offset.y > 120) setSheet(false); }}>
                <div className="f-sheet-grip" />
                <div className="f-sheet-head">
                  <p className="shop2-title sm">Filters</p>
                  {active.length > 0 && <button className="f-clear" onClick={clearAll}>Clear all</button>}
                </div>
                <div className="f-sheet-body">{filters}</div>
                <button className="btn-add f-sheet-go" onClick={() => setSheet(false)}>Show {list.length} products</button>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </main>
  );
}

function FilterGroup({ title, open, children }) {
  return (
    <details className="f-group" open={open}>
      <summary>{title}<span aria-hidden="true" /></summary>
      <div className="f-group-body">{children}</div>
    </details>
  );
}

function Toggle({ label, on, onChange }) {
  return (
    <label className="switch f-toggle">
      <span>{label}</span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-ui" aria-hidden="true" />
    </label>
  );
}

// Two-handle price slider; commits when the handle is released.
function PriceRange({ bounds, value, unit, onChange }) {
  const [lo, hi] = bounds;
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value[0], value[1]]);
  const step = 10 ** unit * 10;
  const pct = (x) => ((x - lo) / (hi - lo || 1)) * 100;
  const commit = () => onChange(v);
  return (
    <div className="f-price">
      <div className="f-price-track">
        <i style={{ left: `${pct(v[0])}%`, right: `${100 - pct(v[1])}%` }} />
        <input type="range" min={lo} max={hi} step={step} value={v[0]} aria-label="Minimum price"
          onChange={(e) => setV([Math.min(Number(e.target.value), v[1] - step), v[1]])} onPointerUp={commit} onKeyUp={commit} onTouchEnd={commit} />
        <input type="range" min={lo} max={hi} step={step} value={v[1]} aria-label="Maximum price"
          onChange={(e) => setV([v[0], Math.max(Number(e.target.value), v[0] + step)])} onPointerUp={commit} onKeyUp={commit} onTouchEnd={commit} />
      </div>
      <div className="f-price-vals"><span>{money(v[0], unit)}</span><span>{money(v[1], unit)}</span></div>
    </div>
  );
}

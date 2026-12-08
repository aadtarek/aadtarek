import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../lib/products.jsx';
import { usePicker } from '../lib/usePicker.js';
import { useCart } from '../lib/cart.jsx';
import { hasGoldPrint, money, shortColour, swatchColor } from '../lib/format.js';
import ProductGrid from '../components/ProductGrid.jsx';
import { img, srcSet } from '../lib/img.js';

export default function Product() {
  const { slug } = useParams();
  const { bySlug, products } = useProducts();
  const product = bySlug.get(slug);
  if (!product) return <main className="section page-top"><h1 className="display">Product not found</h1><Link className="pill dark" to="/shop">Back to shop</Link></main>;
  const related = products.filter((p) => p.id !== product.id && p.categories.some((c) => c.id === product.categories[0]?.id)).slice(0, 4);
  return (
    <main className="page-top">
      <Detail key={product.id} product={product} />
      {related.length > 0 && (
        <section className="section"><h2 className="display">You may also like</h2><ProductGrid products={related} gridKey={product.id} /></section>
      )}
    </main>
  );
}

function Detail({ product }) {
  const pk = usePicker(product);
  const { add, buyNow } = useCart();
  const nav = useNavigate();
  const mainRef = useRef(null);
  const [qty, setQty] = useState(1);
  const [hint, setHint] = useState('');
  const imgRef = useRef(null);
  const unit = product.prices.currency_minor_unit ?? 2;
  const gallery = [pk.image, ...product.images.map((i) => i.src)].filter((v, i, a) => v && a.indexOf(v) === i);
  const [shown, setShown] = useState(null);
  const main = shown && gallery.includes(shown) ? shown : pk.image;
  const soldOut = !product.is_in_stock || pk.stock === false;

  const ready = () => {
    if (pk.isVariable && pk.missing.length) { setHint(`Choose your ${pk.missing.join(' & ').toLowerCase()}`); return false; }
    if (pk.unavailable || soldOut) { setHint('This option is sold out'); return false; }
    setHint('');
    return true;
  };
  const item = () => ({ wcId: pk.wcId, productId: product.id, name: product.name, image: pk.image, price: product.prices.price, unit,
    colour: pk.colourName ? shortColour(pk.colourName) : null, size: pk.sizeName || null, slug: product.slug, qty });
  const onAdd = () => { if (ready()) add(item(), mainRef.current); };
  const onBuy = () => { if (ready()) { buyNow(item()); nav('/checkout'); } };

  return (
    <section className="detail section">
      <div className="detail-gallery">
        <div className="detail-thumbs">
          {gallery.map((g) => (
            <button key={g} className={`thumb${g === main ? ' on' : ''}`} onClick={() => setShown(g)} aria-label="Show image"><img src={img(g, 256)} alt="" loading="lazy" /></button>
          ))}
        </div>
        <div className="detail-main" ref={mainRef}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img key={main} ref={imgRef} src={img(main, 1080)} srcSet={srcSet(main, [750, 1080, 1600])} sizes="(max-width: 900px) 100vw, 55vw" alt={product.name} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
          </AnimatePresence>
        </div>
      </div>
      <motion.div className="detail-info" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.07 } } }}>
        <motion.p variants={up} className="eyebrow">{product.categories.map((c) => c.name).join(' · ')}</motion.p>
        <motion.h1 variants={up} className="display">{product.name}</motion.h1>
        <motion.p variants={up} className="detail-price">{money(product.prices.price, unit)}{product.on_sale && product.prices.regular_price !== product.prices.price && <s>{money(product.prices.regular_price, unit)}</s>}</motion.p>
        {pk.colourAttr && (
          <motion.div variants={up}>
            <p className="eyebrow">Colour · {pk.colourName ? shortColour(pk.colourName) : '—'}</p>
            <div className="swatches big">
              {pk.colourAttr.terms.map((t) => (
                <motion.button key={t.slug} aria-label={t.name} title={t.name} aria-pressed={pk.sel[pk.colourAttr.name] === t.slug} whileTap={{ scale: 0.85 }}
                  className={`swatch${hasGoldPrint(t.name) ? ' gold' : ''}`} style={{ '--c': swatchColor(t.name) }} onClick={() => { setShown(null); pk.pick(pk.colourAttr.name, t.slug); }} />
              ))}
            </div>
          </motion.div>
        )}
        {pk.sizeAttr && (
          <motion.div variants={up}>
            <p className="eyebrow">Size · {pk.sizeName || '—'}</p>
            <div className="sizes" style={{ '--n': Math.min(pk.sizeAttr.terms.length, 6) }}>
              {pk.sizeAttr.terms.map((t) => {
                const on = pk.sel[pk.sizeAttr.name] === t.slug;
                return (
                  <motion.button key={t.slug} className={`size${on ? ' on' : ''}`} aria-pressed={on} whileTap={{ scale: 0.92 }} onClick={() => { pk.pick(pk.sizeAttr.name, t.slug); setHint(''); }}>
                    {on && <motion.span layoutId="detail-size" className="size-fill" />}<span>{t.name}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
        <motion.div variants={up} className="detail-buy">
          <div className="qty big">
            <button aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button aria-label="More" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
          </div>
          <motion.button className="btn-add" disabled={soldOut} onClick={onAdd} whileTap={{ scale: 0.97 }}>{soldOut ? 'Sold out' : `Add to cart — ${money(Number(product.prices.price) * qty, unit)}`}</motion.button>
          {!soldOut && <motion.button className="btn-buy" onClick={onBuy} whileTap={{ scale: 0.97 }}>Buy now</motion.button>}
        </motion.div>
        {hint && <p className="card-hint" role="status">{hint}</p>}
        {product.short_description && <motion.div variants={up} className="detail-desc" dangerouslySetInnerHTML={{ __html: product.short_description }} />}
      </motion.div>
    </section>
  );
}

const up = { h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } };

import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { usePicker } from '../lib/usePicker.js';
import { useCart } from '../lib/cart.jsx';
import { hasGoldPrint, money, shortColour, swatchColor } from '../lib/format.js';
import { CheckIcon } from './Icons.jsx';
import { img, srcSet } from '../lib/img.js';

export const cardVariants = {
  hidden: { opacity: 0, y: 40, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

// One card design for every product on the site.
const ProductCard = forwardRef(function ProductCard({ product, badge, index = 0 }, ref) {
  const pk = usePicker(product);
  const { add, buyNow } = useCart();
  const nav = useNavigate();
  const imgRef = useRef(null);
  const mediaRef = useRef(null);
  const sizesCtl = useAnimationControls();
  const [state, setState] = useState('idle'); // idle | added
  const [hint, setHint] = useState('');
  const unit = product.prices.currency_minor_unit ?? 2;
  const onSale = product.on_sale && product.prices.regular_price !== product.prices.price;
  const off = onSale ? Math.round(100 - (Number(product.prices.price) / Number(product.prices.regular_price)) * 100) : 0;
  const tag = badge || (onSale ? `−${off}%` : null);
  const soldOut = !product.is_in_stock || pk.stock === false;

  const lineItem = () => ({
    wcId: pk.wcId, productId: product.id, name: product.name, image: pk.image, price: product.prices.price, unit,
    colour: pk.colourName ? shortColour(pk.colourName) : null, size: pk.sizeName || null, slug: product.slug,
  });

  const validate = () => {
    if (pk.isVariable && pk.missing.length) {
      setHint(`Choose your ${pk.missing.map((m) => m.toLowerCase()).join(' & ')}`);
      sizesCtl.start({ x: [0, -8, 8, -6, 6, 0], transition: { duration: 0.45 } });
      return false;
    }
    if (pk.unavailable || soldOut) { setHint('This option is sold out'); return false; }
    setHint('');
    return true;
  };

  const onAdd = () => {
    if (!validate()) return;
    add(lineItem(), mediaRef.current);
    setState('added');
    if (navigator.vibrate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate(12);
    setTimeout(() => setState('idle'), 1800);
  };

  const onBuy = () => {
    if (!validate()) return;
    buyNow(lineItem());
    nav('/checkout');
  };

  useImperativeHandle(ref, () => ({ validate, lineItem, imgEl: () => mediaRef.current }));

  return (
    <motion.article className="card" variants={cardVariants} custom={index} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
      <Link ref={mediaRef} to={`/product/${product.slug}`} className="card-media" aria-label={product.name}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={pk.image}
            ref={imgRef}
            src={img(pk.image, 750)}
            srcSet={srcSet(pk.image, [480, 750, 1080])}
            sizes="(max-width: 600px) 92vw, (max-width: 1100px) 46vw, 30vw"
            decoding="async"
            alt=""
            loading="lazy"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
        {tag && <span className="badge">{tag}</span>}
        {soldOut && <span className="badge badge-dark">Sold out</span>}
      </Link>

      <div className="card-head">
        <h3 className="card-title"><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
        <p className="card-price">
          {money(product.prices.price, unit)}
          {onSale && <s>{money(product.prices.regular_price, unit)}</s>}
        </p>
      </div>

      {pk.colourAttr && pk.colourAttr.terms.length > 0 && (
        <div className="card-row">
          <span className="eyebrow">Colour · {pk.colourName ? shortColour(pk.colourName) : '—'}</span>
          <div className="swatches" role="radiogroup" aria-label="Colour">
            {pk.colourAttr.terms.map((t) => (
              <motion.button
                key={t.slug}
                type="button"
                role="radio"
                aria-checked={pk.sel[pk.colourAttr.name] === t.slug}
                aria-label={t.name}
                title={t.name}
                className={`swatch${hasGoldPrint(t.name) ? ' gold' : ''}`}
                style={{ '--c': swatchColor(t.name) }}
                whileTap={{ scale: 0.85 }}
                onClick={() => pk.pick(pk.colourAttr.name, t.slug)}
              />
            ))}
          </div>
        </div>
      )}

      {pk.sizeAttr ? (
        <motion.div animate={sizesCtl} className="sizes" role="radiogroup" aria-label="Size" style={{ '--n': Math.min(pk.sizeAttr.terms.length, 5) }}>
          {pk.sizeAttr.terms.map((t) => {
            const on = pk.sel[pk.sizeAttr.name] === t.slug;
            return (
              <motion.button key={t.slug} type="button" role="radio" aria-checked={on} className={`size${on ? ' on' : ''}`}
                whileTap={{ scale: 0.92 }} onClick={() => { pk.pick(pk.sizeAttr.name, t.slug); setHint(''); }}>
                {on && <motion.span layoutId={`size-${product.id}`} className="size-fill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                <span>{t.name}</span>
              </motion.button>
            );
          })}
        </motion.div>
      ) : (
        <p className="card-note">{product.categories[0]?.name}</p>
      )}

      <AnimatePresence>{hint && (
        <motion.p className="card-hint" role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{hint}</motion.p>
      )}</AnimatePresence>

      <div className="card-actions">
        <motion.button type="button" className={`btn-add${state === 'added' ? ' done' : ''}`} onClick={onAdd} disabled={soldOut} whileTap={{ scale: 0.97 }}>
          <AnimatePresence mode="wait" initial={false}>
            {state === 'added' ? (
              <motion.span key="d" className="btn-in" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }}><CheckIcon /> Added</motion.span>
            ) : (
              <motion.span key="a" className="btn-in" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }}>{soldOut ? 'Sold out' : 'Add to cart'}</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
        {!soldOut && (
          <motion.button type="button" className="btn-buy" onClick={onBuy} whileTap={{ scale: 0.97 }}>Buy now</motion.button>
        )}
      </div>
    </motion.article>
  );
});

export default ProductCard;

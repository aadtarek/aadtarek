import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { money } from '../lib/format.js';
import { BagIcon, CloseIcon } from './Icons.jsx';
import { img, srcSet } from '../lib/img.js';

export default function CartDrawer() {
  const { items, open, setOpen, subtotal, setQty, remove, count } = useCart();
  const nav = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="scrim" aria-label="Close cart" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" role="dialog" aria-modal="true" aria-label="Your cart"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 280, damping: 34 }}>
            <div className="drawer-head">
              <h2>Your cart <span>({count})</span></h2>
              <button className="icon-btn ring" aria-label="Close cart" onClick={() => setOpen(false)} autoFocus><CloseIcon /></button>
            </div>

            {items.length === 0 ? (
              <motion.div className="drawer-empty" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <BagIcon width="40" height="44" />
                <p>Your cart is empty.</p>
                <p dir="rtl">السلة فاضية</p>
                <Link to="/shop" className="pill dark" onClick={() => setOpen(false)}>Start shopping</Link>
              </motion.div>
            ) : (
              <ul className="drawer-items">
                <AnimatePresence initial={true}>
                  {items.map((it, i) => (
                    <motion.li key={it.wcId} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.1 + i * 0.06 } }}
                      exit={{ opacity: 0, x: 80, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }} className="line">
                      <img src={img(it.image, 256)} alt="" />
                      <div className="line-info">
                        <Link to={`/product/${it.slug}`} onClick={() => setOpen(false)} className="line-name">{it.name}</Link>
                        <p className="line-meta">{[it.colour, it.size].filter(Boolean).join(' · ')}</p>
                        <div className="qty">
                          <button aria-label={`One less ${it.name}`} onClick={() => (it.qty > 1 ? setQty(it.wcId, it.qty - 1) : remove(it.wcId))}>−</button>
                          <motion.span key={it.qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{it.qty}</motion.span>
                          <button aria-label={`One more ${it.name}`} onClick={() => setQty(it.wcId, it.qty + 1)}>+</button>
                        </div>
                      </div>
                      <div className="line-end">
                        <b>{money(it.price * it.qty, it.unit)}</b>
                        <button className="link-btn" onClick={() => remove(it.wcId)}>Remove</button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {items.length > 0 && (
              <motion.div className="drawer-foot" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                <div className="sum"><span>Subtotal</span><motion.b key={subtotal} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }}>{money(subtotal)}</motion.b></div>
                <p className="muted small">Shipping is calculated at checkout. Cash on delivery.</p>
                <button className="btn-primary" onClick={() => { setOpen(false); nav('/checkout'); }}>Checkout →</button>
              </motion.div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

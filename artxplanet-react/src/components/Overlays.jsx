import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../lib/cart.jsx';
import { img, srcSet } from '../lib/img.js';

// The product image that flies from a card into the cart icon.
export function FlyLayer() {
  const { flights } = useCart();
  return (
    <div className="fly-layer" aria-hidden="true">
      {flights.map((f) => {
        const size = Math.min(f.from.width, 220);
        const x0 = f.from.left + f.from.width / 2 - size / 2;
        const y0 = f.from.top + f.from.height / 2 - size / 2;
        const x1 = f.to.left + f.to.width / 2 - size / 2;
        const y1 = f.to.top + f.to.height / 2 - size / 2;
        const midX = (x0 + x1) / 2;
        const midY = Math.max(-size * 0.2, Math.min(y0, y1) - 160);
        return (
          <motion.img
            key={f.id}
            src={img(f.src, 480)}
            className="fly"
            style={{ width: size, height: size }}
            initial={{ x: x0, y: y0, scale: 1, rotate: 0, opacity: 1, borderRadius: 16 }}
            animate={{ x: [x0, midX, x1], y: [y0, midY, y1], scale: [1, 0.55, 0.12], rotate: [0, -8, 0], opacity: [1, 1, 0.7], borderRadius: [16, 60, 200] }}
            transition={{ duration: 0.85, ease: [0.45, 0, 0.2, 1], times: [0, 0.45, 1] }}
          />
        );
      })}
    </div>
  );
}

export function Toast() {
  const { toast, setOpen } = useCart();
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.button key={toast.id} className="toast" onClick={() => setOpen(true)}
            initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
            {toast.image && <img src={img(toast.image, 96)} alt="" />}
            <span>{toast.text}</span>
            <b>View cart</b>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Marquee({ items }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-label={items.join(' · ')}>
      <div className="marquee-track" aria-hidden="true">
        {row.map((t, i) => (
          <span key={i} className={/[؀-ۿ]/.test(t) ? 'ar' : ''}>{t}<i>✦</i></span>
        ))}
      </div>
    </div>
  );
}

export const reveal = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.09 } },
};

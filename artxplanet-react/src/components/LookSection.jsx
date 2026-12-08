import { forwardRef, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ProductCard from './ProductCard.jsx';
import { useCart } from '../lib/cart.jsx';
import { money } from '../lib/format.js';
import { Arrow } from './Icons.jsx';

// The pieces of the active hero look, plus "add the full look".
const LookSection = forwardRef(function LookSection({ look, products, index, count, onPrev, onNext }, ref) {
  const cards = useRef([]);
  const { add } = useCart();
  const [msg, setMsg] = useState('');
  const total = products.reduce((s, p) => s + Number(p.prices.price), 0);

  const addAll = () => {
    const ok = cards.current.slice(0, products.length).map((c) => c?.validate());
    if (ok.some((v) => !v)) { setMsg('Pick a colour and size for each piece first.'); return; }
    setMsg('');
    add(cards.current.slice(0, products.length).map((c) => c.lineItem()), cards.current[0].imgEl());
  };

  return (
    <section className="look" ref={ref} aria-label={`In this look: ${look.title}`}>
      <div className="section-head">
        <h2 className="display">In this look</h2>
        <div className="look-nav">
          <p className="muted">{look.title} · <span dir="rtl">{look.ar}</span></p>
          {count > 1 && (
            <div className="rail-ctl">
              <span className="look-count">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
              <button className="round" onClick={onPrev} aria-label="Previous look"><Arrow dir="left" /></button>
              <button className="round dark" onClick={onNext} aria-label="Next look"><Arrow /></button>
            </div>
          )}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={look.id} className="grid grid-3" initial="hidden" animate="show" exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} ref={(el) => { cards.current[i] = el; }} badge={i === 0 ? 'In the look' : undefined} />
          ))}
        </motion.div>
      </AnimatePresence>
      <motion.div className="full-look" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <p className="display sm">The full look</p>
          <p dir="rtl" className="muted-light">خد اللوك كامل</p>
          <AnimatePresence>{msg && <motion.p role="status" className="full-msg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{msg}</motion.p>}</AnimatePresence>
        </div>
        <div className="full-end">
          <motion.span key={total} className="display sm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{money(total)}</motion.span>
          <motion.button className="pill light big" onClick={addAll} whileHover={{ x: 4 }} whileTap={{ scale: 0.97 }}>Add all {products.length} to cart →</motion.button>
        </div>
      </motion.div>
    </section>
  );
});

export default LookSection;

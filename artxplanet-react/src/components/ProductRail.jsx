import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';
import { Arrow } from './Icons.jsx';

// A titled, horizontally scrolling row of product cards (one live-site section).
export default function ProductRail({ title, ar, to, products, total, dark }) {
  const track = useRef(null);
  const { scrollXProgress } = useScroll({ container: track });
  const progress = useSpring(scrollXProgress, { stiffness: 200, damping: 30 });
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [products.length]);

  const go = (dir) => {
    const el = track.current;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (!products.length) return null;
  return (
    <section className={`section rail${dark ? ' rail-dark' : ''}`}>
      <motion.div className="section-head row" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <p className="eyebrow" dir="auto">{ar}</p>
          <h2 className="display xl">{title}</h2>
        </div>
        <div className="rail-ctl">
          {to && <Link className="pill outline" to={to}>View all{total ? ` ${total}` : ''} →</Link>}
          <button className="round" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous products"><Arrow dir="left" /></button>
          <button className="round dark" onClick={() => go(1)} disabled={edge.end} aria-label="Next products"><Arrow /></button>
        </div>
      </motion.div>
      <motion.div ref={track} className="rail-track" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.05 }}
        variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
        {products.map((p, i) => <div className="rail-item" key={p.id}><ProductCard product={p} index={i} /></div>)}
        {to && total > products.length && (
          <div className="rail-item">
            <Link to={to} className="rail-more"><span className="display">+{total - products.length}</span>View all {title}<span aria-hidden="true">→</span></Link>
          </div>
        )}
      </motion.div>
      <div className="rail-progress"><motion.i style={{ scaleX: progress }} /></div>
    </section>
  );
}

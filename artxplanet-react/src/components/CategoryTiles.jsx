import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { img } from '../lib/img.js';
import { Arrow } from './Icons.jsx';

const SPEED = 0.045; // px per ms

// "Shop by category": a slow, endless slider that stops while the visitor hovers or touches it.
export default function CategoryTiles({ tiles }) {
  const track = useRef(null);
  const hold = useRef(false);
  const pos = useRef(0);
  const resume = useRef();
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    let raf; let last;
    const step = (t) => {
      const half = el.scrollWidth / 2;
      if (hold.current || reduce) pos.current = el.scrollLeft;
      else if (last != null) {
        pos.current += (t - last) * SPEED;
        if (pos.current >= half) pos.current -= half;
        el.scrollLeft = pos.current;
      }
      if (el.scrollLeft >= half && hold.current) el.scrollLeft -= half;
      last = t;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  const stop = () => { clearTimeout(resume.current); hold.current = true; };
  const go = (delay = 1600) => { clearTimeout(resume.current); resume.current = setTimeout(() => { hold.current = false; }, delay); };
  const jump = (dir) => {
    stop();
    const el = track.current;
    const w = el.querySelector('.tile-wrap')?.offsetWidth || 180;
    if (dir < 0 && el.scrollLeft < w * 3) el.scrollLeft += el.scrollWidth / 2;
    el.scrollBy({ left: dir * (w + 14) * 3, behavior: 'smooth' });
    go(2600);
  };

  const row = (copy) => tiles.map((t) => (
    <div className="tile-wrap" key={copy + t.slug} aria-hidden={copy ? 'true' : undefined}>
      <Link to={`/shop?cat=${t.slug}`} className="tile" tabIndex={copy ? -1 : undefined}>
        <span className="tile-img"><img src={img(t.image, 256)} alt="" loading="lazy" decoding="async" draggable="false" /></span>
        <span className="tile-name">{t.name}</span>
        <span className="tile-count">{t.count} items</span>
      </Link>
    </div>
  ));

  return (
    <section className="section tiles-section">
      <motion.div className="section-head row" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <p className="eyebrow">Shop by category · <span dir="rtl">تسوق حسب القسم</span></p>
          <h2 className="display xl">Categories</h2>
        </div>
        <div className="rail-ctl">
          <Link className="pill outline" to="/shop">Shop all →</Link>
          <button className="round" onClick={() => jump(-1)} aria-label="Previous categories"><Arrow dir="left" /></button>
          <button className="round dark" onClick={() => jump(1)} aria-label="Next categories"><Arrow /></button>
        </div>
      </motion.div>
      <motion.div ref={track} className="tiles-track" initial={{ opacity: 0, x: 80 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && stop()} onPointerLeave={(e) => e.pointerType === 'mouse' && go(300)}
        onTouchStart={stop} onTouchEnd={() => go()} onFocus={stop} onBlur={() => go()}>
        {row('')}{row('b')}
      </motion.div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Arrow } from './Icons.jsx';
import { img, srcSet } from '../lib/img.js';

const SPEED = 6000;

// Film-strip hero: the active look opens wide, the others stay as slim panels.
export default function HeroSlider({ looks, active, setActive, onShop }) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const drag = useRef(null);
  const n = looks.length;
  const go = (i) => setActive(((i % n) + n) % n);

  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => go(active + 1), SPEED);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, reduce]);

  const onDown = (e) => { drag.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  };

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Looks" tabIndex={0} onKeyDown={onKey}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <motion.div className="strip" onPointerDown={onDown} onPointerUp={onUp}
        initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } }}>
        {looks.map((l, i) => {
          const on = i === active;
          return (
            <motion.div key={l.id} className={`panel${on ? ' on' : ''}`}
              variants={{ hidden: { opacity: 0, y: 80, clipPath: 'inset(100% 0 0 0)' }, show: { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } } }}
              onClick={() => !on && go(i)} aria-hidden={!on}>
              <img src={img(l.image, 1600, 70)} srcSet={srcSet(l.image, [750, 1080, 1600, 2048], 70)} sizes="(max-width: 600px) 100vw, 70vw" decoding="async" alt={on ? l.title : ''} draggable="false" style={{ objectPosition: l.pos }} loading={i < 2 ? 'eager' : 'lazy'} />
              <span className="panel-num">{String(i + 1).padStart(2, '0')}</span>
              <AnimatePresence>
                {on && (
                  <motion.div className="panel-cap" key={l.id} initial="h" animate="s" exit="h"
                    variants={{ s: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } } }}>
                    <div>
                      <motion.p className="eyebrow light" variants={capV}>Look {String(i + 1).padStart(2, '0')}</motion.p>
                      <motion.h2 variants={capV}>{l.title}</motion.h2>
                      <motion.p dir="rtl" className="panel-ar" variants={capV}>{l.ar}</motion.p>
                    </div>
                    <motion.button variants={capV} className="pill light" onClick={(e) => { e.stopPropagation(); onShop(); }}>
                      Shop the look · {l.products.length} pieces
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
              {!on && <button className="panel-hit" tabIndex={-1} aria-label={`Show look ${i + 1}: ${l.title}`} />}
            </motion.div>
          );
        })}
      </motion.div>

      <div className="hero-controls">
        <div className="progress" aria-hidden="true">
          {looks.map((l, i) => (
            <button key={l.id} className="progress-seg" tabIndex={-1} onClick={() => go(i)}>
              {i < active && <span className="fill full" />}
              {i === active && <motion.span key={`${active}-${paused}`} className="fill" initial={{ scaleX: reduce ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: paused || reduce ? 0 : SPEED / 1000, ease: 'linear' }} />}
            </button>
          ))}
        </div>
        <span className="counter" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        <button className="round" aria-label="Previous look" onClick={() => go(active - 1)}><Arrow dir="left" /></button>
        <button className="round dark" aria-label="Next look" onClick={() => go(active + 1)}><Arrow /></button>
      </div>
    </section>
  );
}

const capV = { h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } };

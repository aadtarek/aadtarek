import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow } from './Icons.jsx';
import { img, srcSet } from '../lib/img.js';

// Full-width hero sliders (options B–D). Same props as HeroSlider; no autoplay.
// They share one layout and differ in how one slide hands over to the next.
const ease = [0.16, 1, 0.3, 1];
const pad = (i) => String(i + 1).padStart(2, '0');
const wrap = (i, n) => ((i % n) + n) % n;
const COLS = 6;

const Photo = ({ l, alt = '' }) => (
  <img src={img(l.image, 1600, 72)} srcSet={srcSet(l.image, [750, 1080, 1600, 2048], 72)} sizes="100vw"
    alt={alt} draggable="false" decoding="async" fetchpriority="high" style={{ '--pos': l.pos, '--pos-wide': l.posWide || l.pos }} />
);

// One slide's picture, animated in by the chosen effect.
function Slide({ l, fx, dir }) {
  if (fx === 'columns') {
    return (
      <motion.div className="fs-slide" exit={{ opacity: 0.999, transition: { duration: 1.1 } }}>
        {Array.from({ length: COLS }, (_, k) => (
          <div key={k} className="fs-col" style={{ clipPath: `inset(0 ${100 - (k + 1) * (100 / COLS)}% 0 ${k * (100 / COLS)}%)` }}>
            <motion.div className="fs-fill" initial={{ y: k % 2 ? '-100%' : '100%' }} animate={{ y: '0%' }}
              transition={{ duration: 1, ease, delay: k * 0.06 }}>
              <Photo l={l} alt={k === 0 ? l.title : ''} />
            </motion.div>
          </div>
        ))}
      </motion.div>
    );
  }
  if (fx === 'zoom') {
    return (
      <motion.div className="fs-slide" initial={{ opacity: 0, scale: 1.18 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 1.4, ease }}>
        <div className="fs-fill fs-kb"><Photo l={l} alt={l.title} /></div>
      </motion.div>
    );
  }
  // 'slide': the new picture slides across, its photo moving slower than its frame (parallax).
  return (
    <motion.div className="fs-slide" custom={dir}
      variants={{
        enter: (d) => ({ x: `${d * 100}%` }),
        show: { x: '0%' },
        leave: (d) => ({ x: `${d * -35}%`, filter: 'brightness(.5)' }),
      }}
      initial="enter" animate="show" exit="leave" transition={{ duration: 1.1, ease }}>
      <motion.div className="fs-fill" custom={dir}
        variants={{ enter: (d) => ({ x: `${d * -60}%` }), show: { x: '0%' } }}
        transition={{ duration: 1.1, ease }}>
        <Photo l={l} alt={l.title} />
      </motion.div>
    </motion.div>
  );
}

function FullSlider({ looks, active, setActive, onShop, fx, layout }) {
  const n = looks.length;
  const [dir, setDir] = useState(1);
  const go = (i, d) => { setDir(d ?? (i > active ? 1 : -1)); setActive(wrap(i, n)); };
  const next = () => go(active + 1, 1);
  const prev = () => go(active - 1, -1);
  const start = useRef(null);
  const l = looks[active];

  return (
    <section className={`hv fs fs-${layout}`} aria-roledescription="carousel" aria-label="Looks" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); next(); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } }}
      onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        if (!start.current) return;
        const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
      }}>
      <div className="fs-stage">
        <AnimatePresence initial={false} custom={dir}>
          <Slide key={l.id} l={l} fx={fx} dir={dir} />
        </AnimatePresence>
      </div>
      <div className="fs-shade" />

      <div className="fs-copy" key={l.id}>
        <motion.p className="fs-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.25 }}>
          Look {pad(active)} <i /> Artx Planet
        </motion.p>
        <h1 className="fs-title">
          {l.title.split(' ').map((w, i) => (
            <span key={i} className="fs-word"><motion.span initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.08 }}>{w}</motion.span></span>
          ))}
        </h1>
        <motion.p dir="rtl" className="fs-ar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.5 }}>{l.ar}</motion.p>
        <motion.button className="fs-cta" onClick={onShop} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.6 }}>
          <span>Shop the look</span><small>{l.products.length} pieces</small><Arrow />
        </motion.button>
      </div>

      <div className="fs-bar">
        <div className="fs-steps">
          {looks.map((t, i) => (
            <button key={t.id} className={`fs-step${i === active ? ' on' : ''}`} onClick={() => go(i)} aria-label={`Look ${i + 1}: ${t.title}`}>
              <span className="fs-step-num">{pad(i)}</span>
              <span className="fs-step-name">{t.title}</span>
              <span className="fs-step-line">{i === active && <motion.i layoutId={`fs-line-${layout}`} transition={{ type: 'spring', stiffness: 300, damping: 32 }} />}</span>
            </button>
          ))}
        </div>
        <div className="fs-arrows">
          <button className="fs-round" aria-label="Previous look" onClick={prev}><Arrow dir="left" /></button>
          <button className="fs-round solid" aria-label="Next look" onClick={next}><Arrow /></button>
        </div>
      </div>
    </section>
  );
}

export const HeroFullSlide = (p) => <FullSlider {...p} fx="slide" layout="left" />;
export const HeroFullColumns = (p) => <FullSlider {...p} fx="columns" layout="center" />;
export const HeroFullZoom = (p) => <FullSlider {...p} fx="zoom" layout="left" />;

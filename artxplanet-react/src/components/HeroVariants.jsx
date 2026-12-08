import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow } from './Icons.jsx';
import { img, srcSet } from '../lib/img.js';

// Alternative hero designs. Same props as HeroSlider; no autoplay in any of them.
const ease = [0.16, 1, 0.3, 1];
const pad = (i) => String(i + 1).padStart(2, '0');

function useNav(n, active, setActive) {
  const go = (i) => setActive(((i % n) + n) % n);
  const start = useRef(null);
  const bind = {
    onPointerDown: (e) => { start.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e) => {
      if (!start.current) return;
      const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
    },
    onKeyDown: (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    },
    tabIndex: 0,
  };
  return { go, bind };
}

const Picture = ({ l, eager, sizes = '100vw' }) => (
  <img src={img(l.image, 1600, 70)} srcSet={srcSet(l.image, [750, 1080, 1600, 2048], 70)} sizes={sizes}
    alt={l.title} draggable="false" decoding="async" loading={eager ? 'eager' : 'lazy'}
    fetchpriority={eager ? 'high' : 'low'} style={{ objectPosition: l.pos }} />
);

const Letters = ({ text, delay = 0 }) => {
  let n = 0;
  return (
    <span className="hv-letters" aria-label={text}>
      {text.split(' ').map((w, wi) => (
        <span key={wi} className="hv-word" aria-hidden="true">
          {w.split('').map((c, i) => (
            <motion.span key={i} initial={{ y: '110%' }} animate={{ y: '0%' }}
              transition={{ duration: 0.9, ease, delay: delay + (n++) * 0.03 }}>{c}</motion.span>
          ))}
        </span>
      ))}
    </span>
  );
};

/* B — Cinematic: full-bleed photo, crossfade + slow zoom, big title, thumbnails. */
export function HeroCinema({ looks, active, setActive, onShop }) {
  const { go, bind } = useNav(looks.length, active, setActive);
  const l = looks[active];
  return (
    <section className="hv hv-cinema" aria-roledescription="carousel" aria-label="Looks" {...bind}>
      <AnimatePresence initial={false}>
        <motion.div key={l.id} className="hv-cinema-bg" initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease }}>
          <Picture l={l} eager />
        </motion.div>
      </AnimatePresence>
      <div className="hv-cinema-shade" />
      <div className="hv-cinema-body" key={l.id}>
        <motion.p className="eyebrow light" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          Look {pad(active)} — Artx Planet
        </motion.p>
        <h1 className="hv-cinema-title"><Letters text={l.title} delay={0.25} /></h1>
        <motion.p dir="rtl" className="hv-cinema-ar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }}>{l.ar}</motion.p>
        <motion.button className="pill light" onClick={onShop} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.75 }}>
          Shop the look · {l.products.length} pieces
        </motion.button>
      </div>
      <div className="hv-cinema-thumbs">
        {looks.map((t, i) => (
          <button key={t.id} className={`hv-thumb${i === active ? ' on' : ''}`} onClick={() => go(i)} aria-label={`Look ${i + 1}: ${t.title}`}>
            <img src={img(t.image, 256, 60)} alt="" style={{ objectPosition: t.pos }} />
            <span>{pad(i)}</span>
            {i === active && <motion.i layoutId="hv-thumb-ring" className="hv-thumb-ring" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
          </button>
        ))}
      </div>
      <div className="hv-cinema-arrows">
        <button className="round glassy" aria-label="Previous look" onClick={() => go(active - 1)}><Arrow dir="left" /></button>
        <button className="round glassy" aria-label="Next look" onClick={() => go(active + 1)}><Arrow /></button>
      </div>
    </section>
  );
}

/* C — Editorial split: big typography on paper, framed photo with a wipe reveal. */
export function HeroSplit({ looks, active, setActive, onShop }) {
  const { go, bind } = useNav(looks.length, active, setActive);
  const l = looks[active];
  const next = looks[(active + 1) % looks.length];
  return (
    <section className="hv hv-split" aria-roledescription="carousel" aria-label="Looks" {...bind}>
      <div className="hv-split-text">
        <div className="hv-split-count">
          <motion.span key={active} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.7, ease }}>{pad(active)}</motion.span>
          <i>/ {pad(looks.length - 1)}</i>
        </div>
        <div className="hv-split-copy" key={l.id}>
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>New season · Egyptian identity</motion.p>
          <h1 className="hv-split-title"><Letters text={l.title} delay={0.1} /></h1>
          <motion.p dir="rtl" className="hv-split-ar" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease, delay: 0.4 }}>{l.ar}</motion.p>
          <motion.div className="hv-split-ctas" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.55 }}>
            <button className="btn-primary" onClick={onShop}>Shop the look</button>
            <span className="muted small">{l.products.length} pieces</span>
          </motion.div>
        </div>
        <div className="hv-split-nav">
          <button className="round" aria-label="Previous look" onClick={() => go(active - 1)}><Arrow dir="left" /></button>
          <button className="round dark" aria-label="Next look" onClick={() => go(active + 1)}><Arrow /></button>
          <button className="hv-split-next" onClick={() => go(active + 1)}>
            <img src={img(next.image, 256, 60)} alt="" style={{ objectPosition: next.pos }} />
            <span><small>Next</small>{next.title}</span>
          </button>
        </div>
      </div>
      <div className="hv-split-media">
        <AnimatePresence initial={false}>
          <motion.div key={l.id} className="hv-split-frame" initial={{ clipPath: 'inset(0 0 0 100%)' }}
            animate={{ clipPath: 'inset(0 0 0 0%)' }} exit={{ opacity: 0.999 }} transition={{ duration: 1.1, ease }}>
            <motion.div initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease }} className="hv-fill">
              <Picture l={l} eager sizes="(max-width: 900px) 100vw, 55vw" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <span className="hv-split-tag">ARTX · {pad(active)}</span>
      </div>
    </section>
  );
}

/* D — Temple arch: the photo sits inside an arched doorway, giant title behind it. */
export function HeroArch({ looks, active, setActive, onShop }) {
  const { go, bind } = useNav(looks.length, active, setActive);
  const l = looks[active];
  return (
    <section className="hv hv-arch" aria-roledescription="carousel" aria-label="Looks" {...bind}>
      <div className="hv-arch-back" aria-hidden="true" key={l.id}>
        <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>{l.title.split(' ')[0]}</motion.span>
        <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.1 }} className="o">{l.title.split(' ').slice(1).join(' ') || 'Look'}</motion.span>
      </div>
      <div className="hv-arch-door">
        <AnimatePresence initial={false}>
          <motion.div key={l.id} className="hv-fill" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }}
            exit={{ opacity: 0.999 }} transition={{ duration: 1.1, ease }}>
            <motion.div className="hv-fill" initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease }}>
              <Picture l={l} eager sizes="(max-width: 600px) 90vw, 40vw" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <button className="round hv-arch-side left" aria-label="Previous look" onClick={() => go(active - 1)}><Arrow dir="left" /></button>
      <button className="round dark hv-arch-side right" aria-label="Next look" onClick={() => go(active + 1)}><Arrow /></button>
      <div className="hv-arch-foot" key={`f-${l.id}`}>
        <motion.p dir="rtl" className="hv-arch-ar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>{l.ar}</motion.p>
        <motion.button className="btn-primary" onClick={onShop} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          Shop the look · {l.products.length} pieces
        </motion.button>
        <div className="hv-dots">
          {looks.map((t, i) => (
            <button key={t.id} onClick={() => go(i)} aria-label={`Look ${i + 1}`} className={i === active ? 'on' : ''}>
              {i === active && <motion.i layoutId="hv-dot" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

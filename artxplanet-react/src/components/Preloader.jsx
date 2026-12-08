import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const KEY = 'artx-seen';
const MIN = 900;   // ms, so the intro reads as intentional
const MAX = 2200;  // ms, never hold the visitor longer than this

// A short branded intro: shows once per visit, then lifts away like a curtain.
export default function Preloader() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem(KEY); } catch { return true; }
  });

  useEffect(() => {
    if (!show) return undefined;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    document.documentElement.classList.add('lock');
    const t0 = performance.now();
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      setTimeout(() => setShow(false), Math.max(0, MIN - (performance.now() - t0)));
    };
    if (document.readyState === 'complete') finish(); else window.addEventListener('load', finish, { once: true });
    const cap = setTimeout(finish, MAX);
    return () => { clearTimeout(cap); window.removeEventListener('load', finish); document.documentElement.classList.remove('lock'); };
  }, [show]);

  useEffect(() => { if (!show) document.documentElement.classList.remove('lock'); }, [show]);

  const word = 'ARTX PLANET'.split('');
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="preloader" role="status" aria-label="Loading ArtX Planet"
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] } }}>
          <motion.div className="pre-inner" exit={{ y: -60, opacity: 0, transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } }}>
            <motion.img src="/logo.webp" alt="" className="pre-logo"
              initial={{ opacity: 0, scale: 0.7, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
            <div className="pre-word" aria-hidden="true">
              {word.map((ch, i) => (
                <motion.span key={i} initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ delay: 0.15 + i * 0.035, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              ))}
            </div>
            <motion.p dir="rtl" className="pre-ar" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5 }}>حضارة مصرية ،، بلمسة عصرية</motion.p>
            <div className="pre-line"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: MIN / 1000, ease: [0.65, 0, 0.35, 1] }} /></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

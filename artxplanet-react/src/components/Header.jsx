import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../lib/cart.jsx';
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from './Icons.jsx';
import { collections } from '../data/looks.js';

const LOGO = '/logo.webp';

export default function Header() {
  const { count, setOpen, cartIconRef, bump } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => {
    const open = () => setSearch(true);
    window.addEventListener('artx:search', open);
    return () => window.removeEventListener('artx:search', open);
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const submit = (e) => { e.preventDefault(); setSearch(false); nav(`/shop?q=${encodeURIComponent(q)}`); };

  return (
    <motion.header className={`header${scrolled ? ' scrolled' : ''}`} initial={{ y: -90 }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
      <nav aria-label="Main" className="nav">
        <button className="icon-btn only-mobile" aria-label="Open menu" onClick={() => setMenu(true)}><MenuIcon /></button>
        <Link to="/shop" className={`nav-link nav-shop only-desktop${loc.pathname === '/shop' && !loc.search.includes('cat=') ? ' active' : ''}`}>Shop all</Link>
        {collections.slice(0, 5).map((c) => (
          <Link key={c.slug} to={`/shop?cat=${c.slug}`} className={`nav-link only-desktop${loc.pathname === '/shop' && new URLSearchParams(loc.search).get('cat') === c.slug ? ' active' : ''}`}>{c.label}</Link>
        ))}
      </nav>
      <Link to="/" className="logo" aria-label="ArtxPlanet home"><img src={LOGO} alt="ArtxPlanet" /></Link>
      <div className="header-actions">
        <button className="icon-btn" aria-label="Search" onClick={() => setSearch((s) => !s)}><SearchIcon /></button>
        <button ref={cartIconRef} data-cart-target="1" className="cart-btn" aria-label={`Open cart, ${count} items`} onClick={() => setOpen(true)}>
          <BagIcon />
          <span className="only-desktop">Cart</span>
          <motion.span key={bump} className="cart-count" initial={bump ? { scale: 1.8 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>{count}</motion.span>
        </button>
      </div>

      <AnimatePresence>
        {search && (
          <motion.form className="search-bar" onSubmit={submit} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <label className="sr" htmlFor="q">Search products</label>
            <input id="q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hoodies, Anubis, notebooks…" />
            <button className="pill dark" type="submit">Search</button>
          </motion.form>
        )}
      </AnimatePresence>

      {createPortal(
      <AnimatePresence>
        {menu && (
          <>
            <motion.button className="scrim" aria-label="Close menu" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="mobile-menu" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}>
              <button className="icon-btn" aria-label="Close menu" onClick={() => setMenu(false)}><CloseIcon /></button>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>
                <Link to="/shop" onClick={() => setMenu(false)} className="mobile-link strong">Shop all<span dir="rtl">كل المنتجات</span></Link>
              </motion.div>
              {collections.map((c, i) => (
                <motion.div key={c.slug} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                  <Link to={`/shop?cat=${c.slug}`} onClick={() => setMenu(false)} className="mobile-link">{c.label}<span dir="rtl">{c.ar}</span></Link>
                </motion.div>
              ))}
              <motion.div className="mobile-menu-foot" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <a href="https://wa.me/201018670417" target="_blank" rel="noopener noreferrer" className="pill dark">WhatsApp us</a>
              </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </motion.header>
  );
}

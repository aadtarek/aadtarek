import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { BagIcon, GridIcon, HomeIcon, SearchIcon } from './Icons.jsx';

// Mobile-only floating "liquid glass" dock. Hides while scrolling down, returns on scroll up.
export default function MobileDock() {
  const { count, setOpen, open, bump } = useCart();
  const loc = useLocation();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 8) { setHidden(y > last && y > 300); last = y; }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { if (bump) setHidden(false); }, [bump]);

  if (loc.pathname === '/checkout') return null;
  const active = open ? 'cart' : loc.pathname === '/' ? 'home' : loc.pathname.startsWith('/shop') ? 'shop' : '';
  const item = (id, label, icon, extra) => (
    <>
      {active === id && <motion.span layoutId="dock-blob" className="dock-blob" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
      <span className="dock-ico">{icon}{extra}</span>
      <span className="dock-label">{label}</span>
    </>
  );

  return (
    <motion.nav className="dock only-mobile-flex glass" aria-label="Quick links"
      initial={{ y: 120, opacity: 0 }} animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: hidden ? 0 : 0.05 }}>
      <Link to="/" className="dock-item">{item('home', 'Home', <HomeIcon />)}</Link>
      <Link to="/shop" className="dock-item">{item('shop', 'Shop', <GridIcon />)}</Link>
      <button className="dock-item" onClick={() => window.dispatchEvent(new Event('artx:search'))}>{item('search', 'Search', <SearchIcon />)}</button>
      <button className="dock-item" data-cart-target="2" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
        {item('cart', 'Cart', <BagIcon />, (
          <AnimatePresence>
            {count > 0 && <motion.b key={bump} className="dock-count" initial={{ scale: bump ? 1.9 : 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>{count}</motion.b>}
          </AnimatePresence>
        ))}
      </button>
    </motion.nav>
  );
}

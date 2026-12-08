import { Link } from 'react-router-dom';
import { collections } from '../data/looks.js';

const WA = import.meta.env.VITE_WHATSAPP;

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-word" aria-hidden="true">Artx Planet</p>
      <div className="footer-cols">
        <p dir="rtl" className="footer-ar">هوية مصرية تلبسها كل يوم.</p>
        <div>
          <p className="eyebrow light">Shop</p>
          {collections.map((c) => <Link key={c.slug} to={`/shop?cat=${c.slug}`}>{c.label}</Link>)}
        </div>
        <div>
          <p className="eyebrow light">Egyptian kings</p>
          {['anubis', 'horus', 'nefertiti', 'cleopatra', 'akhnaton', 'ramesses-ii', 'tut-ankh-amun', 'winged-isis'].map((k) => (
            <Link key={k} to={`/shop?cat=${k}-products`}>{k.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()).replace(/\b(Ii|Iii|Iv)\b/g, (r) => r.toUpperCase())}</Link>
          ))}
        </div>
        <div>
          <p className="eyebrow light">Help</p>
          <Link to="/checkout">Checkout</Link>
          {WA && <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">WhatsApp us</a>}
        </div>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} ArtxPlanet</p>
    </footer>
  );
}

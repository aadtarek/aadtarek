import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { collections } from '../data/looks.js';
import { Arrow } from './Icons.jsx';

// Public contact details, as shown on the live artxplanet.com footer.
const CONTACT = {
  whatsapp: 'https://wa.me/201018670417',
  phone: '+20 101 867 0417',
  tel: 'tel:+201018670417',
  email: 'artx199825@gmail.com',
  facebook: 'https://www.facebook.com/ArtxPlanett/',
};
const KINGS = [
  ['anubis', 'Anubis'], ['horus', 'Horus'], ['nefertiti', 'Nefertiti'], ['cleopatra', 'Cleopatra'],
  ['akhnaton', 'Akhnaton'], ['ramesses-ii', 'Ramesses II'], ['tut-ankh-amun', 'Tut Ankh Amun'], ['winged-isis', 'Winged Isis'],
];
const ease = [0.16, 1, 0.3, 1];
const col = { hidden: { opacity: 0, y: 30 }, show: (i) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease } }) };

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow" aria-hidden="true" />

      <motion.figure className="hona" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
        <motion.div className="hona-art" role="img" aria-label="هنا مصر .. هنا التاريخ"
          variants={{ hidden: { clipPath: 'inset(0 0 0 100%)', opacity: 0.2 }, show: { clipPath: 'inset(0 0 0 0%)', opacity: 1, transition: { duration: 1.8, ease } } }} />
        <motion.figcaption variants={{ hidden: { opacity: 0, letterSpacing: '0.6em' }, show: { opacity: 1, letterSpacing: '0.32em', transition: { delay: 1, duration: 1.2, ease } } }}>
          Here is Egypt · Here is history
        </motion.figcaption>
      </motion.figure>

      <motion.div className="footer-cta" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
        <div>
          <p className="eyebrow light">Questions, sizes, custom orders</p>
          <p className="footer-cta-title">Talk to us on WhatsApp</p>
        </div>
        <a className="footer-wa" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
          <span>Chat now</span><span className="footer-wa-ico"><Arrow /></span>
        </a>
      </motion.div>

      <motion.div className="footer-cols" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        <motion.div className="footer-brand" custom={0} variants={col}>
          <img src="/logo.webp" alt="ArtX Planet" className="footer-logo" />
          <p dir="rtl" className="footer-ar">حضارة مصرية ،، بلمسة عصرية</p>
          <p className="footer-note">Egyptian identity you can wear, carry and write on. Made in Egypt.</p>
        </motion.div>
        <motion.nav custom={1} variants={col} aria-label="Shop">
          <p className="eyebrow light">Shop</p>
          <Link to="/shop">Shop all</Link>
          {collections.map((c) => <Link key={c.slug} to={`/shop?cat=${c.slug}`}>{c.label}</Link>)}
        </motion.nav>
        <motion.nav custom={2} variants={col} aria-label="Egyptian kings">
          <p className="eyebrow light">Egyptian kings</p>
          {KINGS.map(([k, name]) => <Link key={k} to={`/shop?cat=${k}-products`}>{name}</Link>)}
        </motion.nav>
        <motion.div custom={3} variants={col}>
          <p className="eyebrow light">Contact</p>
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={CONTACT.tel} dir="ltr">{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
          <p className="footer-pay">Cash on delivery · All of Egypt</p>
        </motion.div>
      </motion.div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ArtX Planet · أرتكس بلانت</p>
        <button type="button" className="footer-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button>
      </div>
    </footer>
  );
}

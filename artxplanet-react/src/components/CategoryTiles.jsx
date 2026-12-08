import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { img } from '../lib/img.js';

// "Shop by category" tiles, same categories and order as the live homepage.
export default function CategoryTiles({ tiles }) {
  return (
    <section className="section tiles-section">
      <div className="section-head row">
        <div>
          <p className="eyebrow">Shop by category · <span dir="rtl">تسوق حسب القسم</span></p>
          <h2 className="display xl">Categories</h2>
        </div>
        <Link className="pill outline" to="/shop">Shop all →</Link>
      </div>
      <motion.div className="tiles" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}
        variants={{ show: { transition: { staggerChildren: 0.04 } } }}>
        {tiles.map((t) => (
          <motion.div key={t.slug} variants={{ hidden: { opacity: 0, y: 30, scale: 0.94 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } }}>
            <Link to={`/shop?cat=${t.slug}`} className="tile">
              <span className="tile-img"><img src={img(t.image, 256)} alt="" loading="lazy" decoding="async" /></span>
              <span className="tile-name">{t.name}</span>
              <span className="tile-count">{t.count} items</span>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

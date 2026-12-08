import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider.jsx';
import LookSection from '../components/LookSection.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { Marquee, reveal } from '../components/Overlays.jsx';
import { useProducts } from '../lib/products.jsx';
import { collections, looks } from '../data/looks.js';

export default function Home() {
  const { byId, inCategory } = useProducts();
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState(collections[0].slug);
  const lookRef = useRef(null);

  const lookProducts = useMemo(
    () => looks[active].products.map((id) => byId.get(id)).filter(Boolean),
    [active, byId],
  );
  const tabProducts = useMemo(() => inCategory(tab).filter((p) => p.is_in_stock).slice(0, 8), [tab, inCategory]);

  return (
    <main>
      <HeroSlider looks={looks} active={active} setActive={setActive}
        onShop={() => lookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />

      <LookSection ref={lookRef} look={looks[active]} products={lookProducts} />

      <Marquee items={['Premium Egyptian Cotton', 'قطن مصري عالي الجودة', 'Winter Melton Cotton', 'كوليكشن شتوي جديد']} />

      <motion.section className="section" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} variants={reveal}>
        <div className="section-head row">
          <motion.h2 className="display xl" variants={reveal}>{collections.find((c) => c.slug === tab)?.label}</motion.h2>
          <div className="chips" role="tablist" aria-label="Collections">
            {collections.map((c) => (
              <button key={c.slug} role="tab" aria-selected={tab === c.slug} className={`chip${tab === c.slug ? ' on' : ''}`} onClick={() => setTab(c.slug)}>
                {tab === c.slug && <motion.span layoutId="chip-bg" className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
        <ProductGrid products={tabProducts} gridKey={tab} />
        <div className="center"><Link className="pill outline big" to={`/shop?cat=${tab}`}>Shop all {collections.find((c) => c.slug === tab)?.label} →</Link></div>
      </motion.section>
    </main>
  );
}

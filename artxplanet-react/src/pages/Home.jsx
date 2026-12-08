import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import HeroSlider from '../components/HeroSlider.jsx';
import LookSection from '../components/LookSection.jsx';
import CategoryTiles from '../components/CategoryTiles.jsx';
import ProductRail from '../components/ProductRail.jsx';
import { Marquee } from '../components/Overlays.jsx';
import { useProducts } from '../lib/products.jsx';
import { looks } from '../data/looks.js';
import { categoryTiles, homeSections } from '../data/home.js';

const RAIL_MAX = 12;

export default function Home() {
  const { byId, bySlug } = useProducts();
  const [active, setActive] = useState(0);
  const lookRef = useRef(null);

  const lookProducts = useMemo(
    () => looks[active].products.map((id) => byId.get(id)).filter(Boolean),
    [active, byId],
  );
  const sections = useMemo(() => homeSections.map((s) => {
    const all = s.products.map((slug) => bySlug.get(slug)).filter(Boolean);
    return { ...s, all, shown: all.slice(0, RAIL_MAX) };
  }), [bySlug]);
  const rail = (id, extra) => {
    const s = sections.find((x) => x.id === id);
    return <ProductRail key={id} title={s.title} ar={s.ar} to={s.cat ? `/shop?cat=${s.cat}` : '/shop'} products={s.shown} total={s.all.length} {...extra} />;
  };

  return (
    <main>
      <HeroSlider looks={looks} active={active} setActive={setActive}
        onShop={() => lookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      <LookSection ref={lookRef} look={looks[active]} products={lookProducts} index={active} count={looks.length}
        onPrev={() => setActive((a) => (a - 1 + looks.length) % looks.length)}
        onNext={() => setActive((a) => (a + 1) % looks.length)} />

      <CategoryTiles tiles={categoryTiles} />

      <Marquee items={['Winter Melton Cotton', 'قطن ميلتون شتوي', 'Premium Egyptian Cotton', 'قطن مصري عالي الجودة']} />
      {rail('winter')}
      {rail('summer')}
      {rail('bags', { dark: true })}
      {rail('boxes')}
      {rail('office')}
      {rail('kids')}
      <Marquee items={['Best sellers', 'الأكثر مبيعاً', 'Egyptian identity', 'الهوية المصرية']} />
      {rail('best')}

      <section className="about-band">
        <motion.p className="eyebrow light" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Artx Planet · أرتكس بلانت</motion.p>
        <motion.h2 dir="rtl" className="about-ar" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>
          حضارة مصرية ،، بلمسة عصرية
        </motion.h2>
        <motion.p className="about-en" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.9 }}>
          Egyptian civilization, with a modern touch.
        </motion.p>
      </section>
    </main>
  );
}

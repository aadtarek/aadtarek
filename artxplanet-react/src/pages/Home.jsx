import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import HeroSlider from '../components/HeroSlider.jsx';
import { HeroFullSlide, HeroFullColumns, HeroFullZoom } from '../components/HeroVariants.jsx';
import { useSearchParams, Link } from 'react-router-dom';
import LookSection from '../components/LookSection.jsx';
import CategoryTiles from '../components/CategoryTiles.jsx';
import ProductRail from '../components/ProductRail.jsx';
import { Marquee } from '../components/Overlays.jsx';
import { useProducts } from '../lib/products.jsx';
import { looks } from '../data/looks.js';
import { categoryTiles, homeSections } from '../data/home.js';

const RAIL_MAX = 12;

// Hero design options: ?hero=a (film strip, current) | b | c | d (full-width sliders with different transitions).
const HEROES = { a: ['Film strip', HeroSlider], b: ['Full · Slide', HeroFullSlide], c: ['Full · Columns', HeroFullColumns], d: ['Full · Zoom', HeroFullZoom] };

export default function Home() {
  const { byId, bySlug } = useProducts();
  const [active, setActive] = useState(0);
  const [params] = useSearchParams();
  const pick = params.get('hero');
  const Hero = (HEROES[pick] || HEROES.a)[1];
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
      {pick && (
        <nav className="hv-switch glass" aria-label="Hero designs">
          {Object.entries(HEROES).map(([k, [name]]) => (
            <Link key={k} to={`/?hero=${k}`} className={k === pick ? 'on' : ''}>{k.toUpperCase()} · {name}</Link>
          ))}
        </nav>
      )}
      <Hero key={pick || 'a'} looks={looks} active={active} setActive={setActive}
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

    </main>
  );
}

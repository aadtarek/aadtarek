import { AnimatePresence, motion } from 'framer-motion';
import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products, gridKey }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={gridKey} className="grid grid-4" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.05 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }} variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </motion.div>
    </AnimatePresence>
  );
}

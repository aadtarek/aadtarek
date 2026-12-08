import { motion } from 'framer-motion';
import ProductCard from './ProductCard.jsx';

// Cards fade up in sequence. No exit animation: a quick filter change can never leave the grid blank.
export default function ProductGrid({ products, gridKey, cols = 4 }) {
  return (
    <motion.div key={gridKey} className={`grid grid-${cols}`} initial="hidden" animate="show"
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
    </motion.div>
  );
}

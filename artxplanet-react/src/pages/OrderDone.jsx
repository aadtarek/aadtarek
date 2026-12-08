import { motion } from 'framer-motion';
import { Link, useLocation, useParams } from 'react-router-dom';
import { money } from '../lib/format.js';

export default function OrderDone() {
  const { id } = useParams();
  const { state } = useLocation();
  return (
    <main className="section page-top center-col done">
      <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
        <motion.circle cx="48" cy="48" r="44" fill="none" stroke="#9c4a24" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
        <motion.path d="M30 50l12 12 24-26" fill="none" stroke="#1a1510" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
      </svg>
      <motion.h1 className="display xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
        Thank you{state?.name ? `, ${state.name}` : ''}!
      </motion.h1>
      <motion.p dir="rtl" className="panel-ar dark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>طلبك وصلنا، هنكلمك قريب</motion.p>
      <motion.p className="muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        Order <b>#{id}</b> is placed. You pay cash on delivery{state?.totals ? ` · ${money(state.totals.total_price, state.totals.currency_minor_unit)}` : ''}.
      </motion.p>
      <Link className="pill dark big" to="/shop">Keep shopping</Link>
    </main>
  );
}

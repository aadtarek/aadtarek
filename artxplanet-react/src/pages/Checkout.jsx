import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { money } from '../lib/format.js';
import { placeOrder, quoteShipping, selectShippingRate } from '../lib/wc.js';
import { img, srcSet } from '../lib/img.js';

// WooCommerce's own state codes for Egypt.
const STATES = [
  ['EGC', 'Cairo — القاهرة'], ['EGGZ', 'Giza — الجيزة'], ['EGALX', 'Alexandria — الإسكندرية'], ['EGKB', 'Qalyubia — القليوبية'],
  ['EGDK', 'Dakahlia — الدقهلية'], ['EGSHR', 'Sharqia — الشرقية'], ['EGGH', 'Gharbia — الغربية'], ['EGMNF', 'Monufia — المنوفية'],
  ['EGBH', 'Beheira — البحيرة'], ['EGKFS', 'Kafr El Sheikh — كفر الشيخ'], ['EGDT', 'Damietta — دمياط'], ['EGPTS', 'Port Said — بورسعيد'],
  ['EGIS', 'Ismailia — الإسماعيلية'], ['EGSUZ', 'Suez — السويس'], ['EGFYM', 'Faiyum — الفيوم'], ['EGBNS', 'Beni Suef — بني سويف'],
  ['EGMN', 'Minya — المنيا'], ['EGAST', 'Asyut — أسيوط'], ['EGSHG', 'Sohag — سوهاج'], ['EGKN', 'Qena — قنا'],
  ['EGLX', 'Luxor — الأقصر'], ['EGASN', 'Aswan — أسوان'], ['EGBA', 'Red Sea — البحر الأحمر'], ['EGWAD', 'New Valley — الوادي الجديد'],
  ['EGMT', 'Matrouh — مطروح'], ['EGSIN', 'North Sinai — شمال سيناء'], ['EGJS', 'South Sinai — جنوب سيناء'],
];

const empty = { first_name: '', last_name: '', phone: '', email: '', state: '', city: '', address_1: '', address_2: '' };

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const nav = useNavigate();
  const [f, setF] = useState(() => { try { return { ...empty, ...JSON.parse(localStorage.getItem('artx-address') || '{}') }; } catch { return empty; } });
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [fail, setFail] = useState('');
  const timer = useRef();

  const address = useMemo(() => ({ ...f, country: 'EG', postcode: '', company: '' }), [f]);
  const ready = f.state && f.city.trim() && f.address_1.trim();

  useEffect(() => {
    if (!ready || !items.length) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setQuoting(true); setFail('');
      try { setQuote(await quoteShipping(items, address)); } catch (e) { setFail(e.message); } finally { setQuoting(false); }
    }, 700);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.state, f.city, f.address_1, items]);

  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: '' })); };

  const validate = () => {
    const er = {};
    if (!f.first_name.trim()) er.first_name = 'Required';
    if (!f.last_name.trim()) er.last_name = 'Required';
    if (!/^01[0125]\d{8}$/.test(f.phone.replace(/\s|-/g, ''))) er.phone = 'Enter an 11-digit Egyptian mobile number';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email';
    if (!f.state) er.state = 'Choose your governorate';
    if (!f.city.trim()) er.city = 'Required';
    if (!f.address_1.trim()) er.address_1 = 'Required';
    setErrors(er);
    return !Object.keys(er).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) { document.querySelector('.field.err input, .field.err select')?.focus(); return; }
    setPlacing(true); setFail('');
    try {
      const clean = { ...address, phone: f.phone.replace(/\s|-/g, '') };
      try { localStorage.setItem('artx-address', JSON.stringify(f)); } catch { /* ignore */ }
      const order = await placeOrder(items, clean, note, quote?.payment_methods?.[0] || 'cod');
      const snapshot = { order, items, totals: quote?.totals, name: f.first_name };
      clear();
      nav(`/order/${order.order_id}`, { state: snapshot, replace: true });
    } catch (err) {
      setFail(err.message || 'Could not place the order. Please try again.');
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <main className="section page-top center-col">
        <h1 className="display xl">Your cart is empty</h1>
        <p dir="rtl" className="muted">السلة فاضية</p>
        <Link className="pill dark big" to="/shop">Start shopping</Link>
      </main>
    );
  }

  const rates = quote?.shipping_rates?.[0]?.shipping_rates || [];
  const unit = quote?.totals?.currency_minor_unit ?? 2;
  const shipping = quote ? Number(quote.totals.total_shipping) : null;
  const total = quote ? Number(quote.totals.total_price) : subtotal;

  return (
    <main className="section page-top">
      <motion.h1 className="display xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>Checkout</motion.h1>
      <form className="checkout" onSubmit={submit} noValidate>
        <motion.div className="co-form" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08 } } }}>
          <Step n="01" title="Contact" ar="بياناتك">
            <div className="fields two">
              <Field label="First name" error={errors.first_name}><input autoComplete="given-name" value={f.first_name} onChange={set('first_name')} /></Field>
              <Field label="Last name" error={errors.last_name}><input autoComplete="family-name" value={f.last_name} onChange={set('last_name')} /></Field>
              <Field label="Mobile number" error={errors.phone}><input type="tel" inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" value={f.phone} onChange={set('phone')} /></Field>
              <Field label="Email" error={errors.email}><input type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field>
            </div>
          </Step>
          <Step n="02" title="Delivery" ar="العنوان">
            <div className="fields two">
              <Field label="Governorate" error={errors.state}>
                <select value={f.state} onChange={set('state')} autoComplete="address-level1">
                  <option value="">Choose…</option>
                  {STATES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                </select>
              </Field>
              <Field label="City / area" error={errors.city}><input autoComplete="address-level2" value={f.city} onChange={set('city')} /></Field>
            </div>
            <Field label="Street address, building, floor" error={errors.address_1}><input autoComplete="address-line1" value={f.address_1} onChange={set('address_1')} /></Field>
            <Field label="Landmark (optional)"><input autoComplete="address-line2" value={f.address_2} onChange={set('address_2')} /></Field>
            <AnimatePresence>
              {rates.length > 1 && (
                <motion.div className="rates" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  {rates.map((r) => (
                    <label key={r.rate_id} className={`rate${r.selected ? ' on' : ''}`}>
                      <input type="radio" name="rate" checked={r.selected} onChange={async () => setQuote(await selectShippingRate(items, r.rate_id))} />
                      <span>{r.name}</span><b>{money(r.price, r.currency_minor_unit)}</b>
                    </label>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </Step>
          <Step n="03" title="Payment" ar="الدفع">
            <label className="rate on"><input type="radio" checked readOnly /><span>Cash on delivery</span><b dir="rtl">الدفع عند الاستلام</b></label>
            <Field label="Order notes (optional)"><textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          </Step>
        </motion.div>

        <motion.aside className="co-summary" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
          <h2 className="display sm">Your order</h2>
          <ul>
            {items.map((it, i) => (
              <motion.li key={it.wcId} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.06 }}>
                <span className="co-img"><img src={img(it.image, 256)} alt="" /><i>{it.qty}</i></span>
                <span className="co-name">{it.name}<small>{[it.colour, it.size].filter(Boolean).join(' · ')}</small></span>
                <b>{money(it.price * it.qty, it.unit)}</b>
              </motion.li>
            ))}
          </ul>
          <div className="co-lines">
            <p><span>Subtotal</span><b>{money(quote ? quote.totals.total_items : subtotal, unit)}</b></p>
            <p><span>Shipping</span><b>{quoting ? <span className="dots">Calculating</span> : shipping === null ? 'Add your address' : shipping === 0 ? 'Free' : money(shipping, unit)}</b></p>
            <p className="co-total"><span>Total</span><motion.b key={total} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{money(total, unit)}</motion.b></p>
          </div>
          <AnimatePresence>{fail && <motion.p className="co-fail" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{fail}</motion.p>}</AnimatePresence>
          <motion.button className="btn-primary" type="submit" disabled={placing} whileTap={{ scale: 0.98 }}>
            {placing ? <span className="spinner" aria-hidden="true" /> : null}{placing ? 'Placing your order…' : `Place order · ${money(total, unit)}`}
          </motion.button>
          <p className="muted small">Your order goes straight to ArtxPlanet. You pay in cash when it arrives.</p>
        </motion.aside>
      </form>
    </main>
  );
}

const stepV = { h: { opacity: 0, y: 30 }, s: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } };
function Step({ n, title, ar, children }) {
  return (
    <motion.fieldset className="step" variants={stepV}>
      <legend><span className="step-n">{n}</span>{title}<span dir="rtl" className="step-ar">{ar}</span></legend>
      {children}
    </motion.fieldset>
  );
}

function Field({ label, error, children }) {
  return (
    <label className={`field${error ? ' err' : ''}`}>
      <span>{label}</span>
      {children}
      <AnimatePresence>{error && <motion.em initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.em>}</AnimatePresence>
    </label>
  );
}

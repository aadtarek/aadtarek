import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'artx-cart-v1';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => Number.isSafeInteger(i.wcId) && i.qty > 0 && i.qty <= 20).slice(0, 50) : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [flights, setFlights] = useState([]);
  const [bump, setBump] = useState(0);
  const [toast, setToast] = useState(null);
  const cartIconRef = useRef(null);
  const toastTimer = useRef();

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ } }, [items]);

  const showToast = useCallback((t) => {
    setToast({ ...t, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const addItems = useCallback((list) => {
    setItems((prev) => {
      const next = [...prev];
      for (const it of list) {
        const i = next.findIndex((x) => x.wcId === it.wcId);
        if (i >= 0) next[i] = { ...next[i], qty: Math.min(20, next[i].qty + (it.qty || 1)) };
        else next.push({ ...it, qty: it.qty || 1 });
      }
      return next;
    });
  }, []);

  // Adds with the "fly to cart" animation from the given image element.
  const add = useCallback((list, fromEl) => {
    const arr = Array.isArray(list) ? list : [list];
    // Fly to the most visible cart button: the mobile dock first, else the header.
    const cands = [...document.querySelectorAll('[data-cart-target]')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && getComputedStyle(el).visibility !== 'hidden'; })
      .sort((a, b) => Number(b.dataset.cartTarget) - Number(a.dataset.cartTarget));
    const target = (cands[0] || cartIconRef.current)?.getBoundingClientRect();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (fromEl && target && !reduce) {
      const from = fromEl.getBoundingClientRect();
      const id = Math.random().toString(36).slice(2);
      setFlights((f) => [...f, { id, src: arr[0].image, from, to: target, count: arr.length }]);
      setTimeout(() => {
        setFlights((f) => f.filter((x) => x.id !== id));
        addItems(arr);
        setBump((b) => b + 1);
        // The cart opens by itself once the product lands in it.
        setTimeout(() => setOpen(true), 260);
      }, 850);
    } else {
      addItems(arr);
      setBump((b) => b + 1);
      setOpen(true);
    }
  }, [addItems]);

  // "Buy now": puts the piece in the cart without the animation; the caller goes to checkout.
  const buyNow = useCallback((list) => {
    addItems(Array.isArray(list) ? list : [list]);
    setBump((b) => b + 1);
  }, [addItems]);

  const setQty = useCallback((wcId, qty) => {
    setItems((prev) => prev.map((i) => (i.wcId === wcId ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)));
  }, []);
  const remove = useCallback((wcId) => setItems((prev) => prev.filter((i) => i.wcId !== wcId)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.qty * Number(i.price), 0);
    return { items, count, subtotal, add, buyNow, setQty, remove, clear, open, setOpen, flights, bump, cartIconRef, toast };
  }, [items, add, buyNow, setQty, remove, clear, open, flights, bump, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);

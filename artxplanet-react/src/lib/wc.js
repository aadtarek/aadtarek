// WooCommerce Store API client. Public endpoints only: no API keys in the browser.
const BASE = (import.meta.env.VITE_WC_URL || 'https://artxplanet.com').replace(/\/$/, '');
const API = `${BASE}/wp-json/wc/store/v1`;
const TOKEN_KEY = 'artx-cart-token';

export const storeUrl = BASE;

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Cart-Token'] = token;
  const res = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const newToken = res.headers.get('Cart-Token');
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(cleanMessage(data?.message) || `Request failed (${res.status})`);
    err.code = data?.code;
    throw err;
  }
  return { data, token: newToken, headers: res.headers };
}

export function cleanMessage(msg) {
  if (!msg) return '';
  const el = document.createElement('div');
  el.innerHTML = msg;
  return el.textContent.trim();
}

export async function fetchAllProducts() {
  const first = await request('/products?per_page=100&page=1');
  const pages = Number(first.headers.get('X-WP-TotalPages') || 1);
  let all = first.data;
  for (let p = 2; p <= pages; p++) {
    const next = await request(`/products?per_page=100&page=${p}`);
    all = all.concat(next.data);
  }
  return all;
}

const variationCache = new Map();
export function fetchVariation(id) {
  if (!variationCache.has(id)) {
    variationCache.set(id, request(`/products/${id}`).then((r) => r.data).catch((e) => { variationCache.delete(id); throw e; }));
  }
  return variationCache.get(id);
}

// ---- Checkout: rebuild the local cart inside WooCommerce, then place the order ----
let syncedSignature = null;

function signature(items) {
  return items.map((i) => `${i.wcId}x${i.qty}`).join('|');
}

async function freshToken() {
  const r = await request('/cart');
  sessionStorage.setItem(TOKEN_KEY, r.token);
  return r.token;
}

export async function syncServerCart(items) {
  let token = sessionStorage.getItem(TOKEN_KEY);
  const sig = signature(items);
  if (token && syncedSignature === sig) return token;
  token = await freshToken();
  for (const item of items) {
    await request('/cart/add-item', { method: 'POST', token, body: { id: item.wcId, quantity: item.qty } });
  }
  syncedSignature = sig;
  return token;
}

export async function quoteShipping(items, address) {
  const token = await syncServerCart(items);
  const r = await request('/cart/update-customer', {
    method: 'POST', token,
    body: { billing_address: address, shipping_address: shippingFrom(address) },
  });
  return r.data; // full cart: totals, shipping_rates, payment_methods
}

export async function selectShippingRate(items, rateId) {
  const token = await syncServerCart(items);
  const r = await request('/cart/select-shipping-rate', { method: 'POST', token, body: { package_id: 0, rate_id: rateId } });
  return r.data;
}

export async function placeOrder(items, address, note, paymentMethod = 'cod') {
  const token = await syncServerCart(items);
  const r = await request('/checkout', {
    method: 'POST', token,
    body: {
      billing_address: address,
      shipping_address: shippingFrom(address),
      customer_note: note || '',
      payment_method: paymentMethod,
    },
  });
  sessionStorage.removeItem(TOKEN_KEY);
  syncedSignature = null;
  return r.data; // { order_id, status, order_key, payment_result }
}

function shippingFrom(a) {
  const { email, ...rest } = a; // shipping address has no email
  return rest;
}

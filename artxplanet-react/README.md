# ArtX Planet — React storefront (Vite)

A headless storefront for artxplanet.com. It reads products live from WooCommerce
(Store API) and places real Cash-on-Delivery orders back into WordPress, so all
products, stock, orders and customers stay in WooCommerce. Nothing is migrated or lost.

## Run locally
```
npm install
npm run dev
```

## Deploy on Vercel
1. Push this folder to GitHub (or drag the folder into Vercel).
2. Vercel → Add New Project → import the repo.
   - Framework: **Vite**
   - Root directory: `artxplanet-react` (if it sits inside a bigger repo)
   - Build command `npm run build`, output `dist` (the defaults)
3. Environment variable: `VITE_WC_URL = https://artxplanet.com`
4. Deploy. `vercel.json` already handles page refreshes on routes like /shop and /product/...

## النشر على Vercel (بالعربي)
1. ارفع الفولدر على GitHub أو اسحبه في Vercel.
2. Add New Project → اختار الريبو → Framework: Vite → Root: `artxplanet-react`.
3. ضيف متغير `VITE_WC_URL` وقيمته `https://artxplanet.com`.
4. Deploy. الطلبات هتنزل في WooCommerce عادي (الدفع عند الاستلام).

## Notes
- Hero looks: `src/data/looks.js` (photo URL + product ids per look).
- Payment: COD only (what the store has enabled). Shipping rates come from WooCommerce.
- `src/data/products.snapshot.json` is an offline fallback; live data replaces it on load.
- Place one real test order after deploying, then cancel it in WooCommerce.

## Images
`npm run images` downloads the store's product, hero and category images and saves compressed
WebP copies in `public/img` (with `src/data/imgmap.json`). Run it after adding products or
changing hero photos, then redeploy. Images not in that set still load, through Vercel Image Optimization.

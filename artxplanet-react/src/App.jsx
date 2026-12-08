import { useEffect } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import { FlyLayer, Toast } from './components/Overlays.jsx';
import Preloader from './components/Preloader.jsx';
import MobileDock from './components/MobileDock.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderDone from './pages/OrderDone.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      {/* Fade each page in; no exit animation, so a fast tap can never leave the page blank. */}
      <motion.div id="main" key={loc.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        <ErrorBoundary resetKey={loc.pathname + loc.search}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<OrderDone />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </motion.div>
      <Footer />
      <CartDrawer />
      <FlyLayer />
      <Toast />
      <MobileDock />
      <Preloader />
    </MotionConfig>
  );
}

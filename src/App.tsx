/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartDrawer, type DrawerStep } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { FlyingOrderOverlay, type FlyingOrderItem } from './components/FlyingOrderOverlay';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { OrderPopupModal } from './components/OrderPopupModal';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SearchModal } from './components/SearchModal';
import { SeoHead } from './components/SeoHead';
import { SizeGuideModal } from './components/SizeGuideModal';
import { VirtualShowroomSection } from './components/VirtualShowroomSection';
import { WishlistDrawer } from './components/WishlistDrawer';
import { DELIVERY_FEES, PRODUCTS, buildWhatsAppOrderUrl } from './data/products';
import { buildCategories, fetchLiveCatalog } from './services/googleSheets';
import { generateOrderId, storeRepository } from './services/storage';
import type {
  CartItem,
  CategoryId,
  CodCustomerInfo,
  CodOrder,
  DeliveryArea,
  Product,
  SizeOption,
} from './types/store';

const THEME_STORAGE_KEY = 'mf_theme_v1';

interface PendingLanding {
  product: Product;
  size: SizeOption;
  quantity: number;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(() => storeRepository.getCart());
  const [orders, setOrders] = useState<CodOrder[]>(() => storeRepository.getOrders());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => storeRepository.getWishlist());
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [showNewOnly, setShowNewOnly] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewOrigin, setQuickViewOrigin] = useState<{ x: number; y: number } | null>(null);
  const [orderPopupState, setOrderPopupState] = useState<{
    product: Product;
    size: SizeOption;
  } | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartStep, setCartStep] = useState<DrawerStep>('bag');
  const [checkoutArea, setCheckoutArea] = useState<DeliveryArea>('dhaka');
  const [confirmedOrder, setConfirmedOrder] = useState<CodOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [flyingItems, setFlyingItems] = useState<FlyingOrderItem[]>([]);
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const bagButtonRef = useRef<HTMLButtonElement>(null);
  const pendingLandingsRef = useRef<Map<string, PendingLanding>>(new Map());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    storeRepository.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    storeRepository.saveWishlist(wishlistIds);
  }, [wishlistIds]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveCatalog(controller.signal)
      .then((result) => {
        setProducts(result.products);
        setIsLoadingCatalog(false);
      })
      .catch(() => {
        setIsLoadingCatalog(false);
      });
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => buildCategories(products), [products]);

  useEffect(() => {
    if (activeCategory !== 'all' && !categories.some((c) => c.id === activeCategory)) {
      setActiveCategory('all');
    }
  }, [activeCategory, categories]);

  const featuredProducts = useMemo(() => {
    const marked = products.filter((p) => p.featured);
    return marked.length > 0 ? marked : products.slice(0, 4);
  }, [products]);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  );

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const commitAddToCart = useCallback(
    (product: Product, size: SizeOption, quantity = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((item) => item.productId === product.id && item.size === size);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            categoryLabel: product.categoryLabel,
            size,
            unitPrice: product.price,
            quantity,
            image: product.image,
            plateVariant: product.plateVariant,
          },
        ];
      });
    },
    [],
  );

  const launchFlyToBag = useCallback(
    (product: Product, size: SizeOption, quantity: number, sourceRect?: DOMRect | null) => {
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const targetRect = bagButtonRef.current?.getBoundingClientRect();

      if (reducedMotion || !targetRect) {
        commitAddToCart(product, size, quantity);
        setBagPulseKey((k) => k + 1);
        showToast(`ব্যাগে যুক্ত হয়েছে: ${product.name} (${size}) × ${quantity}`);
        return;
      }

      const id = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const startX = sourceRect
        ? sourceRect.left + sourceRect.width / 2
        : window.innerWidth / 2;
      const startY = sourceRect
        ? sourceRect.top + sourceRect.height / 2
        : window.innerHeight / 2;

      pendingLandingsRef.current.set(id, { product, size, quantity });
      setFlyingItems((prev) => [
        ...prev,
        {
          id,
          name: product.name,
          image: product.image,
          plateVariant: product.plateVariant,
          startX,
          startY,
          endX: targetRect.left + targetRect.width / 2,
          endY: targetRect.top + targetRect.height / 2,
        },
      ]);
    },
    [commitAddToCart, showToast],
  );

  const handleFlyComplete = useCallback(
    (id: string) => {
      setFlyingItems((prev) => prev.filter((item) => item.id !== id));
      const pending = pendingLandingsRef.current.get(id);
      if (pending) {
        pendingLandingsRef.current.delete(id);
        commitAddToCart(pending.product, pending.size, pending.quantity);
        setBagPulseKey((k) => k + 1);
        showToast(
          `ব্যাগে যুক্ত হয়েছে: ${pending.product.name} (${pending.size}) × ${pending.quantity}`,
        );
      }
    },
    [commitAddToCart, showToast],
  );

  const handleOpenOrderPage = useCallback(
    (product: Product, size: SizeOption) => {
      if (!product.inStock) {
        showToast('এই পণ্যটির স্টক বর্তমানে শেষ');
        return;
      }
      commitAddToCart(product, size, 1);
      setCartStep('checkout');
      setIsCartOpen(true);
    },
    [commitAddToCart, showToast],
  );

  const handlePopupConfirmToBag = useCallback(
    (product: Product, size: SizeOption, quantity: number, sourceRect: DOMRect | null) => {
      if (!product.inStock) return;
      setOrderPopupState(null);
      launchFlyToBag(product, size, quantity, sourceRect);
    },
    [launchFlyToBag],
  );

  const handlePopupDirectCheckout = useCallback(
    (product: Product, size: SizeOption, quantity: number, area: DeliveryArea) => {
      if (!product.inStock) return;
      setOrderPopupState(null);
      commitAddToCart(product, size, quantity);
      setBagPulseKey((k) => k + 1);
      setCheckoutArea(area);
      setCartStep('checkout');
      setIsCartOpen(true);
    },
    [commitAddToCart],
  );

  const handleQuickViewAddToCart = useCallback(
    (product: Product, size: SizeOption, sourceRect?: DOMRect | null) => {
      if (!product.inStock) return;
      setQuickViewProduct(null);
      launchFlyToBag(product, size, 1, sourceRect);
    },
    [launchFlyToBag],
  );

  const handleOrderNow = useCallback(
    (product: Product, size: SizeOption) => {
      if (!product.inStock) return;
      setQuickViewProduct(null);
      commitAddToCart(product, size, 1);
      setBagPulseKey((k) => k + 1);
      setCartStep('checkout');
      setIsCartOpen(true);
    },
    [commitAddToCart],
  );

  const handleUpdateQty = useCallback((productId: string, size: SizeOption, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveCartItem = useCallback((productId: string, size: SizeOption) => {
    setCart((prev) => prev.filter((item) => !(item.productId === productId && item.size === size)));
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'পছন্দের তালিকা থেকে সরানো হয়েছে' : 'পছন্দের তালিকায় যুক্ত হয়েছে');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast],
  );

  const handleSubmitCodOrder = useCallback(
    async (customer: CodCustomerInfo) => {
      if (cart.length === 0) return;

      const cleanName = customer.fullName.trim();
      const cleanPhone = customer.phone.replace(/[০-৯]/g, (d) =>
        String('০১২৩৪৫৬৭৮৯'.indexOf(d)),
      ).replace(/[\s\-()]/g, '');
      const cleanAddress = customer.address.trim();

      if (
        cleanName.length < 2 ||
        !/^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone) ||
        cleanAddress.length < 4
      ) {
        throw new Error('নাম, মোবাইল নম্বর এবং ঠিকানা লেখা বাধ্যতামূলক।');
      }

      const validatedCustomer: CodCustomerInfo = {
        ...customer,
        fullName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
      };

      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const deliveryCharge = DELIVERY_FEES[validatedCustomer.deliveryArea].fee;

      const order: CodOrder = {
        orderId: generateOrderId(),
        createdAt: new Date().toISOString(),
        customer: validatedCustomer,
        items: cart,
        subtotal,
        deliveryCharge,
        totalAmount: subtotal + deliveryCharge,
        paymentMethod: 'COD',
        status: 'pending_confirmation',
      };

      storeRepository.saveOrder(order);
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      setCartStep('orders');
      setBagPulseKey((k) => k + 1);
      setConfirmedOrder(order);

      try {
        const waLink = document.createElement('a');
        waLink.href = buildWhatsAppOrderUrl(order);
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        document.body.appendChild(waLink);
        waLink.click();
        document.body.removeChild(waLink);
      } catch {
        // Confirmation modal provides a direct WhatsApp link button as fallback
      }
    },
    [cart],
  );

  const handleDeleteOrder = useCallback(
    (orderId: string) => {
      const updated = storeRepository.removeOrder(orderId);
      setOrders(updated);
      showToast('অর্ডারটি তালিকা থেকে মুছে ফেলা হয়েছে');
    },
    [showToast],
  );

  const handleOpenQuickView = useCallback((product: Product, originRect?: DOMRect | null) => {
    if (originRect && typeof window !== 'undefined') {
      setQuickViewOrigin({
        x: originRect.left + originRect.width / 2,
        y: originRect.top + originRect.height / 2,
      });
    } else {
      setQuickViewOrigin(null);
    }
    setQuickViewProduct(product);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] transition-colors duration-300 dark:bg-[#060B19] dark:text-[#E2E8F0]">
        <SeoHead products={products} />
        <ScrollProgressBar />

        <div className="flex min-h-8 items-center justify-center border-b border-slate-200/80 bg-[#0B1630] px-3 py-1 text-center text-[11px] font-medium text-slate-100 dark:border-white/10 dark:bg-[#040914] sm:text-xs">
          ঈশ্বরগঞ্জের ভেতরে ৳80 ডেলিভারি · হাতে পেয়ে দেখে টাকা দিন · ৭ দিনে সাইজ বদল
        </div>

        <Navbar
          categories={categories}
          products={products}
          cartCount={cartCount}
          ordersCount={orders.length}
          wishlistCount={wishlistIds.length}
          theme={theme}
          bagButtonRef={bagButtonRef}
          bagPulseKey={bagPulseKey}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenWishlist={() => setIsWishlistOpen(true)}
          onOpenCart={() => {
            setCartStep(cartCount > 0 ? 'bag' : orders.length > 0 ? 'orders' : 'bag');
            setIsCartOpen(true);
          }}
          onJumpCategory={(cat) => {
            setShowNewOnly(false);
            setActiveCategory(cat);
          }}
          onSelectProduct={handleOpenQuickView}
        />

        <main>
          <HeroSection
            featuredProducts={featuredProducts}
            onExplore={() => {
              setShowNewOnly(false);
              setActiveCategory('all');
              scrollToSection('collection');
            }}
            onNewArrivals={() => {
              setActiveCategory('all');
              setShowNewOnly(true);
              scrollToSection('collection');
            }}
            onQuickViewProduct={setQuickViewProduct}
          />

          <CatalogSection
            products={products}
            categories={categories}
            activeCategory={activeCategory}
            showNewOnly={showNewOnly}
            isLoading={isLoadingCatalog}
            wishlistIds={wishlistIds}
            onSelectCategory={setActiveCategory}
            onClearNewOnly={() => setShowNewOnly(false)}
            onToggleWishlist={handleToggleWishlist}
            onQuickView={handleOpenQuickView}
            onOrderClick={handleOpenOrderPage}
            onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          />

          <VirtualShowroomSection
            products={products}
            onInspectProduct={setQuickViewProduct}
          />
        </main>

        <Footer
          onJumpCollection={() => scrollToSection('collection')}
          onJumpShowroom={() => scrollToSection('showroom')}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        />

        {/* Animated Order Popup (asks size, qty, zone before flying into Bag icon) */}
        <OrderPopupModal
          product={orderPopupState?.product ?? null}
          initialSize={orderPopupState?.size ?? null}
          onClose={() => setOrderPopupState(null)}
          onConfirmToBag={handlePopupConfirmToBag}
          onDirectCheckout={handlePopupDirectCheckout}
        />

        <ProductQuickViewModal
          product={quickViewProduct}
          originPoint={quickViewOrigin}
          isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
          onClose={() => setQuickViewProduct(null)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleQuickViewAddToCart}
          onOrderNow={handleOrderNow}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        />

        <SizeGuideModal
          isOpen={isSizeGuideOpen}
          onClose={() => setIsSizeGuideOpen(false)}
        />

        <SearchModal
          isOpen={isSearchOpen}
          products={products}
          categories={categories}
          onClose={() => setIsSearchOpen(false)}
          onSelectProduct={setQuickViewProduct}
          onSelectCategory={(cat) => {
            setShowNewOnly(false);
            setActiveCategory(cat);
          }}
        />

        <WishlistDrawer
          isOpen={isWishlistOpen}
          items={wishlistProducts}
          onClose={() => setIsWishlistOpen(false)}
          onRemove={handleToggleWishlist}
          onQuickView={setQuickViewProduct}
          onMoveToCart={(product, size) => {
            if (!product.inStock) return;
            setIsWishlistOpen(false);
            handleOpenOrderPage(product, size);
          }}
        />

        <CartDrawer
          isOpen={isCartOpen}
          initialStep={cartStep}
          initialArea={checkoutArea}
          items={cart}
          orders={orders}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onSubmitOrder={handleSubmitCodOrder}
          onViewOrder={(order) => {
            setIsCartOpen(false);
            setConfirmedOrder(order);
          }}
          onDeleteOrder={handleDeleteOrder}
        />

        <OrderConfirmationModal
          order={confirmedOrder}
          onClose={() => setConfirmedOrder(null)}
        />

        {/* Curved Fly-to-Bag Animation Layer */}
        <FlyingOrderOverlay items={flyingItems} onComplete={handleFlyComplete} />

        <FloatingWhatsAppButton />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 inline-flex items-center gap-2 rounded-xl border border-[#0052CC]/35 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[0_14px_36px_-10px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-[#00A3FF]/40 dark:bg-[#070D1D]/92 dark:text-white dark:shadow-[0_14px_40px_-10px_rgba(0,0,0,0.85)] whitespace-nowrap"
              role="status"
            >
              <Check className="h-4 w-4 text-[#0052CC] dark:text-[#00A3FF]" />
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

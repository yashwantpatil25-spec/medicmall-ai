import { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MenuDrawer } from './components/MenuDrawer';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { getCategoryBySlug } from './data/categories';
import { getPharmacyById } from './data/pharmacies';
import { getPharmacyProductById } from './data/pharmacyProducts';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CategoryPage } from './pages/CategoryPage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { MedicineDetailPage } from './pages/MedicineDetailPage';
import { PharmacyPage } from './pages/PharmacyPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartItem, ViewRoute } from './types';

const CART_STORAGE_KEY = 'medicmall_cart_v1';

function parseHashRoute(): ViewRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'home' };

  const [section, slug] = raw.split('/');
  if (section === 'category' && slug && getCategoryBySlug(slug)) {
    return { page: 'category', categorySlug: slug };
  }
  if (section === 'pharmacy' && slug && getPharmacyById(slug)) {
    return { page: 'pharmacy', pharmacyId: slug };
  }
  if (section === 'medicine' && slug) {
    return { page: 'medicine', medicineId: slug };
  }
  if (section === 'compare') {
    return { page: 'compare', medicineId: slug || undefined };
  }
  if (section === 'product' && slug && getPharmacyProductById(slug)) {
    return { page: 'product', productId: slug };
  }
  if (section === 'cart') {
    return { page: 'cart' };
  }
  if (section === 'admin') {
    return { page: 'admin' };
  }
  return { page: 'home' };
}

function routeToHash(route: ViewRoute): string {
  switch (route.page) {
    case 'category':
      return `#/category/${route.categorySlug}`;
    case 'pharmacy':
      return `#/pharmacy/${route.pharmacyId}`;
    case 'medicine':
      return `#/medicine/${route.medicineId}`;
    case 'compare':
      return route.medicineId ? `#/compare/${route.medicineId}` : '#/compare';
    case 'product':
      return `#/product/${route.productId}`;
    case 'cart':
      return '#/cart';
    case 'admin':
      return '#/admin';
    default:
      return '#/';
  }
}

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem => {
      if (
        !item ||
        typeof item.pharmacyId !== 'string' ||
        typeof item.medicineId !== 'string' ||
        typeof item.quantity !== 'number' ||
        item.quantity <= 0 ||
        !getPharmacyById(item.pharmacyId)
      ) {
        return false;
      }
      const itemType = item.itemType === 'product' ? 'product' : 'medicine';
      if (itemType === 'product') {
        return Boolean(getPharmacyProductById(item.medicineId));
      }
      return true;
    });
  } catch {
    return [];
  }
}

function AppShell() {
  const { getMedicine } = useCatalog();
  const [route, setRoute] = useState<ViewRoute>(() => parseHashRoute());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadCart());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [cartItems]);

  const navigate = useCallback((next: ViewRoute) => {
    setRoute(next);
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const jumpToPharmacies = useCallback(() => {
    if (route.page !== 'home') {
      navigate({ page: 'home' });
      window.setTimeout(() => {
        document.getElementById('pharmacies')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('pharmacies')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [navigate, route.page]);

  const handleAddToCart = useCallback(
    (
      pharmacyId: string,
      medicineId: string,
      itemType: 'medicine' | 'product' = 'medicine'
    ) => {
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.pharmacyId === pharmacyId &&
            item.medicineId === medicineId &&
            (item.itemType ?? 'medicine') === itemType
        );
        if (idx === -1) {
          return [...prev, { pharmacyId, medicineId, itemType, quantity: 1 }];
        }
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      });
    },
    []
  );

  const handleUpdateQuantity = useCallback(
    (
      pharmacyId: string,
      medicineId: string,
      delta: number,
      itemType: 'medicine' | 'product' = 'medicine'
    ) => {
      setCartItems((prev) =>
        prev
          .map((item) =>
            item.pharmacyId === pharmacyId &&
            item.medicineId === medicineId &&
            (item.itemType ?? 'medicine') === itemType
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback(
    (
      pharmacyId: string,
      medicineId: string,
      itemType: 'medicine' | 'product' = 'medicine'
    ) => {
      setCartItems((prev) =>
        prev.filter(
          (item) =>
            !(
              item.pharmacyId === pharmacyId &&
              item.medicineId === medicineId &&
              (item.itemType ?? 'medicine') === itemType
            )
        )
      );
    },
    []
  );

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const activePharmacy =
    route.page === 'pharmacy' ? getPharmacyById(route.pharmacyId) : undefined;
  const activeMedicine =
    route.page === 'medicine' ? getMedicine(route.medicineId) : undefined;
  const activeProduct =
    route.page === 'product' ? getPharmacyProductById(route.productId) : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F9FF] text-[#13263E]">
      <Header
        route={route}
        cartCount={cartCount}
        onNavigateHome={() => navigate({ page: 'home' })}
        onSelectCategories={() => navigate({ page: 'category', categorySlug: 'pain-relief' })}
        onSelectCompare={() => navigate({ page: 'compare' })}
        onJumpToPharmacies={jumpToPharmacies}
        onSelectAdmin={() => navigate({ page: 'admin' })}
        onOpenCart={() => navigate({ page: 'cart' })}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <main className="flex-1">
        {route.page === 'category' ? (
          <CategoryPage
            categorySlug={route.categorySlug}
            onBackHome={() => navigate({ page: 'home' })}
            onSelectCategory={(categorySlug) => navigate({ page: 'category', categorySlug })}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
            onComparePrices={(medicineId) => navigate({ page: 'compare', medicineId })}
          />
        ) : route.page === 'pharmacy' && activePharmacy ? (
          <PharmacyPage
            pharmacy={activePharmacy}
            cartItems={cartItems}
            onBackHome={() => navigate({ page: 'home' })}
            onAddToCart={handleAddToCart}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
            onSelectProduct={(productId) => navigate({ page: 'product', productId })}
            onOpenCart={() => navigate({ page: 'cart' })}
          />
        ) : route.page === 'medicine' && activeMedicine ? (
          <MedicineDetailPage
            medicine={activeMedicine}
            cartItems={cartItems}
            onBackHome={() => navigate({ page: 'home' })}
            onSelectCategory={(categorySlug) => navigate({ page: 'category', categorySlug })}
            onSelectPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
            onComparePrices={(medicineId) => navigate({ page: 'compare', medicineId })}
            onAddToCart={handleAddToCart}
          />
        ) : route.page === 'compare' ? (
          <ComparePage
            initialMedicineId={route.medicineId}
            cartItems={cartItems}
            onBackHome={() => navigate({ page: 'home' })}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
            onSelectPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
            onAddToCart={handleAddToCart}
          />
        ) : route.page === 'product' && activeProduct ? (
          <ProductDetailPage
            product={activeProduct}
            cartItems={cartItems}
            onBackPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
            onAddToCart={handleAddToCart}
          />
        ) : route.page === 'cart' ? (
          <CartPage
            cartItems={cartItems}
            onBackHome={() => navigate({ page: 'home' })}
            onSelectPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
            onSelectProduct={(productId) => navigate({ page: 'product', productId })}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        ) : route.page === 'admin' ? (
          <AdminPage
            onBackHome={() => navigate({ page: 'home' })}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
          />
        ) : (
          <HomePage
            onSelectPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
            onSelectMedicine={(medicineId) => navigate({ page: 'medicine', medicineId })}
            onSelectCategory={(categorySlug) => navigate({ page: 'category', categorySlug })}
            onComparePrices={(medicineId) => navigate({ page: 'compare', medicineId })}
            onSelectProduct={(productId) => navigate({ page: 'product', productId })}
          />
        )}
      </main>

      <Footer
        onNavigateHome={() => navigate({ page: 'home' })}
        onSelectCategories={() => navigate({ page: 'category', categorySlug: 'pain-relief' })}
        onSelectCompare={() => navigate({ page: 'compare' })}
        onJumpToPharmacies={jumpToPharmacies}
        onSelectAdmin={() => navigate({ page: 'admin' })}
        onOpenCart={() => navigate({ page: 'cart' })}
      />

      <MenuDrawer
        open={menuOpen}
        cartCount={cartCount}
        onClose={() => setMenuOpen(false)}
        onSelectHome={() => navigate({ page: 'home' })}
        onSelectCart={() => navigate({ page: 'cart' })}
        onSelectCompare={() => navigate({ page: 'compare' })}
        onSelectAdmin={() => navigate({ page: 'admin' })}
        onSelectCategory={(categorySlug) => navigate({ page: 'category', categorySlug })}
        onSelectPharmacy={(pharmacyId) => navigate({ page: 'pharmacy', pharmacyId })}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <AppShell />
      </CatalogProvider>
    </AuthProvider>
  );
}

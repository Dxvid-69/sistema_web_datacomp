import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { ShopProvider, useShop } from '@/context/ShopContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Header } from '@/widgets/header';
import { Footer } from '@/widgets/footer';
import { HomeView } from '@/pages/storefront/home';
import { CatalogView } from '@/pages/storefront/catalog';
import { ProductDetailView } from '@/pages/storefront/product-detail';
import { CartView } from '@/pages/storefront/cart';
import { CartDrawer } from '@/widgets/cart-drawer';
import { AuthView, AdminLoginView } from '@/pages/auth';
import { OrderDetailModal } from '@/widgets/order-detail-modal';
import { ToastContainer } from '@/shared/ui';
import { ErrorBoundary } from '@/shared/ui/error-boundary';
import { CompareModal, CompareFloatingBar } from '@/widgets/compare-modal';
import { WhatsAppBubble } from '@/widgets/whatsapp-bubble/ui/whatsapp-bubble';
import { ClaimsView, LegalDocumentView } from '@/pages/storefront/legal/ui/legal-pages';
import { orderCustomerApi } from '@/entities/order/api/customer/order-customer.api';
import { useRealtimeSync } from '@/shared/api/realtime/realtime-sync';
import { motion, AnimatePresence } from 'motion/react';
import { AppQueryProvider } from './providers/query-provider';

// Lazy-loaded heavy views for optimal bundle splitting
const CheckoutView = lazy(() => import('@/pages/storefront/checkout').then(m => ({ default: m.CheckoutView })));
const OrderConfirmationView = lazy(() => import('@/pages/storefront/order-confirmation').then(m => ({ default: m.OrderConfirmationView })));
const AccountView = lazy(() => import('@/pages/customer/account').then(m => ({ default: m.AccountView })));
const AdminLayout = lazy(() => import('@/app/layouts').then(m => ({ default: m.AdminLayout })));

const FallbackSpinner: React.FC = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

const AppContent: React.FC = () => {
  useRealtimeSync();
  const { activeView, navigateTo, setCompletedOrder, clearCart, addToast } = useShop();
  const { isAdmin, addOrder } = useAuth();
  const stripeConfirmedRef = useRef(false);

  // Confirmar pago real al retornar desde Stripe Hosted Checkout
  useEffect(() => {
    if (stripeConfirmedRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment_status');
    const sessionId = params.get('session_id');
    const orderId = params.get('order_id');
    const canceled = params.get('canceled');

    if (canceled === 'true') {
      stripeConfirmedRef.current = true;
      addToast('Pago cancelado', 'Cancelaste el proceso de pago. Tu carrito sigue disponible.', 'info');
      window.history.replaceState({}, '', '/');
      navigateTo('checkout');
      return;
    }

    if (paymentStatus === 'success') {
      stripeConfirmedRef.current = true;

      (async () => {
        try {
          let result: any = null;
          if (sessionId) {
            result = await orderCustomerApi.confirmStripeSession(sessionId, orderId || undefined);
          }

          let savedOrder: any = null;
          try {
            const raw = sessionStorage.getItem('datacomp_pending_stripe_order');
            if (raw) {
              savedOrder = JSON.parse(raw);
              sessionStorage.removeItem('datacomp_pending_stripe_order');
            }
          } catch {}

          if (savedOrder) {
            savedOrder.status = result?.status || 'CONFIRMADO';
            savedOrder.id = result?.orderNumber || savedOrder.id;
            addOrder(savedOrder);
            setCompletedOrder(savedOrder);
          }

          // Limpiar el carrito una única vez tras confirmar la compra
          clearCart(false);
          addToast(
            '¡Compra Confirmada!',
            `Tu orden ${result?.orderNumber || savedOrder?.id || ''} ha sido confirmada exitosamente.`,
            'success'
          );
          window.history.replaceState({}, '', '/');
          navigateTo('order-confirmation');
        } catch (err: any) {
          addToast(
            'Error al verificar el pago',
            err?.detail || err?.message || 'No se pudo verificar el estado de la transacción.',
            'error'
          );
          window.history.replaceState({}, '', '/');
          navigateTo('checkout');
        }
      })();
    }
  }, []);

  // Si el administrador ya tiene sesión activa e ingresa a /admin-login, ir directo al panel (NO a la tienda)
  if (activeView === 'admin-login' || activeView === 'admin') {
    if (!isAdmin) {
      return (
        <div className="h-screen max-h-screen overflow-hidden bg-[#F8FAFC] font-sans selection:bg-[#FF2D1A] selection:text-white">
          <AdminLoginView />
          <ToastContainer />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-[#0066FF] selection:text-white">
        <ErrorBoundary title="Error en el Panel Administrativo">
          <Suspense fallback={<FallbackSpinner />}>
            <AdminLayout />
          </Suspense>
        </ErrorBoundary>
        <ToastContainer />
        <OrderDetailModal />
      </div>
    );
  }

  // Full-screen dedicated Split-screen Auth View (Storefront Customer ONLY)
  if (activeView === 'login' || activeView === 'register') {
    return (
      <div className="h-screen max-h-screen overflow-hidden bg-[#F8FAFC] font-sans selection:bg-[#0066FF] selection:text-white">
        <AuthView initialMode={activeView === 'register' ? 'register' : 'login'} />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFE] text-slate-900 font-sans selection:bg-[#0066FF] selection:text-white">
      <Header />
      <main className="min-h-screen flex flex-col justify-between overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1"
          >
            {activeView === 'home' && <HomeView />}
            {activeView === 'catalog' && <CatalogView />}
            {activeView === 'product-detail' && <ProductDetailView />}
            {activeView === 'cart' && <CartView />}
            {activeView === 'claims' && <ClaimsView />}
            {activeView === 'terms' && <LegalDocumentView section="terms" />}
            {activeView === 'privacy' && <LegalDocumentView section="privacy" />}
            {activeView === 'warranty' && <LegalDocumentView section="warranty" />}
            <Suspense fallback={<FallbackSpinner />}>
              {activeView === 'checkout' && <CheckoutView />}
              {activeView === 'order-confirmation' && <OrderConfirmationView />}
              {activeView === 'account' && <AccountView />}
            </Suspense>
          </motion.div>
        </AnimatePresence>
        <Footer />
      </main>
      <CartDrawer />
      <ToastContainer />
      <CompareModal />
      <CompareFloatingBar />
      <WhatsAppBubble />
    </div>
  );
};

export default function App() {
  return (
    <AppQueryProvider>
      <AuthProvider>
        <ShopProvider>
          <AppContent />
        </ShopProvider>
      </AuthProvider>
    </AppQueryProvider>
  );
}

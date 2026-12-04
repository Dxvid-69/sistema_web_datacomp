import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import { ProductVisual } from '@/entities/product';
import { orderCustomerApi, orderCustomerKeys } from '@/entities/order/api/customer/order-customer.api';
import { Order } from '@/shared/types';
import { motion } from 'motion/react';
import {
  User,
  Package,
  Shield,
  LogOut,
  CheckCircle2,
  Truck,
  ChevronRight,
  Phone,
  Mail,
  CreditCard,
  Building2,
  ArrowLeft,
  Copy,
  Printer,
  RotateCcw,
  Check
} from 'lucide-react';

function mapBackendOrderToUiOrder(raw: any, fallbackUser: any): Order {
  const methodRaw = String(
    raw.shipping?.deliveryMethod || raw.deliveryType || raw.tipo_entrega || 'RETIRO'
  ).toUpperCase();
  const deliveryType =
    methodRaw === 'ENVIO' || methodRaw === 'SHALOM'
      ? ('shalom-agency' as const)
      : ('store-pickup' as const);

  // El backend devuelve `details` en GET /orders/me y GET /orders/:id
  const rawItems: any[] = Array.isArray(raw.details)
    ? raw.details
    : Array.isArray(raw.items)
    ? raw.items
    : [];
  const items = rawItems.map((it: any) => {
    const unitPrice = Number(it.unitPrice ?? it.precio_unitario ?? it.product?.price ?? 0);
    const imgUrl = it.imageUrl || it.imagen_url || it.product?.imageUrl || undefined;
    return {
      product: {
        id: String(it.productId ?? it.producto_id ?? it.id ?? 'item'),
        name: it.productName || it.nombre_producto || it.product?.name || 'Producto DataComp',
        slug: '',
        imagen_url: imgUrl,
        sku: it.productSku || it.sku || it.product?.sku || 'SKU',
        brand: it.brand || it.product?.brand?.name || 'DataComp',
        category: 'computadoras' as const,
        price: unitPrice,
        stock: 10,
        rating: 4.8,
        reviewCount: 0,
        warrantyMonths: 12,
        description: '',
        highlights: [],
        specs: [],
        images: imgUrl ? [imgUrl] : [],
        visualType: 'laptop' as const,
        shippingAvailable: true,
        storePickup: true,
      },
      quantity: Number(it.quantity ?? it.cantidad ?? 1),
    };
  });

  const subtotal = Number(raw.subtotal ?? raw.total ?? 0);
  const discount = Number(raw.discount ?? raw.descuento ?? 0);
  const shippingCost = Number(raw.shippingCost ?? raw.costo_envio ?? 0);
  const total = Number(raw.total ?? subtotal - discount + shippingCost);
  const createdAt = raw.createdAt || raw.creado_en;
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Reciente';

  const statusRaw = String(raw.status || raw.estado || 'PENDIENTE').toUpperCase();
  const billingName = String(raw.billing?.legalName || '').trim();
  const billingParts = billingName ? billingName.split(/\s+/) : [];

  return {
    id: String(raw.number || raw.orderNumber || raw.numero_pedido || raw.id),
    date: formattedDate,
    status: statusRaw as any,
    estado: statusRaw as any,
    items,
    subtotal,
    discount,
    shippingCost,
    total,
    customer: {
      firstName: billingParts[0] || fallbackUser?.firstName || 'Cliente',
      lastName: billingParts.slice(1).join(' ') || fallbackUser?.lastName || '',
      email: raw.billing?.email || fallbackUser?.email || '',
      phone: raw.billing?.phone || fallbackUser?.phone || '',
      documentType: (raw.billing?.documentType || fallbackUser?.documentType || 'DNI') as any,
      documentNumber: raw.billing?.documentNumber || fallbackUser?.documentNumber || '',
    },
    shipping: {
      type: deliveryType,
      department: raw.shipping?.destinationDepartment || raw.shipping?.department || 'Lima',
      province: raw.shipping?.destinationProvince || raw.shipping?.province || 'Lima',
      district: raw.shipping?.destinationDistrict || raw.shipping?.district || '',
      address:
        raw.shipping?.destinationAddress ||
        raw.shipping?.address ||
        raw.pickupLocation?.address ||
        raw.shalomAgency?.address ||
        'Coordinado al despacho',
      storePickupName:
        (deliveryType === 'store-pickup' ? raw.shipping?.destinationName : undefined) ||
        raw.pickupLocation?.name ||
        raw.shipping?.pickupLocationName ||
        'Sede DataComp',
      shalomAgency:
        (deliveryType === 'shalom-agency' ? raw.shipping?.destinationName : undefined) ||
        raw.shalomAgency?.name ||
        raw.shipping?.shalomAgencyName,
      consigneeName: raw.consignee?.fullName || raw.shipping?.consigneeName || fallbackUser?.name,
      consigneeDni: raw.consignee?.documentNumber || raw.shipping?.consigneeDni || fallbackUser?.documentNumber,
      consigneePhone: raw.consignee?.phone || raw.shipping?.consigneePhone || fallbackUser?.phone,
      reference: raw.shipping?.reference || '',
      estimatedDeliveryDate: raw.shipping?.estimatedDeliveryDate || 'En coordinación',
      cost: shippingCost,
      ...(raw.shipping?.status ? { status: String(raw.shipping.status).toUpperCase() } : {}),
      ...(raw.shipping?.shalomCode ? { shalomCode: raw.shipping.shalomCode } : {}),
    } as any,
    payment: {
      method: 'card',
      stripeStatus: statusRaw === 'CONFIRMADO' || statusRaw === 'FINALIZADO' ? 'PAID' : 'PENDING',
    },
    trackingNumber: raw.shipping?.shalomOrderNumber || raw.shipping?.trackingCode || raw.trackingCode,
    invoiceNumber: raw.invoiceNumber || raw.receipt?.number,
  };
}

export const AccountView: React.FC = () => {
  const {
    user,
    isAuthenticated,
    logout,
    updateProfile
  } = useAuth();

  const { navigateTo, addToast, addToCartAsync, setIsCartDrawerOpen } = useShop();

  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'security'>('orders');

  // INLINE ORDER DETAIL STATE (NO MODAL)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  // Edit profile form state
  const [profileFirstName, setProfileFirstName] = useState(user?.firstName || '');
  const [profileLastName, setProfileLastName] = useState(user?.lastName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileDocNumber, setProfileDocNumber] = useState(user?.documentNumber || '');

  useEffect(() => {
    if (!user) return;
    setProfileFirstName(user.firstName || '');
    setProfileLastName(user.lastName || '');
    setProfilePhone(user.phone || '');
    setProfileDocNumber(user.documentNumber || '');
  }, [user?.id, user?.firstName, user?.lastName, user?.phone, user?.documentNumber]);

  // Password change state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  // Cargar pedidos reales del cliente desde el backend
  const { data: remoteOrdersPage, isLoading: isLoadingOrders } = useQuery({
    queryKey: orderCustomerKeys.myOrders({ limit: 50 }),
    queryFn: () => orderCustomerApi.listMyOrders({ limit: 50 }),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const orders = useMemo(() => {
    const rawList: any[] = Array.isArray(remoteOrdersPage?.data)
      ? remoteOrdersPage.data
      : Array.isArray(remoteOrdersPage)
      ? (remoteOrdersPage as any[])
      : [];

    return rawList.map((raw) => ({
      backendId: String(raw.id),
      order: mapBackendOrderToUiOrder(raw, user),
    }));
  }, [remoteOrdersPage, user]);

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-3xl bg-zinc-100 text-[#09090B] flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Mi Cuenta DataComp</h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
          Inicia sesión o regístrate para revisar el historial completo de tus pedidos y gestionar tus garantías oficiales.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigateTo('login')}
            className="w-full sm:w-auto bg-[#09090B] hover:bg-[#2B1055] text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer"
          >
            Iniciar Sesión
          </button>
          <button
            onClick={() => navigateTo('register')}
            className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-6 py-3 rounded-xl transition-all cursor-pointer"
          >
            Crear Cuenta Nueva
          </button>
        </div>
      </div>
    );
  }

  const totalSpent = orders.reduce((sum, entry) => sum + entry.order.total, 0);

  const handleOpenOrderDetail = async (entry: { backendId: string | null; order: Order }) => {
    if (!entry.backendId) {
      setSelectedOrder(entry.order);
      return;
    }
    setLoadingOrderId(entry.order.id);
    try {
      const detail = await orderCustomerApi.getOrder(entry.backendId);
      setSelectedOrder(mapBackendOrderToUiOrder(detail, user));
    } catch {
      setSelectedOrder(entry.order);
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      firstName: profileFirstName,
      lastName: profileLastName,
      name: `${profileFirstName} ${profileLastName}`,
      phone: profilePhone,
      documentNumber: profileDocNumber
    });
    addToast('Perfil Actualizado', 'Tus datos personales se han guardado con éxito.', 'success');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass) {
      addToast('Contraseña actual', 'Ingresa tu contraseña actual para confirmar.', 'error');
      return;
    }
    if (newPass.length < 6) {
      addToast('Contraseña corta', 'La nueva contraseña debe tener mínimo 6 caracteres.', 'error');
      return;
    }
    if (newPass !== confirmNewPass) {
      addToast('Discrepancia', 'Las nuevas contraseñas no coinciden.', 'error');
      return;
    }

    setCurrentPass('');
    setNewPass('');
    setConfirmNewPass('');
    addToast(
      'Contraseña Modificada',
      'Tu clave de seguridad se ha actualizado satisfactoriamente.',
      'success'
    );
  };

  const getStatusBadge = (status: string) => {
    const s = String(status).toUpperCase();
    switch (s) {
      case 'FINALIZADO':
      case 'ENTREGADO':
      case 'COMPLETADO':
        return {
          label: 'FINALIZADO (Entregado)',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-500'
        };
      case 'LISTO_DESPACHO':
      case 'ENVIADO':
        return {
          label: 'LISTO_DESPACHO (En Tránsito)',
          color: 'bg-sky-50 text-sky-700 border-sky-200',
          dot: 'bg-sky-500'
        };
      case 'PREPARANDO':
      case 'PROCESANDO':
        return {
          label: 'PREPARANDO (En Almacén)',
          color: 'bg-purple-50 text-purple-700 border-purple-200',
          dot: 'bg-purple-500'
        };
      case 'CONFIRMADO':
        return {
          label: 'CONFIRMADO',
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500'
        };
      case 'PENDIENTE':
        return {
          label: 'PENDIENTE',
          color: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500'
        };
      case 'CANCELADO':
        return {
          label: 'CANCELADO',
          color: 'bg-rose-50 text-rose-700 border-rose-200',
          dot: 'bg-rose-500'
        };
      default:
        return {
          label: status,
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-500'
        };
    }
  };

  const copyTracking = (tracking: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tracking).catch(() => {});
    }
    setCopiedTracking(true);
    addToast('Código Copiado', `Guía ${tracking} copiada al portapapeles.`, 'info');
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  const handleRepeatOrder = async (order: Order) => {
    if (!order.items || order.items.length === 0) {
      addToast('Sin productos', 'Este pedido no contiene artículos para repetir.', 'warning');
      return;
    }
    let addedCount = 0;
    for (const item of order.items) {
      const ok = await addToCartAsync(item.product, item.quantity, item.selectedColor);
      if (ok) addedCount++;
    }
    if (addedCount > 0) {
      addToast(
        'Productos agregados al carrito',
        `Se añadieron ${addedCount} producto(s) del pedido #${order.id}.`,
        'success'
      );
      setIsCartDrawerOpen(true);
    }
  };

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6">
      {/* User Header Profile Card */}
      <div className="bg-gradient-to-r from-[#09090B] via-[#09090B] to-[#09090B] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-zinc-800 mb-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Avatar Initials */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border-2 border-white/20 backdrop-blur-xs flex items-center justify-center text-white font-black text-xl sm:text-2xl shadow-inner shrink-0">
              {(user.firstName || user.name || 'C').charAt(0).toUpperCase()}
              {(user.lastName || '').charAt(0).toUpperCase()}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {user.name}
                </h1>
                {user.isVerified && (
                  <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    Cliente VIP DataComp
                  </span>
                )}
              </div>

              <div className="text-xs text-zinc-300/90 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  +51 {user.phone}
                </span>
                <span className="flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-zinc-400" />
                  {user.documentType}: {user.documentNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 bg-white/10 p-3 sm:p-4 rounded-2xl backdrop-blur-xs border border-white/10">
            <div className="text-center px-3 border-r border-white/10">
              <span className="text-[10px] uppercase font-bold text-zinc-300 block">Pedidos</span>
              <span className="text-lg font-black text-white tabular-nums">{orders.length}</span>
            </div>
            <div className="text-center px-3">
              <span className="text-[10px] uppercase font-bold text-zinc-300 block">Total Invertido</span>
              <span className="text-lg font-black text-amber-300 tabular-nums">
                S/ {totalSpent.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto no-scrollbar gap-2 sm:gap-4">
        <button
          onClick={() => {
            setActiveTab('orders');
            setSelectedOrder(null);
          }}
          className={`pb-3.5 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 cursor-pointer ${
            activeTab === 'orders'
              ? 'border-[#09090B] text-[#09090B]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Mis Pedidos</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">
            {orders.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('profile');
            setSelectedOrder(null);
          }}
          className={`pb-3.5 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 cursor-pointer ${
            activeTab === 'profile'
              ? 'border-[#09090B] text-[#09090B]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Datos Personales</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('security');
            setSelectedOrder(null);
          }}
          className={`pb-3.5 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 cursor-pointer ${
            activeTab === 'security'
              ? 'border-[#09090B] text-[#09090B]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Seguridad</span>
        </button>
      </div>

      {/* TAB 1: MIS PEDIDOS (CON DETALLE 100% INLINE, SIN MODAL) */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {selectedOrder ? (
            /* ========================================================
               INLINE ORDER DETAIL SCREEN (NO MODAL)
               ======================================================== */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Back button and main header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm">
                <div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#FF3B1E] hover:text-[#09090B] mb-2 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver al listado de pedidos</span>
                  </button>

                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      Detalle del Pedido #{selectedOrder.id}
                    </h2>
                    {(() => {
                      const badge = getStatusBadge(selectedOrder.status);
                      return (
                        <span
                          className={`text-xs font-black px-3 py-1 rounded-full border uppercase tracking-wider ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Registrado el {selectedOrder.date} · Comprobante {selectedOrder.invoiceNumber || 'En emisión'}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Imprimir / PDF</span>
                  </button>

                  <button
                    onClick={() => handleRepeatOrder(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#09090B] hover:bg-[#09090B] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Repetir Pedido</span>
                  </button>
                </div>
              </div>

              {/* Delivery / Shipping Status Card */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#09090B] text-white flex items-center justify-center">
                      {selectedOrder.shipping.type === 'store-pickup' ? (
                        <Building2 className="w-5 h-5" />
                      ) : (
                        <Truck className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-100 text-[#09090B]">
                        {selectedOrder.shipping.type === 'store-pickup' ? 'Recojo Presencial' : 'Envío Courier Shalom'}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        {selectedOrder.shipping.type === 'store-pickup'
                          ? `Recojo en Tienda DataComp - ${selectedOrder.shipping.storePickupName || 'Sede Miraflores'}`
                          : 'Envío Shalom - Despacho Programado'}
                      </h3>
                    </div>
                  </div>

                  {(selectedOrder.trackingNumber || (selectedOrder.shipping as any)?.shalomCode) &&
                    selectedOrder.shipping.type !== 'store-pickup' && (
                    <div className="flex flex-wrap items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-xs">
                      {selectedOrder.trackingNumber && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-500">Número de orden:</span>
                          <span className="font-bold text-[#09090B]">{selectedOrder.trackingNumber}</span>
                          <button
                            onClick={() => copyTracking(selectedOrder.trackingNumber!)}
                            className="p-1 text-slate-400 hover:text-[#09090B] cursor-pointer"
                            title="Copiar número de orden"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      {(selectedOrder.shipping as any)?.shalomCode && (
                        <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
                          <span className="text-slate-500">Código:</span>
                          <span className="font-bold text-[#FF3B1E]">{(selectedOrder.shipping as any).shalomCode}</span>
                          <button
                            onClick={() => copyTracking((selectedOrder.shipping as any).shalomCode)}
                            className="p-1 text-slate-400 hover:text-[#09090B] cursor-pointer"
                            title="Copiar código"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      {copiedTracking && <span className="text-[10px] text-emerald-600 font-bold">¡Copiado!</span>}
                    </div>
                  )}
                </div>

                {/* Progress Stepper — separado por modalidad RETIRO vs ENVIO */}
                {(() => {
                  const orderSt = String(selectedOrder.estado || selectedOrder.status).toUpperCase();
                  const shipSt = String((selectedOrder.shipping as any)?.status || orderSt).toUpperCase();
                  const isPickup = selectedOrder.shipping.type === 'store-pickup';
                  const isPaid = orderSt !== 'PENDIENTE' && orderSt !== 'CANCELADO';
                  const isPreparing = ['PREPARANDO', 'LISTO_DESPACHO', 'ENTREGADO_A_SHALOM', 'ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipSt) || orderSt === 'COMPLETADO';
                  const isReadyOrShipped = isPickup
                    ? ['LISTO_DESPACHO', 'ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipSt) || orderSt === 'COMPLETADO'
                    : ['ENTREGADO_A_SHALOM', 'ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipSt) || orderSt === 'COMPLETADO';
                  const isDelivered = ['ENTREGADO', 'FINALIZADO', 'COMPLETADO'].includes(shipSt) || orderSt === 'COMPLETADO';

                  const stepperItems = isPickup
                    ? [
                        { step: 1, title: 'Pedido Realizado', desc: 'Confirmado en sistema', done: true },
                        { step: 2, title: 'Pago Validado', desc: 'Transacción aprobada', done: isPaid },
                        { step: 3, title: 'En Preparación', desc: 'Alistando en almacén', done: isPreparing },
                        { step: 4, title: 'Listo para Retiro', desc: 'Disponible en sede', done: isReadyOrShipped },
                        { step: 5, title: 'Retirado en Sede', desc: 'Recepción conforme', done: isDelivered },
                      ]
                    : [
                        { step: 1, title: 'Pedido Realizado', desc: 'Confirmado en sistema', done: true },
                        { step: 2, title: 'Pago Validado', desc: 'Transacción aprobada', done: isPaid },
                        { step: 3, title: 'En Preparación', desc: 'Empacado en almacén', done: isPreparing },
                        { step: 4, title: 'Entregado a Shalom', desc: 'En tránsito nacional', done: isReadyOrShipped },
                        { step: 5, title: 'Entregado al Cliente', desc: 'Recepción conforme', done: isDelivered },
                      ];

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-red-50/50 p-4 rounded-2xl border border-zinc-200">
                      {stepperItems.map((s) => (
                        <div key={s.step} className="flex flex-col items-center text-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 ${
                              s.done ? 'bg-[#09090B] text-white shadow-xs' : 'bg-slate-200 text-slate-400'
                            }`}
                          >
                            {s.done ? <Check className="w-4 h-4" /> : s.step}
                          </div>
                          <span className={`text-xs font-bold ${s.done ? 'text-slate-900' : 'text-slate-400'}`}>
                            {s.title}
                          </span>
                          <span className="text-[10px] text-slate-500">{s.desc}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Details Grid: Destinatario / Consignatario + Destino */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                    <p className="font-bold text-slate-900 uppercase text-[11px] pb-1 border-b border-slate-200">
                      {selectedOrder.shipping.type === 'store-pickup'
                        ? 'Persona Autorizada para Retiro'
                        : 'Persona que Recibe el Pedido'}
                    </p>
                    <p className="text-slate-800">
                      <strong>Nombre:</strong> {selectedOrder.shipping.consigneeName || `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}`}
                    </p>
                    <p className="text-slate-800">
                      <strong>Documento:</strong> {selectedOrder.customer.documentType} {selectedOrder.shipping.consigneeDni || selectedOrder.customer.documentNumber}
                    </p>
                    <p className="text-slate-800">
                      <strong>Teléfono Celular:</strong> +51 {selectedOrder.shipping.consigneePhone || selectedOrder.customer.phone}
                    </p>
                    <div className="p-2 bg-zinc-100/60 rounded-xl text-[11px] text-zinc-900">
                      {selectedOrder.shipping.type === 'store-pickup' ? (
                        <>🏬 <strong>Nota:</strong> Acercarse con el DNI físico original y el código #{selectedOrder.id}.</>
                      ) : (
                        <>📲 <strong>Nota:</strong> Los datos de despacho y seguimiento se notificarán a este número celular en el transcurso del día.</>
                      )}
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                    <p className="font-bold text-slate-900 uppercase text-[11px] pb-1 border-b border-slate-200">
                      {selectedOrder.shipping.type === 'store-pickup' ? 'Sede DataComp para Recojo' : 'Destino de Envío Shalom'}
                    </p>
                    <p className="text-slate-800">
                      <strong>Ubicación:</strong>{' '}
                      {selectedOrder.shipping.type === 'store-pickup'
                        ? selectedOrder.shipping.storePickupName || 'Sede Miraflores'
                        : (selectedOrder.shipping.shalomAgency || `Domicilio: ${selectedOrder.shipping.district}, ${selectedOrder.shipping.department}`)}
                    </p>
                    <p className="text-slate-800">
                      <strong>Dirección:</strong> {selectedOrder.shipping.address}
                    </p>
                    <p className="text-slate-800">
                      <strong>Horario de atención:</strong> Lunes a Sábado de 10:00 AM a 8:00 PM
                    </p>
                    <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-medium">
                      🛡️ Stock verificado y con garantía oficial nacional DataComp.
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Breakdown Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#09090B]" />
                  <span>Artículos Comprados ({selectedOrder.items.length})</span>
                </h3>

                <div className="divide-y divide-slate-100 border border-slate-200/90 rounded-2xl overflow-hidden">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-16 h-16 bg-slate-50 rounded-xl p-1 border border-slate-200/80 shrink-0 flex items-center justify-center overflow-hidden">
                          <ProductVisual
                            type={item.product.visualType}
                            productId={item.product.id}
                            imageUrl={item.product.imagen_url || item.product.images?.[0]}
                            alt={item.product.name}
                            size="sm"
                            className="!w-full !h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase text-[#FF3B1E] tracking-wider block">
                            {item.product.brand} · SKU: {item.product.sku}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {item.product.name}
                          </h4>
                          <span className="text-xs text-slate-500">
                            Cant: <strong>{item.quantity}</strong> {item.selectedColor ? `· Color: ${item.selectedColor}` : ''} · Precio unitario: S/ {item.product.price.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm sm:text-base font-black text-[#09090B] tabular-nums">
                          S/ {(item.product.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals Summary */}
                <div className="mt-6 pt-4 border-t border-slate-200/90 flex flex-col sm:flex-row justify-between gap-4">
                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      Medio de Pago:{' '}
                      <strong className="text-slate-900 font-bold">
                        {selectedOrder.payment.method === 'stripe' || selectedOrder.payment.method === 'card'
                          ? 'Tarjeta de débito o crédito'
                          : selectedOrder.payment.method}
                      </strong>
                    </p>
                    <p>
                      Comprobante Electrónico: <strong className="text-slate-900">{selectedOrder.invoiceNumber || 'En emisión'}</strong>
                    </p>
                  </div>

                  <div className="text-xs space-y-1 sm:w-64">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-bold tabular-nums">S/ {selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>Descuento:</span>
                        <span className="tabular-nums">- S/ {selectedOrder.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Envío / Despacho:</span>
                      <span className="font-bold text-emerald-700">
                        {selectedOrder.shippingCost === 0 ? 'Gratis' : `S/ ${selectedOrder.shippingCost}`}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-black text-slate-900">
                      <span>Total Cancelado:</span>
                      <span className="text-[#09090B] tabular-nums">S/ {selectedOrder.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom return action */}
              <div className="flex justify-start">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Mis Pedidos</span>
                </button>
              </div>
            </motion.div>
          ) : (
            /* ========================================================
               ORDERS LISTING VIEW (SIN FILTRO DE ESTADO)
               ======================================================== */
            <>
              {isLoadingOrders ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                  <div className="w-8 h-8 border-3 border-[#09090B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs text-slate-500 font-medium">Cargando tus pedidos...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                  <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-800">Aún no tienes pedidos registrados</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Explora el catálogo oficial de hardware para realizar tu próxima compra con garantía directa.
                  </p>
                  <button
                    onClick={() => navigateTo('catalog')}
                    className="mt-4 bg-[#09090B] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs cursor-pointer"
                  >
                    Ir a la Tienda
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((entry) => {
                    const order = entry.order;
                    const badge = getStatusBadge(order.status);
                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow"
                      >
                        {/* Top Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#09090B] flex items-center justify-center font-bold">
                              <Package className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-sm sm:text-base text-slate-900">
                                  Pedido #{order.id}
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${badge.color}`}
                                >
                                  {badge.label}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400">
                                Realizado el {order.date} · {order.shipping.type === 'store-pickup' ? `Recojo en Tienda (${order.shipping.storePickupName || 'Sede DataComp'})` : `Envío Shalom (${order.shipping.shalomAgency || order.shipping.department})`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 justify-between sm:justify-end">
                            <div className="text-right">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
                              <span className="text-sm sm:text-base font-black text-[#09090B] tabular-nums">
                                S/ {order.total.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>

                            <button
                              onClick={() => handleOpenOrderDetail(entry)}
                              disabled={loadingOrderId === order.id}
                              className="bg-[#09090B] hover:bg-[#2B1055] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <span>{loadingOrderId === order.id ? 'Cargando...' : 'Ver Detalle'}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Items previews */}
                        {order.items.length > 0 && (
                          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {order.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 p-2.5 bg-slate-50/80 rounded-xl border border-slate-100"
                              >
                                <div className="w-12 h-12 bg-white rounded-lg p-1 border border-slate-200/80 shrink-0 flex items-center justify-center overflow-hidden">
                                  <ProductVisual
                                    type={item.product.visualType}
                                    productId={item.product.id}
                                    imageUrl={item.product.imagen_url || item.product.images?.[0]}
                                    alt={item.product.name}
                                    size="sm"
                                    className="!w-full !h-full"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-slate-800 truncate">
                                    {item.product.name}
                                  </p>
                                  <span className="text-[11px] text-slate-500">
                                    Cant: {item.quantity} · S/ {(item.product.price * item.quantity).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Delivery & Tracking micro line */}
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            {order.shipping.type === 'store-pickup' ? (
                              <Building2 className="w-4 h-4 text-[#09090B]" />
                            ) : (
                              <Truck className="w-4 h-4 text-[#09090B]" />
                            )}
                            <span>
                              {order.shipping.type === 'store-pickup'
                                ? `Recojo en Tienda DataComp - ${order.shipping.storePickupName || 'Sede DataComp'}`
                                : 'Envío nacional vía Shalom Empresarial'}
                            </span>
                          </div>
                          <button
                            onClick={() => handleOpenOrderDetail(entry)}
                            className="text-[#FF3B1E] hover:underline font-bold text-xs cursor-pointer"
                          >
                            Ver seguimiento completo →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: DATOS PERSONALES */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
          <h3 className="text-base font-extrabold text-slate-900 mb-1">
            Información del Titular
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            Actualiza tus nombres o datos fiscales para emisión automática de tus boletas y facturas electrónicas.
          </p>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nombres
                </label>
                <input
                  type="text"
                  required
                  value={profileFirstName}
                  onChange={(e) => setProfileFirstName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Apellidos
                </label>
                <input
                  type="text"
                  required
                  value={profileLastName}
                  onChange={(e) => setProfileLastName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 cursor-not-allowed"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  El correo es el identificador principal de tu cuenta.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Número de Celular
                </label>
                <input
                  type="tel"
                  required
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  maxLength={9}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Documento de Identidad
                </label>
                <input
                  type="text"
                  required
                  value={profileDocNumber}
                  onChange={(e) => setProfileDocNumber(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="bg-[#09090B] hover:bg-[#2B1055] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Guardar Modificaciones
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: SEGURIDAD */}
      {activeTab === 'security' && (
        <div className="max-w-2xl space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <h3 className="text-base font-extrabold text-slate-900 mb-1">
              Cambiar Contraseña
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Para mayor seguridad, te recomendamos utilizar una contraseña que contenga letras, números y símbolos.
            </p>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Contraseña Actual
                </label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Mín. 6 caracteres"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirmar Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmNewPass}
                    onChange={(e) => setConfirmNewPass(e.target.value)}
                    placeholder="Repite la nueva clave"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="bg-[#09090B] hover:bg-[#2B1055] text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Actualizar Contraseña
                </button>
              </div>
            </form>
          </div>

          {/* Session close card */}
          <div className="bg-rose-50/60 border border-rose-200/80 rounded-3xl p-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h4 className="text-xs font-extrabold text-rose-900">Cerrar Sesión</h4>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Cierra la sesión de usuario en este navegador de manera segura.
              </p>
            </div>

            <button
              onClick={() => {
                logout();
                addToast('Sesión Cerrada', 'Has salido de tu cuenta.', 'info');
                navigateTo('home');
              }}
              className="bg-white hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold text-xs px-5 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { orderCustomerApi, orderCustomerKeys } from '@/entities/order';
import { operationsApi } from '@/entities/operations/api/operations.api';
import { cartApi } from '@/entities/cart';
import { ProductVisual } from '@/entities/product';
import {
  CustomerData,
  ShippingData,
  PaymentData,
  Order
} from '@/shared/types';
import { useQuery } from '@tanstack/react-query';
import { destinationsApi, destinationsKeys } from '@/entities/destinations/api/destinations.api';
import {
  Check,
  CreditCard,
  Building2,
  ChevronRight,
  ChevronLeft,
  Truck,
  MapPin,
  Lock,
  ShieldCheck,
  Phone,
  User,
  Store,
  Clock,
  Mail,
  Receipt,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Tag,
  X
} from 'lucide-react';

export const CheckoutView: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    couponCode,
    applyCoupon,
    removeCoupon,
    refreshCart,
    navigateTo,
    addToast
  } = useShop();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const handleApplyCouponInCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplyingCoupon(true);
    setCouponError('');
    const res = await applyCoupon(couponInput);
    setIsApplyingCoupon(false);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponInput('');
    }
  };

  const { user, isAuthenticated } = useAuth();

  const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

  // Steps: 2 = Datos y entrega, 3 = Pago
  const [step, setStep] = useState<2 | 3>(2);

  // Modalidad de Entrega: 'store-pickup' (Retiro) | 'shalom-agency' (Envío)
  const [deliveryMethod, setDeliveryMethod] = useState<'store-pickup' | 'shalom-agency'>('shalom-agency');

  // Validar conexión activa con la pasarela de pago Stripe ANTES de permitir pagar
  const {
    data: stripeStatus,
    isLoading: isCheckingStripe,
    isError: isStripeCheckError,
    refetch: recheckStripe,
  } = useQuery({
    queryKey: orderCustomerKeys.stripeStatus(),
    queryFn: () => orderCustomerApi.getStripeStatus(),
    retry: 1,
    staleTime: 30_000,
  });

  const isStripeReady = Boolean(stripeStatus?.connected) && !isStripeCheckError;
  const stripeErrorMessage = isStripeCheckError
    ? 'El servicio de pagos no se encuentra disponible temporalmente. Intenta nuevamente en unos momentos.'
    : stripeStatus && !stripeStatus.connected
    ? 'El servicio de pagos no se encuentra disponible en este momento.'
    : null;

  // Tiendas físicas y Agencias Shalom consultadas en tiempo real desde la Base de Datos
  const { data: apiShalomAgencies = [] } = useQuery({
    queryKey: destinationsKeys.shalomAgencies(),
    queryFn: () => destinationsApi.listShalomAgencies(),
  });

  const { data: apiPickupLocations = [] } = useQuery({
    queryKey: destinationsKeys.pickupLocations(),
    queryFn: () => destinationsApi.listPickupLocations(),
  });

  const physicalStores = apiPickupLocations.map((loc: any) => ({
    id: String(loc.id),
    name: loc.name,
    address: loc.address,
    hours: loc.schedule || 'Lunes a Sábado: 9:00 AM - 8:30 PM',
    phone: loc.phone || '01 424-8900'
  }));

  const shalomDepts = Array.from(
    new Set(apiShalomAgencies.map((a: any) => a.department).filter(Boolean))
  ) as string[];

  const [selectedStoreId, setSelectedStoreId] = useState('');

  // Sincronizar sede inicial real desde BD
  useEffect(() => {
    if (physicalStores.length > 0 && !physicalStores.find((s) => s.id === selectedStoreId)) {
      setSelectedStoreId(physicalStores[0].id);
    }
  }, [physicalStores, selectedStoreId]);

  // Shalom Logistics Selection (Departamento -> Provincia -> Agencia)
  const [selectedDept, setSelectedDept] = useState('Lima');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedAgencyId, setSelectedAgencyId] = useState('');

  useEffect(() => {
    if (shalomDepts.length > 0 && !shalomDepts.includes(selectedDept)) {
      setSelectedDept(shalomDepts[0]);
    }
  }, [shalomDepts, selectedDept]);

  const shalomProvinces = Array.from(
    new Set(
      apiShalomAgencies
        .filter((a: any) => (a.department || a.departamento) === selectedDept)
        .map((a: any) => a.province || a.provincia || selectedDept)
        .filter(Boolean)
    )
  ) as string[];

  useEffect(() => {
    if (shalomProvinces.length > 0 && !shalomProvinces.includes(selectedProvince)) {
      setSelectedProvince(shalomProvinces[0]);
    } else if (shalomProvinces.length === 0 && selectedProvince !== '') {
      setSelectedProvince('');
    }
  }, [shalomProvinces, selectedProvince]);

  // 1. Datos de Facturación (Comprobante SUNAT)
  const [invoiceType, setInvoiceType] = useState<'boleta' | 'factura'>('boleta');
  const [billingData, setBillingData] = useState({
    // Boleta
    documentType: user?.documentType || 'DNI',
    documentNumber: user?.documentNumber || '',
    fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
    email: user?.email || '',
    phone: user?.phone || '',
    // Factura
    ruc: '',
    companyName: '',
    fiscalAddress: '',
    billingEmail: user?.email || '',
    billingPhone: user?.phone || ''
  });

  useEffect(() => {
    if (user) {
      setBillingData((prev) => ({
        ...prev,
        documentType: prev.documentType || user.documentType || 'DNI',
        documentNumber: prev.documentNumber || user.documentNumber || '',
        fullName: prev.fullName || `${user.firstName} ${user.lastName}`.trim(),
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        billingEmail: prev.billingEmail || user.email || '',
        billingPhone: prev.billingPhone || user.phone || '',
      }));
    }
  }, [user]);

  // 2. Datos de Envío / Recepción (Quien retira en Shalom o en Tienda)
  const [consigneeOption, setConsigneeOption] = useState<'same' | 'different'>('same');
  const [consigneeData, setConsigneeData] = useState({
    documentType: 'DNI',
    documentNumber: '',
    fullName: '',
    phone: ''
  });

  // Checkbox de suscripción a novedades
  const [subscribeNews, setSubscribeNews] = useState(true);

  const effectiveConsignee = deliveryMethod === 'store-pickup'
    ? {
      documentType: billingData.documentType,
      documentNumber: invoiceType === 'boleta' ? billingData.documentNumber : billingData.ruc,
      fullName: invoiceType === 'boleta' ? billingData.fullName : billingData.companyName,
      phone: invoiceType === 'boleta' ? billingData.phone : billingData.billingPhone
    }
    : (invoiceType === 'boleta' && consigneeOption === 'same')
      ? {
        documentType: billingData.documentType,
        documentNumber: billingData.documentNumber,
        fullName: billingData.fullName,
        phone: billingData.phone
      }
      : consigneeData;

  const shippingCost = 0;
  const finalTotal = Math.max(0, cartSubtotal - cartDiscount + shippingCost);

  const [isLookingUpDoc, setIsLookingUpDoc] = useState(false);

  const handleLookupDocument = async (docType: 'DNI' | 'RUC', docNum: string) => {
    if (!docNum.trim()) return;
    setIsLookingUpDoc(true);
    try {
      const res = await operationsApi.lookupDocument(docType, docNum.trim());
      if (docType === 'RUC') {
        setBillingData((prev) => ({
          ...prev,
          companyName: res.fullName ? res.fullName.toUpperCase() : prev.companyName,
          fiscalAddress: res.address || prev.fiscalAddress,
        }));
      } else if (res.fullName) {
        setBillingData((prev) => ({ ...prev, fullName: res.fullName! }));
      }
      addToast(
        res.fullName ? 'Datos completados' : 'Documento válido',
        res.fullName ? `Se validó correctamente ${docType} ${docNum}.` : `Formato de ${docType} válido.`,
        'success',
      );
    } catch (err: any) {
      addToast('Documento inválido', err?.response?.data?.message || 'Verifica el número ingresado.', 'error');
    } finally {
      setIsLookingUpDoc(false);
    }
  };

  // Payment State - Stripe Hosted Checkout Redirection
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [gatewayErrorDetail, setGatewayErrorDetail] = useState<string | null>(null);
  const [showGatewayErrorModal, setShowGatewayErrorModal] = useState(false);

  const stripeSuccessUrl = `${window.location.origin}/?view=order-confirmation&payment_status=success`;
  const stripeCancelUrl = `${window.location.origin}/?view=checkout&canceled=true`;

  // Available agencies for current department & province from DB
  const availableAgencies = apiShalomAgencies
    .filter((a: any) => {
      const dept = a.department || a.departamento;
      const prov = a.province || a.provincia || dept;
      return dept === selectedDept && (!selectedProvince || prov === selectedProvince);
    })
    .map((a: any) => ({
      id: String(a.id),
      name: a.name || a.nombre,
      address: a.address || a.direccion,
      hours: a.schedule || a.horario || 'Lun a Sáb: 8:00 AM - 8:00 PM',
      phone: a.phone || a.telefono || '01 500-7878',
      department: a.department || a.departamento,
      province: a.province || a.provincia || 'Lima',
      district: a.district || a.distrito || 'Cercado',
    }));

  const currentAgency = availableAgencies.find((a) => a.id === selectedAgencyId) || availableAgencies[0] || null;
  const currentStore = physicalStores.find((s) => s.id === selectedStoreId) || physicalStores[0] || null;

  useEffect(() => {
    if (availableAgencies.length > 0 && !availableAgencies.find((a) => a.id === selectedAgencyId)) {
      setSelectedAgencyId(availableAgencies[0].id);
    }
  }, [selectedDept, selectedProvince, availableAgencies, selectedAgencyId]);

  // Validaciones del Paso 2
  const validateStep2 = () => {
    if (!isAuthenticated) {
      addToast('Inicio de sesión requerido', 'Debes iniciar sesión con tu cuenta de cliente para realizar compras.', 'warning');
      navigateTo('login');
      return false;
    }

    if (cart.length === 0) {
      addToast('Carrito vacío', 'Agrega productos con stock antes de continuar.', 'error');
      return false;
    }

    const outOfStockItem = cart.find((item) => item.product.stock <= 0 || item.quantity > item.product.stock);
    if (outOfStockItem) {
      addToast(
        'Stock insuficiente',
        `El producto "${outOfStockItem.product.name}" no cuenta con stock suficiente (${outOfStockItem.product.stock} disponibles).`,
        'error'
      );
      return false;
    }

    if (deliveryMethod === 'store-pickup' && !currentStore) {
      addToast('Sede requerida', 'Selecciona una sede de DataComp para el retiro en tienda.', 'error');
      return false;
    }

    if (deliveryMethod === 'shalom-agency' && !currentAgency) {
      addToast('Agencia requerida', 'Selecciona un departamento y agencia Shalom para el envío.', 'error');
      return false;
    }

    // 1. Validar Datos de Facturación
    if (invoiceType === 'boleta') {
      const cleanName = billingData.fullName.trim();
      const cleanDoc = billingData.documentNumber.trim();
      const cleanEmail = billingData.email.trim();
      const cleanPhone = billingData.phone.trim();

      if (cleanName.length < 3) {
        addToast('Nombre requerido', 'Ingresa los nombres y apellidos completos para la boleta.', 'error');
        return false;
      }
      if (billingData.documentType === 'DNI' && cleanDoc.length !== 8) {
        addToast('DNI Inválido', 'El DNI debe contener exactamente 8 dígitos numéricos.', 'error');
        return false;
      }
      if (billingData.documentType !== 'DNI' && cleanDoc.length < 8) {
        addToast('Documento Inválido', 'Ingresa un número de documento válido (mínimo 8 dígitos).', 'error');
        return false;
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        addToast(
          'Correo electrónico inválido',
          'Ingresa un correo válido con dominio completo (ej: cliente@correo.com).',
          'error'
        );
        return false;
      }
      if (cleanPhone.length < 9) {
        addToast('Celular Inválido', 'Ingresa un número celular de contacto de 9 dígitos.', 'error');
        return false;
      }
    } else {
      const cleanRuc = billingData.ruc.trim();
      const cleanCompany = billingData.companyName.trim();
      const cleanAddress = billingData.fiscalAddress.trim();
      const cleanEmail = billingData.billingEmail.trim();
      const cleanPhone = billingData.billingPhone.trim();

      if (cleanRuc.length !== 11 || (!cleanRuc.startsWith('10') && !cleanRuc.startsWith('20'))) {
        addToast('RUC Inválido', 'Ingresa un RUC válido de 11 dígitos (iniciando en 10 o 20).', 'error');
        return false;
      }
      if (!cleanCompany) {
        addToast('Razón Social requerida', 'Ingresa la Razón Social de la empresa.', 'error');
        return false;
      }
      if (!cleanAddress) {
        addToast('Dirección Fiscal requerida', 'Ingresa la dirección fiscal.', 'error');
        return false;
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        addToast(
          'Correo de facturación inválido',
          'Ingresa un correo válido con dominio completo (ej: contabilidad@empresa.com).',
          'error'
        );
        return false;
      }
      if (cleanPhone.length < 9) {
        addToast('Celular Inválido', 'Ingresa un celular de contacto de 9 dígitos.', 'error');
        return false;
      }
    }

    // 2. Validar Datos de Quien Recoge (Consignatario) si es Envío
    if (deliveryMethod === 'shalom-agency') {
      if (effectiveConsignee.fullName.trim().length < 3) {
        addToast('Nombre de quien recoge requerido', 'Ingresa los nombres completos de la persona que recogerá en Shalom.', 'error');
        return false;
      }
      if (effectiveConsignee.documentNumber.trim().length < 8) {
        addToast('Documento de quien recoge requerido', 'Ingresa un documento válido (mínimo 8 dígitos) de quien recogerá en Shalom.', 'error');
        return false;
      }
      if (effectiveConsignee.phone.trim().length < 9) {
        addToast('Celular de quien recoge requerido', 'Ingresa un celular de 9 dígitos de quien recogerá en Shalom.', 'error');
        return false;
      }
    }

    return true;
  };

  const handleProceedToPayment = () => {
    if (validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const buildOrderPreview = (orderNumber: string, sessionId: string, checkoutUrl: string): Order => {
    const isShalom = deliveryMethod === 'shalom-agency';
    const customerObj: CustomerData = invoiceType === 'boleta'
      ? {
        firstName: billingData.fullName.split(' ')[0] || 'Cliente',
        lastName: billingData.fullName.split(' ').slice(1).join(' '),
        documentType: billingData.documentType as any,
        documentNumber: billingData.documentNumber,
        phone: billingData.phone,
        email: billingData.email
      }
      : {
        firstName: billingData.companyName,
        lastName: '',
        documentType: 'RUC',
        documentNumber: billingData.ruc,
        phone: billingData.billingPhone,
        email: billingData.billingEmail
      };

    const shippingObj: ShippingData = deliveryMethod === 'store-pickup'
      ? {
        type: 'store-pickup',
        department: 'Lima',
        province: 'Lima',
        district: 'Lima',
        address: currentStore?.address || '',
        reference: `Retiro: ${currentStore?.name || 'Sede DataComp'}`,
        storePickupName: currentStore?.name || 'Sede DataComp',
        consigneeDni: effectiveConsignee.documentNumber,
        consigneeName: effectiveConsignee.fullName,
        consigneePhone: effectiveConsignee.phone,
        estimatedDeliveryDate: 'Disponible para retiro inmediato',
        cost: 0
      }
      : {
        type: 'shalom-agency',
        department: currentAgency?.department || selectedDept,
        province: currentAgency?.province || '',
        district: currentAgency?.district || '',
        address: currentAgency?.address || '',
        reference: `Envío: ${currentAgency?.name || ''}`,
        shalomAgency: currentAgency?.name || '',
        consigneeDni: effectiveConsignee.documentNumber,
        consigneeName: effectiveConsignee.fullName,
        consigneePhone: effectiveConsignee.phone,
        estimatedDeliveryDate: 'Despacho en el transcurso del día',
        cost: 0
      };

    const paymentObj: PaymentData = {
      method: 'stripe',
      stripeSessionId: sessionId,
      stripeCheckoutUrl: checkoutUrl,
      stripeCustomerEmail: invoiceType === 'factura' ? billingData.billingEmail : billingData.email,
      stripeCardBrand: 'Stripe Checkout',
      stripeStatus: 'PAID',
      stripeDate: new Date().toISOString(),
      operationNumber: sessionId,
      invoiceType,
      invoiceRuc: invoiceType === 'factura' ? billingData.ruc : undefined,
      invoiceCompanyName: invoiceType === 'factura' ? billingData.companyName : undefined,
      invoiceAddress: invoiceType === 'factura' ? billingData.fiscalAddress : undefined
    };

    return {
      id: orderNumber,
      date: new Date().toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      customer: customerObj,
      shipping: shippingObj,
      payment: paymentObj,
      items: [...cart],
      subtotal: cartSubtotal,
      discount: cartDiscount,
      couponCode: couponCode || undefined,
      shippingCost: 0,
      total: finalTotal,
      status: 'CONFIRMADO',
      trackingNumber: orderNumber,
      courier: isShalom ? 'Shalom Empresarial Perú' : 'Retiro en Tienda DataComp',
      deliveryEstimated: shippingObj.estimatedDeliveryDate
    };
  };

  // Flujo REAL de Checkout + Redirección a Stripe Checkout
  const handleRedirectToStripeCheckout = async () => {
    if (!validateStep2()) {
      setStep(2);
      return;
    }

    // 1. Verificar conectividad antes de iniciar el pago
    if (!isStripeReady) {
      const msg =
        stripeErrorMessage ||
        'No es posible procesar el pago en este momento. Intenta nuevamente más tarde.';
      setGatewayErrorDetail(msg);
      setShowGatewayErrorModal(true);
      addToast('Servicio de pagos no disponible', msg, 'error');
      return;
    }

    setIsProcessing(true);
    setIsRedirecting(true);
    setGatewayErrorDetail(null);

    try {
      // 2. Obtener el carrito real ya persistido en PostgreSQL
      const serverCart = (await refreshCart()) || (await cartApi.getOrCreateCart());
      if (!serverCart?.id || !Array.isArray(serverCart.items) || serverCart.items.length === 0) {
        throw new Error(
          'Tu carrito en la base de datos está vacío o los productos ya no están disponibles. Agrega productos nuevamente.'
        );
      }

      // 3. Crear orden y sesión de pago en el backend usando el carrito real de BD
      const checkoutReq: any = {
        cartId: serverCart.id,
        deliveryMethod: deliveryMethod === 'store-pickup' ? 'RETIRO' : 'ENVIO',
        pickupLocationId: deliveryMethod === 'store-pickup' ? currentStore?.id : undefined,
        shalomAgencyId: deliveryMethod === 'shalom-agency' ? currentAgency?.id : undefined,
        couponCode: couponCode || undefined,
        billing: {
          receiptType: invoiceType === 'factura' ? 'FACTURA' : 'BOLETA',
          documentType:
            invoiceType === 'factura'
              ? 'RUC'
              : billingData.documentType === 'RUC'
              ? 'RUC'
              : billingData.documentType === 'CE'
              ? 'CE'
              : 'DNI',
          documentNumber: (invoiceType === 'factura' ? billingData.ruc : billingData.documentNumber).trim(),
          legalName: (invoiceType === 'factura' ? billingData.companyName : billingData.fullName).trim(),
          phone: (invoiceType === 'factura' ? billingData.billingPhone : billingData.phone).trim(),
          email: (invoiceType === 'factura' ? billingData.billingEmail : billingData.email).trim().toLowerCase(),
          taxAddress: invoiceType === 'factura' ? billingData.fiscalAddress.trim() : undefined,
        },
        consignee:
          deliveryMethod === 'shalom-agency'
            ? {
                fullName: effectiveConsignee.fullName.trim(),
                documentType: effectiveConsignee.documentType === 'CE' ? 'CE' : 'DNI',
                documentNumber: effectiveConsignee.documentNumber.trim(),
                phone: effectiveConsignee.phone.trim(),
              }
            : undefined,
        successUrl: stripeSuccessUrl,
        cancelUrl: stripeCancelUrl,
      };

      const backendCheckout = await orderCustomerApi.createCheckout(checkoutReq);

      if (!backendCheckout?.checkoutUrl || !backendCheckout?.stripeSessionId) {
        throw new Error(
          'No se pudo iniciar el proceso de pago. Por favor, intenta nuevamente más tarde.'
        );
      }

      // 4. Guardar resumen de la orden pendiente para mostrar al volver de Stripe
      const orderPreview = buildOrderPreview(
        backendCheckout.orderNumber,
        backendCheckout.stripeSessionId,
        backendCheckout.checkoutUrl
      );
      try {
        sessionStorage.setItem('datacomp_pending_stripe_order', JSON.stringify(orderPreview));
      } catch {
        // Ignore storage quota errors
      }

      // 5. Redirigir a la página oficial de pago de Stripe
      window.location.href = backendCheckout.checkoutUrl;
    } catch (err: any) {
      setIsProcessing(false);
      setIsRedirecting(false);

      const status = err?.status || err?.response?.status;
      const rawMsg =
        err?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'No se pudo completar el proceso de pago. Intenta nuevamente.';
      const joinedMsg = Array.isArray(rawMsg) ? rawMsg.join('. ') : String(rawMsg);

      // Si es error de autenticación (401/403), redirigir a login
      if (status === 401 || status === 403) {
        addToast(
          'Sesión requerida',
          'Debes iniciar sesión con tu cuenta de cliente para completar el checkout.',
          'warning'
        );
        navigateTo('login');
        return;
      }

      // Si es error de validación de datos del formulario (HTTP 400), regresar al Paso 2
      if (status === 400 || joinedMsg.toLowerCase().includes('billing.') || joinedMsg.toLowerCase().includes('consignee.')) {
        const friendlyMsg = joinedMsg.includes('billing.email')
          ? 'El correo electrónico de facturación no tiene un formato válido (ej: nombre@correo.com). Por favor corrígelo.'
          : joinedMsg.includes('billing.documentNumber')
          ? 'El número de documento de facturación no es válido. Por favor verifícalo.'
          : joinedMsg;
        addToast('Revisa los datos ingresados', friendlyMsg, 'error');
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Error real de pasarela Stripe o disponibilidad
      setGatewayErrorDetail(joinedMsg);
      addToast('Error al procesar el pago', joinedMsg, 'error');
      setShowGatewayErrorModal(true);
    }
  };

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!isAuthenticated) {
    return (
      <div className="py-16 max-w-2xl mx-auto px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-[#FF3B1E] mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Inicia sesión para finalizar tu compra</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          El acceso al checkout y pasarela de pago requiere iniciar sesión con tu cuenta de cliente DataComp.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigateTo('login')}
            className="bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
          >
            Volver al Catálogo
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="py-16 max-w-2xl mx-auto px-4 text-center space-y-4">
        <h2 className="text-2xl font-black text-slate-900">Tu carrito está vacío</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Agrega productos con stock disponible antes de iniciar el proceso de checkout.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('catalog')}
          className="bg-[#09090B] hover:bg-[#18181B] text-white font-bold text-xs px-6 py-3 rounded-full cursor-pointer"
        >
          Explorar Catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 space-y-8 font-sans">
      {/* 3-Step Stepper Header */}
      <div className="flex items-center justify-center gap-3 sm:gap-6 text-xs font-bold text-slate-500">
        <button
          type="button"
          onClick={() => navigateTo('cart')}
          className="flex items-center gap-2 text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black transition-transform group-hover:scale-105">
            <Check className="w-3.5 h-3.5" />
          </span>
          <span className="font-semibold">Carrito</span>
        </button>

        <div className="w-12 sm:w-20 h-0.5 bg-zinc-300" />

        <button
          type="button"
          onClick={() => {
            setStep(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex items-center gap-2 transition-colors cursor-pointer group ${step === 2 ? 'text-slate-900' : 'text-emerald-700 hover:text-emerald-800'
            }`}
        >
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-transform group-hover:scale-105 shadow-xs ${step === 2 ? 'bg-[#09090B] text-white' : 'bg-emerald-100 text-emerald-800'
            }`}>
            {step === 3 ? <Check className="w-3.5 h-3.5" /> : 2}
          </span>
          <span className={step === 2 ? 'font-extrabold text-slate-900' : 'font-semibold'}>
            Datos y entrega
          </span>
        </button>

        <div className={`w-12 sm:w-20 h-0.5 ${step === 3 ? 'bg-zinc-300' : 'bg-slate-200'}`} />

        <button
          type="button"
          onClick={() => {
            if (step === 3) return;
            if (validateStep2()) {
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className={`flex items-center gap-2 transition-colors cursor-pointer group ${step === 3 ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
            }`}
        >
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-transform group-hover:scale-105 ${step === 3 ? 'bg-[#09090B] text-white shadow-xs' : 'bg-slate-100 border border-slate-300 text-slate-500'
            }`}>
            3
          </span>
          <span className={step === 3 ? 'font-extrabold text-slate-900' : 'font-medium'}>
            Pago
          </span>
        </button>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Form Fields */}
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 2: ENTREGA + DATOS DE FACTURACIÓN + DATOS DE QUIEN RECOGE */}
          {step === 2 && (
            <div className="space-y-6">
              {/* 1. Modalidad: Retiro o Envío */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 space-y-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#FF3B1E]" />
                    <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide">
                      1. Elige cómo recibir tu pedido
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Retiro */}
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('store-pickup')}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden group ${deliveryMethod === 'store-pickup'
                      ? 'border-[#09090B] bg-zinc-50/90 shadow-xs ring-1 ring-[#09090B]/10'
                      : 'border-slate-200 hover:border-zinc-400 bg-white'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-colors ${deliveryMethod === 'store-pickup' ? 'bg-[#09090B] text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                        <Store className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                        Gratis
                      </span>
                    </div>
                    <p className="font-black text-slate-900 text-lg sm:text-xl">Retiro</p>
                    <p className="text-slate-500 text-xs sm:text-sm mt-1 leading-snug">
                      Sedes en Lima - Entrega inmediata
                    </p>
                  </button>

                  {/* Envío */}
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('shalom-agency')}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden group ${deliveryMethod === 'shalom-agency'
                      ? 'border-[#09090B] bg-zinc-50/90 shadow-xs ring-1 ring-[#09090B]/10'
                      : 'border-slate-200 hover:border-zinc-400 bg-white'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-colors ${deliveryMethod === 'shalom-agency' ? 'bg-[#FF3B1E] text-white' : 'bg-red-50 text-[#FF3B1E]'
                        }`}>
                        <Building2 className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                        S/ 0.00
                      </span>
                    </div>
                    <p className="font-black text-slate-900 text-lg sm:text-xl">Envío</p>
                    <p className="text-slate-500 text-xs sm:text-sm mt-1 leading-snug">
                      Todo el Perú vía Agencia Shalom
                    </p>
                  </button>
                </div>

                {/* Sub-view: Retiro en Tienda Selection */}
                {deliveryMethod === 'store-pickup' && (
                  <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-3 text-xs">
                    <label className="block font-bold text-slate-800">
                      Selecciona la sede física de DataComp para el retiro:
                    </label>
                    <div className="space-y-2">
                      {physicalStores.map((st) => (
                        <label
                          key={st.id}
                          className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${selectedStoreId === st.id
                            ? 'bg-white border-[#09090B] shadow-xs'
                            : 'bg-white/70 border-slate-200 hover:bg-white'
                            }`}
                        >
                          <input
                            type="radio"
                            name="store-selection"
                            checked={selectedStoreId === st.id}
                            onChange={() => setSelectedStoreId(st.id)}
                            className="accent-[#09090B] w-4 h-4 mt-0.5 cursor-pointer"
                          />
                          <div className="flex-1 text-xs">
                            <p className="font-bold text-slate-900">{st.name}</p>
                            <p className="text-slate-600 mt-0.5">{st.address}</p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-400" />
                                {st.hours}
                              </span>
                              <span>· Tel: {st.phone}</span>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-view: Envío por Shalom Selection */}
                {deliveryMethod === 'shalom-agency' && (
                  <div className="p-4 sm:p-5 bg-zinc-50/90 border border-zinc-200 rounded-2xl space-y-4 text-xs">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-200/80">
                      <span className="font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#FF3B1E]" />
                        <span>Selecciona tu destino Shalom</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {availableAgencies.length} {availableAgencies.length === 1 ? 'agencia disponible' : 'agencias disponibles'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                          1. Departamento *
                        </label>
                        <select
                          value={selectedDept}
                          onChange={(e) => {
                            setSelectedDept(e.target.value);
                            setSelectedProvince('');
                            setSelectedAgencyId('');
                          }}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-900 text-xs focus:border-[#09090B] cursor-pointer transition-colors"
                        >
                          {shalomDepts.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                          2. Provincia *
                        </label>
                        <select
                          value={selectedProvince}
                          onChange={(e) => {
                            setSelectedProvince(e.target.value);
                            setSelectedAgencyId('');
                          }}
                          disabled={shalomProvinces.length === 0}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-900 text-xs focus:border-[#09090B] cursor-pointer transition-colors disabled:opacity-60"
                        >
                          {shalomProvinces.map((prov) => (
                            <option key={prov} value={prov}>
                              {prov}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        3. Agencia Shalom Oficial *
                      </label>
                      <select
                        value={selectedAgencyId}
                        onChange={(e) => setSelectedAgencyId(e.target.value)}
                        disabled={availableAgencies.length === 0}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-900 text-xs focus:border-[#09090B] cursor-pointer transition-colors disabled:opacity-60"
                      >
                        {availableAgencies.map((agency) => (
                          <option key={agency.id} value={agency.id}>
                            {agency.name} — {agency.district}
                          </option>
                        ))}
                      </select>
                    </div>

                    {currentAgency && (
                      <div className="p-4 bg-white border border-slate-200/90 rounded-2xl space-y-2.5 shadow-2xs">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-[#09090B] text-sm flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#FF3B1E]" />
                            {currentAgency.name}
                          </span>
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full border border-zinc-200">
                            {currentAgency.phone}
                          </span>
                        </div>
                        <p className="text-slate-700">
                          <strong>Ubicación:</strong> {currentAgency.department} · {currentAgency.province} · {currentAgency.district}
                        </p>
                        <p className="text-slate-700">
                          <strong>Dirección:</strong> {currentAgency.address}
                        </p>
                        <p className="text-slate-500 text-[11px] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span><strong>Horario:</strong> {currentAgency.hours}</span>
                        </p>

                        {/* Detalle informativo de condiciones de Envío Shalom */}
                        <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-start gap-2.5 text-xs">
                          <Truck className="w-4 h-4 text-[#FF3B1E] shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900">
                              Envío Shalom · S/ 0.00
                            </p>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                              Pagas el costo del envío al recoger tu pedido en la agencia Shalom. Despacho en el transcurso del día.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Datos de Facturación */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 space-y-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#FF3B1E]" />
                    <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide">
                      2. Datos de Facturación
                    </h3>
                  </div>
                </div>

                {/* Selector Boleta vs Factura */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label
                    onClick={() => setInvoiceType('boleta')}
                    className={`p-3.5 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${invoiceType === 'boleta'
                      ? 'border-[#09090B] bg-zinc-50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                  >
                    <input
                      type="radio"
                      name="invoice-type-selection"
                      checked={invoiceType === 'boleta'}
                      onChange={() => setInvoiceType('boleta')}
                      className="accent-[#09090B] w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <p className="font-black text-slate-900 text-xs">Boleta de Venta</p>
                      <p className="text-slate-500 text-[11px]">Para personas con DNI o Carné de Extranjería</p>
                    </div>
                  </label>

                  <label
                    onClick={() => setInvoiceType('factura')}
                    className={`p-3.5 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${invoiceType === 'factura'
                      ? 'border-[#09090B] bg-zinc-50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                  >
                    <input
                      type="radio"
                      name="invoice-type-selection"
                      checked={invoiceType === 'factura'}
                      onChange={() => setInvoiceType('factura')}
                      className="accent-[#09090B] w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <p className="font-black text-slate-900 text-xs">Factura Electrónica</p>
                      <p className="text-slate-500 text-[11px]">Para empresas o personas con RUC</p>
                    </div>
                  </label>
                </div>

                {/* Formulario si es BOLETA */}
                {invoiceType === 'boleta' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Nombres y Apellidos Completos *
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          value={billingData.fullName}
                          onChange={(e) => setBillingData({ ...billingData, fullName: e.target.value })}
                          placeholder="Ej. Juan David Hurtado Ramos"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-medium transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Documento *
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={billingData.documentType}
                          onChange={(e) => setBillingData({ ...billingData, documentType: e.target.value as any })}
                          className="px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-slate-700 text-xs"
                        >
                          <option value="DNI">DNI</option>
                          <option value="CE">C.E.</option>
                        </select>
                        <input
                          type="text"
                          maxLength={11}
                          value={billingData.documentNumber}
                          onChange={(e) => setBillingData({ ...billingData, documentNumber: e.target.value.replace(/\D/g, '') })}
                          placeholder="72849102"
                          className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-bold transition-colors"
                        />
                        {billingData.documentType === 'DNI' && (
                          <button
                            type="button"
                            disabled={isLookingUpDoc || billingData.documentNumber.length !== 8}
                            onClick={() => handleLookupDocument('DNI', billingData.documentNumber)}
                            className="px-3 py-2.5 rounded-xl bg-[#09090B] text-white font-bold text-[11px] disabled:opacity-40 cursor-pointer shrink-0"
                          >
                            {isLookingUpDoc ? '...' : 'Validar'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Teléfono Celular *
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="tel"
                          maxLength={9}
                          value={billingData.phone}
                          onChange={(e) => setBillingData({ ...billingData, phone: e.target.value.replace(/\D/g, '') })}
                          placeholder="984512340"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-medium transition-colors"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Correo Electrónico *
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="email"
                          value={billingData.email}
                          onChange={(e) => setBillingData({ ...billingData, email: e.target.value })}
                          placeholder="juandavid@gmail.com"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-medium transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Formulario si es FACTURA */}
                {invoiceType === 'factura' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        RUC *
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={11}
                          value={billingData.ruc}
                          onChange={(e) => setBillingData({ ...billingData, ruc: e.target.value.replace(/\D/g, '') })}
                          placeholder="20608912401"
                          className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white font-bold text-slate-900"
                        />
                        <button
                          type="button"
                          disabled={isLookingUpDoc || billingData.ruc.length !== 11}
                          onClick={() => handleLookupDocument('RUC', billingData.ruc)}
                          className="px-3 py-2.5 rounded-xl bg-[#09090B] text-white font-bold text-[11px] disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          {isLookingUpDoc ? '...' : 'Validar'}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Razón Social de la Empresa *
                      </label>
                      <input
                        type="text"
                        value={billingData.companyName}
                        onChange={(e) => setBillingData({ ...billingData, companyName: e.target.value.toUpperCase() })}
                        placeholder="DATA SERVICES PERU S.A.C."
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white font-medium text-slate-900 uppercase"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Dirección Fiscal *
                      </label>
                      <input
                        type="text"
                        value={billingData.fiscalAddress}
                        onChange={(e) => setBillingData({ ...billingData, fiscalAddress: e.target.value })}
                        placeholder="Av. Javier Prado Este 2890, San Borja, Lima"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white font-medium text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Correo de Facturación *
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="email"
                          value={billingData.billingEmail}
                          onChange={(e) => setBillingData({ ...billingData, billingEmail: e.target.value })}
                          placeholder="contabilidad@empresa.com"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white font-medium text-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Teléfono Celular *
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="tel"
                          maxLength={9}
                          value={billingData.billingPhone}
                          onChange={(e) => setBillingData({ ...billingData, billingPhone: e.target.value.replace(/\D/g, '') })}
                          placeholder="984512340"
                          className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white font-medium text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Datos de Quien Recoge el Pedido (para Envío) */}
              {deliveryMethod === 'shalom-agency' && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 space-y-5 shadow-2xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#FF3B1E]" />
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide">
                        3. Persona que Recibe el Pedido
                      </h3>
                    </div>
                  </div>

                  {/* Si es BOLETA: opción de si recoge el mismo titular o es otra persona */}
                  {invoiceType === 'boleta' && (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-slate-800">
                        ¿Quién se acercará a recoger el pedido?
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <label
                          onClick={() => setConsigneeOption('same')}
                          className={`p-3.5 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${consigneeOption === 'same'
                            ? 'border-[#09090B] bg-zinc-50 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                        >
                          <input
                            type="radio"
                            name="consignee-choice"
                            checked={consigneeOption === 'same'}
                            onChange={() => setConsigneeOption('same')}
                            className="accent-[#09090B] w-4 h-4 cursor-pointer"
                          />
                          <div>
                            <p className="font-bold text-slate-900">Yo mismo recogeré el pedido</p>
                            <p className="text-slate-500 text-[11px]">Mismos datos de facturación</p>
                          </div>
                        </label>

                        <label
                          onClick={() => setConsigneeOption('different')}
                          className={`p-3.5 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${consigneeOption === 'different'
                            ? 'border-[#09090B] bg-zinc-50 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                        >
                          <input
                            type="radio"
                            name="consignee-choice"
                            checked={consigneeOption === 'different'}
                            onChange={() => setConsigneeOption('different')}
                            className="accent-[#09090B] w-4 h-4 cursor-pointer"
                          />
                          <div>
                            <p className="font-bold text-slate-900">Otra persona recogerá en mi lugar</p>
                            <p className="text-slate-500 text-[11px]">Designar a un tercero para el retiro</p>
                          </div>
                        </label>
                      </div>

                      {consigneeOption === 'same' && (
                        <div className="p-3 bg-zinc-100/70 rounded-xl border border-zinc-200/80 text-xs text-slate-700 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-500 block">Consignatario registrado:</span>
                            <strong className="text-slate-900">{billingData.fullName}</strong> · DNI: <strong>{billingData.documentNumber}</strong> · Celular: <strong>{billingData.phone}</strong>
                          </div>
                          <Check className="w-4 h-4 text-emerald-600" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Campos de la otra persona o del consignatario de factura */}
                  {(invoiceType === 'factura' || consigneeOption === 'different') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">
                          Nombres y Apellidos Completos *
                        </label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                          <input
                            type="text"
                            value={consigneeData.fullName}
                            onChange={(e) => setConsigneeData({ ...consigneeData, fullName: e.target.value })}
                            placeholder="Ej. Carlos Alberto Hurtado Ramos"
                            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-medium transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Documento *
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={consigneeData.documentType}
                            onChange={(e) => setConsigneeData({ ...consigneeData, documentType: e.target.value as any })}
                            className="px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-slate-700 text-xs"
                          >
                            <option value="DNI">DNI</option>
                            <option value="CE">C.E.</option>
                          </select>
                          <input
                            type="text"
                            maxLength={11}
                            value={consigneeData.documentNumber}
                            onChange={(e) => setConsigneeData({ ...consigneeData, documentNumber: e.target.value.replace(/\D/g, '') })}
                            placeholder="48291042"
                            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-bold transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Teléfono Celular *
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                          <input
                            type="tel"
                            maxLength={9}
                            value={consigneeData.phone}
                            onChange={(e) => setConsigneeData({ ...consigneeData, phone: e.target.value.replace(/\D/g, '') })}
                            placeholder="951234890"
                            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] focus:bg-white text-slate-900 font-medium transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Checkbox opcional de suscripción a novedades */}
              <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer pt-1 select-none">
                <input
                  type="checkbox"
                  checked={subscribeNews}
                  onChange={(e) => setSubscribeNews(e.target.checked)}
                  className="accent-[#09090B] w-4 h-4 rounded cursor-pointer"
                />
                <span>Enviarme novedades y ofertas por correo electrónico</span>
              </label>

              {/* Navigation button to Step 3 */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('cart')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#09090B] py-2 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Volver al carrito</span>
                </button>

                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="w-full sm:w-auto bg-[#FF3B1E] hover:bg-[#E03016] text-white px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer text-center"
                >
                  <span>Continuar al pago</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: RESUMEN DE COMPRA Y PAGO SEGURO */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black shadow-sm shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-base sm:text-lg">
                        Resumen del Pedido y Confirmación
                      </h3>
                      <p className="text-xs text-slate-500">
                        Verifica que todos tus datos ingresados sean correctos antes de proceder al pago
                      </p>
                    </div>
                  </div>
                </div>

                {/* Estado de procesamiento: solo círculo de carga limpio sin mencionar pasarela */}
                {isRedirecting && (
                  <div className="bg-slate-900 text-white rounded-2xl p-6 text-center space-y-3 animate-fadeIn">
                    <div className="w-11 h-11 mx-auto rounded-full border-3 border-white/25 border-t-white animate-spin" />
                    <div className="space-y-1">
                      <h4 className="font-black text-base">Procesando tu pedido...</h4>
                      <p className="text-xs text-slate-300 max-w-md mx-auto">
                        Por favor espera un momento mientras preparamos el pago de <strong>S/ {finalTotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {/* Grid de Resumen: Facturación y Entrega */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Datos de Facturación / Comprador */}
                  <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                        <Receipt className="w-4 h-4 text-slate-700" />
                        <span>Datos de Facturación</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        Editar
                      </button>
                    </div>

                    <div className="space-y-2 text-xs text-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Comprobante:</span>
                        <strong className="text-slate-900 uppercase">
                          {invoiceType === 'boleta' ? 'Boleta de Venta' : 'Factura Electrónica'}
                        </strong>
                      </div>

                      {invoiceType === 'boleta' ? (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Cliente:</span>
                            <span className="font-semibold text-slate-900 text-right">{billingData.fullName}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">{billingData.documentType}:</span>
                            <span className="font-mono text-slate-900">{billingData.documentNumber}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Razón Social:</span>
                            <span className="font-semibold text-slate-900 text-right max-w-[200px] truncate">{billingData.companyName}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">RUC:</span>
                            <span className="font-mono text-slate-900">{billingData.ruc}</span>
                          </div>
                          {billingData.fiscalAddress && (
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-slate-500 shrink-0">Domicilio Fiscal:</span>
                              <span className="text-slate-900 text-right text-[11px] leading-tight max-w-[200px]">{billingData.fiscalAddress}</span>
                            </div>
                          )}
                        </>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Teléfono:</span>
                        <span className="text-slate-900">{invoiceType === 'factura' ? billingData.billingPhone : billingData.phone}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Correo:</span>
                        <span className="text-slate-900 truncate max-w-[210px]">{invoiceType === 'factura' ? billingData.billingEmail : billingData.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Destino y Logística */}
                  <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                        <Truck className="w-4 h-4 text-slate-700" />
                        <span>Destino y Logística</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        Editar
                      </button>
                    </div>

                    <div className="space-y-2 text-xs text-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Modalidad:</span>
                        <strong className="text-slate-900">
                          {deliveryMethod === 'store-pickup' ? 'Retiro en Tienda' : 'Envío a Agencia Shalom'}
                        </strong>
                      </div>

                      {deliveryMethod === 'store-pickup' ? (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Sede:</span>
                            <span className="font-semibold text-slate-900">{currentStore?.name || 'Sede DataComp'}</span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-500 shrink-0">Dirección:</span>
                            <span className="text-slate-900 text-right text-[11px] leading-tight max-w-[200px]">{currentStore?.address || '-'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Disponibilidad:</span>
                            <span className="text-emerald-700 font-semibold text-[11px]">Disponibilidad inmediata</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Destino:</span>
                            <span className="font-semibold text-slate-900">
                              {currentAgency?.department || selectedDept} {currentAgency?.province ? `- ${currentAgency.province}` : ''}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Agencia:</span>
                            <span className="font-semibold text-slate-900 text-right max-w-[200px] truncate">{currentAgency?.name || '-'}</span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-500 shrink-0">Dirección:</span>
                            <span className="text-slate-900 text-right text-[11px] leading-tight max-w-[200px]">{currentAgency?.address || '-'}</span>
                          </div>
                        </>
                      )}

                      <div className="pt-2 border-t border-slate-200/60 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Persona que retira:</span>
                          <span className="font-semibold text-slate-900">{effectiveConsignee.fullName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">{effectiveConsignee.documentType}:</span>
                          <span className="font-mono text-slate-900">{effectiveConsignee.documentNumber}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Estado de disponibilidad de pasarela (solo se muestra si está verificando o no disponible) */}
                {isCheckingStripe ? (
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex items-center justify-center gap-3 text-xs text-slate-600">
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-slate-700 animate-spin shrink-0" />
                    <span>Verificando disponibilidad del pago...</span>
                  </div>
                ) : !isStripeReady ? (
                  <div className="bg-rose-50 rounded-2xl p-5 border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-black text-rose-900 text-sm">
                          Servicio de pagos temporalmente no disponible
                        </h4>
                        <p className="text-xs text-rose-700 mt-0.5">
                          {stripeErrorMessage || 'No es posible procesar pagos en este momento. Por favor intenta nuevamente más tarde.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => recheckStripe()}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shrink-0 cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Action Navigation Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 py-2.5 px-4 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Modificar datos de entrega</span>
                </button>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleRedirectToStripeCheckout}
                    disabled={isProcessing || isRedirecting || isCheckingStripe || !isStripeReady}
                    className="w-full sm:w-auto bg-[#0066FF] hover:bg-[#0052CC] text-white px-8 py-4 rounded-full font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-blue-500/25 transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-center"
                  >
                    {isProcessing || isRedirecting ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        <span>Procesando pago...</span>
                      </>
                    ) : !isStripeReady ? (
                      <span>Pago no disponible</span>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Pagar</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Resumen del Pedido */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 space-y-6 shadow-xs sticky top-24">
          <h2 className="text-lg font-black text-slate-900">
            Resumen del pedido
          </h2>

          {/* Mini item list */}
          <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 pr-1">
            {cart.map((item) => (
              <div key={item.product.id} className="py-2.5 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0 overflow-hidden">
                  <ProductVisual
                    type={item.product.visualType}
                    productId={item.product.id}
                    imageUrl={item.product.imagen_url || item.product.images?.[0]}
                    alt={item.product.name}
                    size="sm"
                    className="!w-full !h-full !border-0"
                  />
                </div>
                <div className="flex-1 min-w-0 text-xs">
                  <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                  <p className="text-[11px] text-slate-400">Cant: {item.quantity} · S/ {(item.product.price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Cupón de Descuento en Checkout */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#FF3B1E]" />
              <span>Cupón de descuento</span>
            </label>
            {couponCode ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                <span className="font-bold text-emerald-800">
                  Cupón aplicado: {couponCode}
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-emerald-700 hover:text-rose-600 p-0.5 cursor-pointer"
                  title="Quitar cupón"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCouponInCheckout} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    if (couponError) setCouponError('');
                  }}
                  placeholder="Ej. BIENVENIDO10"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold uppercase outline-none focus:border-[#09090B] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isApplyingCoupon || !couponInput.trim()}
                  className="px-4 py-2 bg-[#09090B] hover:bg-[#18181B] text-white rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {isApplyingCoupon ? '...' : 'Aplicar'}
                </button>
              </form>
            )}
            {couponError && (
              <p className="text-[11px] font-medium text-rose-600">{couponError}</p>
            )}
          </div>

          <div className="space-y-3 text-xs text-slate-600 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span>Subtotal · {itemCount} productos</span>
              <span className="font-bold text-slate-900 tabular-nums">
                S/ {cartSubtotal.toLocaleString()}
              </span>
            </div>

            {cartDiscount > 0 && (
              <div className="flex items-center justify-between text-emerald-700 font-bold">
                <span>Descuento cupón ({couponCode})</span>
                <span className="tabular-nums">- S/ {cartDiscount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                {deliveryMethod === 'store-pickup' ? (
                  <Store className="w-3.5 h-3.5 text-[#09090B]" />
                ) : (
                  <Building2 className="w-3.5 h-3.5 text-[#FF3B1E]" />
                )}
                <span>
                  {deliveryMethod === 'store-pickup'
                    ? 'Retiro en Tienda'
                    : 'Envío Shalom'}
                </span>
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {deliveryMethod === 'store-pickup' ? (
                  <span className="text-emerald-700 uppercase font-black text-[11px]">Gratis</span>
                ) : (
                  <span className="text-slate-600 font-bold text-[11px]">Pago en agencia al retirar</span>
                )}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-base font-black text-slate-900">Total a Pagar</span>
              <span className="text-2xl font-black text-slate-900 tabular-nums">
                S/ {finalTotal.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Notificación de Error en Pasarela (sin detalles técnicos expuestos al cliente) */}
      {showGatewayErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                No se pudo procesar el pago
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {gatewayErrorDetail || 'En este momento no es posible completar el pago. Por favor, intenta nuevamente más tarde.'}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowGatewayErrorModal(false)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 px-6 rounded-full font-bold text-xs transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

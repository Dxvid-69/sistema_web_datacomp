import React, { useMemo, useState } from 'react';
import {
  AdminSection,
  Product,
  Category,
  CategoryId,
  Order,
  OrderStatus,
  AdminNotification,
  AdminCustomer,
  Marca,
  Subcategoria,
  Inventario,
  MovimientoInventario,
  SedeRetiro,
  ShalomAgencia,
  Pago,
  PagoEvento,
  Envio,
  ComprobanteSerie,
  Comprobante,
  ProductoResena,
  Cupon,
  ProductoPromocion,
  Usuario,
  Rol,
  Auditoria,
  Especificacion,
  Proveedor,
  Compra,
  CompraEstado
} from '@/shared/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/entities/admin/api/admin.api';
import { mapBackendProductToUiProduct } from '@/entities/product/lib/product.mapper';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import { AdminSidebar } from '@/widgets/admin-sidebar';
import { AdminHeader } from '@/widgets/admin-header';
import { AdminDashboardSection } from '@/pages/admin/sections/AdminDashboardSection';
import { AdminProductosSection } from '@/pages/admin/sections/AdminProductsSection';
import { AdminCategoriasSection } from '@/pages/admin/sections/AdminCategoriasSection';
import { AdminSubcategoriasSection } from '@/pages/admin/sections/AdminSubcategoriasSection';
import { AdminMarcasSection } from '@/pages/admin/sections/AdminBrandsSection';
import { AdminProductoEspecificacionesSection } from '@/pages/admin/sections/AdminProductoEspecificacionesSection';
import { AdminReclamosSection, AdminGarantiasSection } from '@/pages/admin/sections/AdminReclamosGarantiasSection';
import { AdminProductoPromocionesSection } from '@/pages/admin/sections/AdminProductoPromocionesSection';
import { AdminInventariosSection } from '@/pages/admin/sections/AdminInventariosSection';
import { AdminMovimientosInventarioSection } from '@/pages/admin/sections/AdminMovimientosInventarioSection';
import { AdminComprasSection } from '@/pages/admin/sections/AdminComprasSection';
import { AdminProveedoresSection } from '@/pages/admin/sections/AdminProveedoresSection';
import { AdminPedidosSection } from '@/pages/admin/sections/AdminOrdersSection';
import { AdminEnviosSection } from '@/pages/admin/sections/AdminEnviosSection';
import { AdminSedesRetiroSection } from '@/pages/admin/sections/AdminSedesRetiroSection';
import { AdminShalomAgenciasSection } from '@/pages/admin/sections/AdminShalomAgenciasSection';
import { AdminComprobantesSection } from '@/pages/admin/sections/AdminComprobantesSection';
import { AdminComprobanteSeriesSection } from '@/pages/admin/sections/AdminComprobanteSeriesSection';
import { AdminPagosSection } from '@/pages/admin/sections/AdminPagosSection';
import { AdminPagoEventosSection } from '@/pages/admin/sections/AdminPagoEventosSection';
import { AdminClientesSection } from '@/pages/admin/sections/AdminClientesSection';
import { AdminProductoResenasSection } from '@/pages/admin/sections/AdminReviewsSection';
import { AdminCuponesSection } from '@/pages/admin/sections/AdminCuponesSection';
import { AdminUsuariosSection } from '@/pages/admin/sections/AdminUsuariosSection';
import { AdminRolesSection } from '@/pages/admin/sections/AdminRolesSection';
import { AdminAuditoriasSection } from '@/pages/admin/sections/AdminAuditSection';
import { AdminNotificationsSection } from '@/pages/admin/sections/AdminNotificationsSection';
import { AdminProfileSection } from '@/pages/admin/sections/AdminProfileSection';
import { AdminConfiguracionTiendaSection } from '@/pages/admin/sections/AdminSettingsSection';
import { AdminReporteVentasSection } from '@/pages/admin/sections/AdminReporteVentasSection';
import { AdminReporteInventarioSection } from '@/pages/admin/sections/AdminReporteInventarioSection';
import { motion, AnimatePresence } from 'motion/react';

function toArray<T = any>(input: any): T[] {
  if (Array.isArray(input)) return input;
  if (input && Array.isArray(input.data)) return input.data;
  return [];
}

function extractErrMsg(err: any, fallback: string): string {
  if (typeof err?.detail === 'string' && err.detail.trim()) return err.detail;
  const msg = err?.response?.data?.detail || err?.response?.data?.message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string' && msg.trim()) return msg;
  return err?.message || fallback;
}

export const AdminLayout: React.FC = () => {
  const { isAdmin, openOrderDetail } = useAuth();
  const { addToast } = useShop();
  const queryClient = useQueryClient();

  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const forSections = (...sections: AdminSection[]) => ({
    enabled: isAdmin && sections.includes(activeSection),
    staleTime: 60_000,
  });

  // ==========================================================================
  // Live PostgreSQL Queries via Admin REST API (Lazy-loaded per active section)
  // ==========================================================================
  const { data: remoteProducts } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () => adminApi.listProducts({ limit: 500 }),
    ...forSections(
      'dashboard',
      'productos',
      'producto_especificaciones',
      'inventarios',
      'movimientos_inventario',
      'compras',
      'pedidos',
      'producto_resenas',
      'producto_promociones',
      'reporte_ventas',
      'reporte_inventario',
      'garantias'
    ),
  });

  const { data: remoteCategories = [] } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => adminApi.listCategories(),
    ...forSections('productos', 'categorias', 'subcategorias', 'reporte_inventario'),
  });

  const { data: remoteSubcategories = [] } = useQuery({
    queryKey: ['admin', 'subcategories'],
    queryFn: () => adminApi.listSubcategories(),
    ...forSections('productos', 'subcategorias'),
  });

  const { data: remoteBrands = [] } = useQuery({
    queryKey: ['admin', 'brands'],
    queryFn: () => adminApi.listBrands(),
    ...forSections('productos', 'marcas', 'reporte_inventario'),
  });

  const { data: remoteSpecs = [] } = useQuery({
    queryKey: ['admin', 'specifications'],
    queryFn: () => adminApi.listSpecifications(),
    ...forSections('producto_especificaciones', 'productos'),
  });

  const { data: remoteProductSpecs = [] } = useQuery({
    queryKey: ['admin', 'product-specifications'],
    queryFn: () => adminApi.listProductSpecifications(),
    ...forSections('producto_especificaciones'),
  });

  const { data: remoteInventory } = useQuery({
    queryKey: ['admin', 'inventory'],
    queryFn: () => adminApi.listInventory({ limit: 500 }),
    ...forSections('dashboard', 'inventarios', 'reporte_inventario'),
  });

  const { data: remoteMovements } = useQuery({
    queryKey: ['admin', 'inventory-movements'],
    queryFn: () => adminApi.listInventoryMovements({ limit: 200 }),
    ...forSections('movimientos_inventario', 'reporte_inventario'),
  });

  const { data: remoteSuppliers } = useQuery({
    queryKey: ['admin', 'suppliers'],
    queryFn: () => adminApi.listSuppliers({ limit: 200 }),
    ...forSections('proveedores', 'compras'),
  });

  const { data: remotePurchases } = useQuery({
    queryKey: ['admin', 'purchases'],
    queryFn: () => adminApi.listPurchases({ limit: 200 }),
    ...forSections('compras'),
  });

  const { data: remoteOrders } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: () => adminApi.listOrders({ limit: 200 }),
    ...forSections(
      'dashboard',
      'pedidos',
      'envios',
      'comprobantes',
      'pagos',
      'clientes',
      'reporte_ventas'
    ),
  });

  const { data: remoteShippings = [] } = useQuery({
    queryKey: ['admin', 'shipping'],
    queryFn: () => adminApi.listShippings(),
    ...forSections('envios', 'pedidos'),
  });

  const { data: remotePickups = [] } = useQuery({
    queryKey: ['admin', 'pickup-locations'],
    queryFn: () => adminApi.listPickupLocations(),
    ...forSections('sedes_retiro', 'envios'),
  });

  const { data: remoteAgencies = [] } = useQuery({
    queryKey: ['admin', 'shalom-agencies'],
    queryFn: () => adminApi.listShalomAgencies(),
    ...forSections('shalom_agencias', 'envios'),
  });

  const { data: remoteReceipts = [] } = useQuery({
    queryKey: ['admin', 'receipts'],
    queryFn: () => adminApi.listReceipts(),
    ...forSections('comprobantes', 'reporte_ventas'),
  });

  const { data: remoteSeries = [] } = useQuery({
    queryKey: ['admin', 'series'],
    queryFn: () => adminApi.listSeries(),
    ...forSections('comprobante_series', 'comprobantes'),
  });

  const { data: remotePayments = [] } = useQuery({
    queryKey: ['admin', 'payments'],
    queryFn: () => adminApi.listPayments(),
    ...forSections('pagos', 'pago_eventos', 'reporte_ventas'),
  });

  const { data: remotePaymentEvents = [] } = useQuery({
    queryKey: ['admin', 'payment-events'],
    queryFn: () => adminApi.listPaymentEvents(),
    ...forSections('pago_eventos'),
  });

  const { data: remoteCustomers } = useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: () => adminApi.listCustomers({ limit: 200 }),
    ...forSections('dashboard', 'clientes', 'pedidos'),
  });

  const { data: remoteReviews } = useQuery({
    queryKey: ['admin', 'reviews'],
    queryFn: () => adminApi.listReviews({ limit: 200 }),
    ...forSections('producto_resenas'),
  });

  const { data: remotePromotions = [] } = useQuery({
    queryKey: ['admin', 'promotions'],
    queryFn: () => adminApi.listPromotions(),
    ...forSections('producto_promociones'),
  });

  const { data: remoteCoupons = [] } = useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: () => adminApi.listCoupons(),
    ...forSections('cupones'),
  });

  const { data: remoteUsers } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.listUsers({ limit: 100 }),
    ...forSections('usuarios', 'roles'),
  });

  const { data: remoteRoles = [] } = useQuery({
    queryKey: ['admin', 'roles'],
    queryFn: () => adminApi.listRoles(),
    ...forSections('roles', 'usuarios'),
  });

  const { data: remoteAudits } = useQuery({
    queryKey: ['admin', 'audits'],
    queryFn: () => adminApi.listAudits({ limit: 200 }),
    ...forSections('auditorias'),
  });

  // ==========================================================================
  // Mappers from Backend DTOs -> Admin UI Entities
  // ==========================================================================
  const specsByProductId = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const row of toArray(remoteProductSpecs)) {
      const pid = String(row.productId);
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid)!.push(row);
    }
    return map;
  }, [remoteProductSpecs]);

  const productsList: Product[] = useMemo(() => {
    const rows = toArray(remoteProducts);
    return rows.map((raw: any) => {
      const mapped = mapBackendProductToUiProduct(raw);
      const assigned = specsByProductId.get(String(raw.id)) || [];
      return {
        ...mapped,
        categoria_id: raw.categoryId,
        categoria_nombre: raw.category,
        subcategoria_id: raw.subcategoryId,
        subcategoria_nombre: raw.subcategory,
        marca_id: raw.brandId,
        marca_nombre: raw.brand,
        created_at: raw.createdAt,
        specs: assigned.map((s: any) => ({ name: s.specificationName, value: s.value })),
        especificaciones: assigned.map((s: any, idx: number) => ({
          id: idx + 1,
          producto_id: s.productId,
          especificacion_id: s.specificationId,
          nombre: s.specificationName,
          name: s.specificationName,
          grupo: s.specificationGroup || s.group,
          unidad: s.specificationUnit || s.unit,
          valor: s.value,
          value: s.value,
          posicion: s.position ?? idx,
        })),
      };
    });
  }, [remoteProducts, specsByProductId]);

  const categoriesList: Category[] = useMemo(() => {
    return toArray(remoteCategories).map((c: any) => ({
      id: String(c.id),
      name: c.name || c.nombre,
      nombre: c.name || c.nombre,
      description: c.description || c.descripcion || '',
      descripcion: c.description || c.descripcion || '',
      imagen_url: c.imagen_url || null,
      activo: Boolean(c.active ?? true),
      created_at: c.createdAt,
    }));
  }, [remoteCategories]);

  const subcategoriesList: Subcategoria[] = useMemo(() => {
    return toArray(remoteSubcategories).map((s: any) => ({
      id: String(s.id),
      categoria_id: String(s.categoryId),
      categoria_nombre: s.categoryName || '',
      nombre: s.name,
      descripcion: s.description || '',
      activo: Boolean(s.active ?? true),
      created_at: s.createdAt,
    }));
  }, [remoteSubcategories]);

  const brandsList: Marca[] = useMemo(() => {
    return toArray(remoteBrands).map((b: any) => ({
      id: String(b.id),
      nombre: b.name,
      activo: Boolean(b.active ?? true),
      created_at: b.createdAt,
    }));
  }, [remoteBrands]);

  const especificacionesList: Especificacion[] = useMemo(() => {
    return toArray(remoteSpecs).map((e: any) => ({
      id: String(e.id),
      nombre: e.name,
      grupo: e.group || 'General',
      unidad: e.unit || null,
      descripcion: e.description || '',
      activo: Boolean(e.active ?? true),
      productCount: typeof e.productCount === 'number' ? e.productCount : undefined,
      created_at: e.createdAt,
    }));
  }, [remoteSpecs]);

  const inventoriesList: Inventario[] = useMemo(() => {
    return toArray(remoteInventory).map((inv: any) => ({
      producto_id: String(inv.productId),
      producto_sku: inv.sku,
      producto_nombre: inv.productName,
      stock_actual: Number(inv.stock ?? 0),
      stock_reservado: Number(inv.reservedStock ?? 0),
      stock_minimo: Number(inv.minimumStock ?? 5),
      ubicacion: 'Almacén Central',
      created_at: inv.createdAt || inv.updatedAt,
      updated_at: inv.updatedAt,
    }));
  }, [remoteInventory]);

  const movementsList: MovimientoInventario[] = useMemo(() => {
    return toArray(remoteMovements).map((m: any) => ({
      id: String(m.id),
      producto_id: String(m.productId),
      producto_sku: m.productSku,
      producto_nombre: m.productName,
      compra_id: m.purchaseId || null,
      pedido_id: m.orderId || null,
      tipo: m.type,
      cantidad: Number(m.quantity ?? 0),
      stock_anterior: m.stockBefore,
      stock_nuevo: m.stockAfter,
      reservado_anterior: m.reservedBefore,
      reservado_nuevo: m.reservedAfter,
      motivo: m.reason || '',
      usuario_nombre: m.userName || 'Sistema',
      created_at: m.createdAt,
    }));
  }, [remoteMovements]);

  const proveedoresList: Proveedor[] = useMemo(() => {
    return toArray(remoteSuppliers).map((p: any) => ({
      id: String(p.id),
      nombre: p.name,
      ruc: p.ruc || '',
      telefono: p.phone || '',
      email: p.email || '',
      direccion: p.address || '',
      contacto: p.contact || '',
      contacto_nombre: p.contact || '',
      activo: Boolean(p.active ?? true),
      created_at: p.createdAt,
    }));
  }, [remoteSuppliers]);

  const comprasList: Compra[] = useMemo(() => {
    return toArray(remotePurchases).map((c: any) => ({
      id: String(c.id),
      numero: c.number,
      proveedor_id: String(c.supplierId),
      proveedor_nombre: c.supplierName,
      usuario_id: c.userId ? String(c.userId) : '1',
      fecha: c.date,
      moneda: c.currency || 'PEN',
      subtotal: parseFloat(c.subtotal) || 0,
      impuesto: parseFloat(c.tax) || 0,
      total: parseFloat(c.total) || 0,
      estado: c.status as CompraEstado,
      recibida_en: c.receivedAt || null,
      created_at: c.createdAt,
      detalles: (c.details || []).map((d: any) => ({
        id: String(d.id),
        producto_id: String(d.productId),
        producto_sku: d.sku,
        producto_nombre: d.productName,
        cantidad: Number(d.quantity),
        costo_unitario: parseFloat(d.unitCost) || 0,
        subtotal: parseFloat(d.subtotal) || 0,
      })),
    }));
  }, [remotePurchases]);

  const adminOrders: Order[] = useMemo(() => {
    return toArray(remoteOrders).map((o: any) => {
      const fullName = o.customer?.name || o.billing?.legalName || 'Cliente DataComp';
      const parts = fullName.trim().split(' ');
      const firstName = parts[0] || fullName;
      const lastName = parts.slice(1).join(' ');
      const items = (o.details || []).map((d: any) => ({
        product: {
          id: String(d.productId),
          name: d.productName,
          sku: d.productSku,
          price: parseFloat(d.unitPrice) || 0,
          brand: '',
          category: 'laptops' as CategoryId,
          rating: 5,
          reviewCount: 0,
          stock: 1,
          images: [],
          visualType: 'laptop' as const,
          description: '',
          highlights: [],
          specs: [],
          warrantyMonths: 12,
          shippingAvailable: true,
          storePickup: true,
        },
        quantity: Number(d.quantity || 1),
      }));
      return {
        id: String(o.id),
        numero: o.number,
        date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('es-PE') : '',
        created_at: o.createdAt,
        status: o.status as OrderStatus,
        estado: o.status as any,
        items,
        subtotal: parseFloat(o.subtotal || o.total) || 0,
        discount: parseFloat(o.discount || '0') || 0,
        shippingCost: parseFloat(o.shippingCost || '0') || 0,
        total: parseFloat(o.total) || 0,
        trackingNumber: o.shipping?.shalomOrderNumber || undefined,
        customer: {
          firstName,
          lastName,
          email: o.customer?.email || o.billing?.email || '',
          phone: o.customer?.phone || o.billing?.phone || '',
          documentType: (o.customer?.documentType || o.billing?.documentType || 'DNI') as any,
          documentNumber: o.customer?.documentNumber || o.billing?.documentNumber || '',
        },
        shipping: {
          type: o.shipping?.deliveryMethod === 'RETIRO' ? 'store-pickup' : 'shalom-agency',
          department: o.shipping?.destinationDepartment || 'Lima',
          province: o.shipping?.destinationProvince || 'Lima',
          district: o.shipping?.destinationDistrict || '',
          address: o.shipping?.destinationAddress || '',
          reference: '',
          estimatedDeliveryDate: '',
          cost: parseFloat(o.shippingCost || '0') || 0,
        },
        payment: {
          method: 'card',
          cardNumber: o.payment?.cardLast4 ? `**** ${o.payment.cardLast4}` : undefined,
        },
        invoice: {
          type: o.billing?.receiptType === 'FACTURA' ? 'factura' : 'boleta',
        },
      };
    });
  }, [remoteOrders]);

  const shipmentsList: Envio[] = useMemo(() => {
    return toArray(remoteShippings).map((s: any) => ({
      pedido_id: String(s.orderId),
      pedido_numero: s.orderNumber,
      modalidad: s.deliveryMethod,
      sede_retiro_id: s.pickupLocationId,
      shalom_agencia_id: s.shalomAgencyId,
      destino_nombre: s.destinationName || s.customerName || 'Cliente',
      destino_departamento: s.destinationDepartment || '',
      destino_provincia: s.destinationProvince || '',
      destino_distrito: s.destinationDistrict || '',
      destino_direccion: s.destinationAddress || '',
      destino_telefono: s.destinationPhone || '',
      destino_horario: s.destinationSchedule || '',
      costo_pagadero_destino: s.costPayableAtDestination ? parseFloat(s.costPayableAtDestination) : null,
      estado: s.status,
      shalom_numero_orden: s.shalomOrderNumber || null,
      shalom_codigo: s.shalomCode || null,
      agencia_origen_nombre: s.agencyOriginName || null,
      fecha_entrega_agencia: s.agencyHandoverAt || null,
      fecha_entrega_cliente: s.customerDeliveredAt || null,
      observacion_entrega: s.deliveryNote || null,
      created_at: s.createdAt,
      updated_at: s.updatedAt,
    }));
  }, [remoteShippings]);

  const sedesList: SedeRetiro[] = useMemo(() => {
    return toArray(remotePickups).map((s: any) => ({
      id: String(s.id),
      nombre: s.name,
      departamento: s.department || 'Lima',
      provincia: s.province || 'Lima',
      distrito: s.district || '',
      direccion: s.address || '',
      referencia: s.reference || '',
      telefono: s.phone || '',
      horario_atencion: s.schedule || '',
      horario: s.schedule || '',
      activo: Boolean(s.active ?? true),
      created_at: s.createdAt,
    }));
  }, [remotePickups]);

  const shalomAgenciasList: ShalomAgencia[] = useMemo(() => {
    return toArray(remoteAgencies).map((a: any) => ({
      id: String(a.id),
      codigo_externo: a.externalCode || '',
      nombre: a.name,
      departamento: a.department,
      provincia: a.province || '',
      distrito: a.district || '',
      direccion: a.address || '',
      telefono: a.phone || '',
      horario: a.schedule || '',
      activo: Boolean(a.active ?? true),
      created_at: a.createdAt,
    }));
  }, [remoteAgencies]);

  const comprobantesList: Comprobante[] = useMemo(() => {
    return toArray(remoteReceipts).map((r: any) => ({
      id: String(r.id),
      pedido_id: String(r.orderId),
      pedido_numero: r.orderNumber || String(r.orderId),
      serie_id: r.series || '',
      serie_codigo: r.series || '',
      serie_tipo: r.seriesType || (String(r.series || '').startsWith('F') ? 'FACTURA' : 'BOLETA'),
      numero: Number(r.number),
      emisor_nombre: r.issuerName,
      emisor_ruc: r.issuerRuc,
      emisor_direccion: r.issuerAddress || null,
      emisor_telefono: r.issuerPhone || null,
      emisor_email: r.issuerEmail || null,
      cliente_nombre: r.customerName,
      cliente_tipo_documento: r.customerDocumentType,
      cliente_documento: r.customerDocument,
      cliente_direccion: r.customerAddress || null,
      metodo_pago: r.paymentMethod || null,
      moneda: r.currency || 'PEN',
      subtotal: parseFloat(r.subtotal) || 0,
      descuento: parseFloat(r.discount) || 0,
      impuesto: parseFloat(r.tax) || 0,
      total: parseFloat(r.total) || 0,
      estado: r.status,
      fecha_emision: r.issuedAt,
      hash_cpe: r.hashCode || null,
      detalles: Array.isArray(r.items)
        ? r.items.map((item: any) => ({
            id: String(item.id),
            producto_sku: item.productSku || '',
            descripcion: item.description || '',
            unidad_medida: item.unitMeasure || 'UND',
            cantidad: Number(item.quantity) || 1,
            precio_unitario: parseFloat(item.unitPrice) || 0,
            descuento: parseFloat(item.discount) || 0,
            subtotal: parseFloat(item.subtotal) || 0,
            igv: parseFloat(item.tax) || 0,
            total: parseFloat(item.total) || 0,
          }))
        : [],
      motivo_anulacion: r.voidReason || null,
      anulado_en: r.voidedAt || null,
    }));
  }, [remoteReceipts]);

  const seriesList: ComprobanteSerie[] = useMemo(() => {
    return toArray(remoteSeries).map((s: any) => ({
      id: String(s.id),
      tipo: s.type,
      serie: s.series,
      siguiente_numero: Number(s.nextNumber),
      activo: Boolean(s.active ?? true),
      created_at: s.createdAt,
    }));
  }, [remoteSeries]);

  const paymentsList: Pago[] = useMemo(() => {
    return toArray(remotePayments).map((p: any) => ({
      id: String(p.id),
      pedido_id: String(p.orderId),
      pedido_numero: p.orderNumber || String(p.orderId),
      metodo_pago_id: 1,
      metodo_nombre: p.cardBrand ? `Tarjeta ${String(p.cardBrand).toUpperCase()}` : 'Pago en Línea',
      monto: parseFloat(p.amount) || 0,
      moneda: p.currency || 'PEN',
      estado: p.status,
      stripe_payment_intent_id: p.stripePaymentIntentId || null,
      stripe_estado: p.stripeStatus || null,
      tarjeta_marca: p.cardBrand || null,
      tarjeta_ultimos4: p.cardLast4 || null,
      pagado_en: p.paidAt || null,
      created_at: p.createdAt,
    }));
  }, [remotePayments]);

  const paymentEventsList: PagoEvento[] = useMemo(() => {
    return toArray(remotePaymentEvents).map((ev: any) => ({
      id: String(ev.id),
      pago_id: ev.paymentId ? String(ev.paymentId) : '',
      proveedor: 'PASARELA',
      proveedor_evento_id: ev.providerEventId || '',
      tipo_evento: ev.eventType || '',
      contenido: ev.content,
      procesado: Boolean(ev.processed),
      recibido_en: ev.receivedAt,
    }));
  }, [remotePaymentEvents]);

  const customersList: AdminCustomer[] = useMemo(() => {
    return toArray(remoteCustomers).map((c: any) => ({
      id: String(c.id),
      name: c.name,
      nombre: c.name,
      email: c.email,
      phone: c.phone || '—',
      telefono: c.phone || '—',
      documentType: (c.documentType || 'DNI') as 'DNI' | 'CE' | 'RUC',
      tipo_documento: c.documentType || 'DNI',
      documentNumber: c.documentNumber || '—',
      numero_documento: c.documentNumber || '—',
      totalOrders: 0,
      totalSpent: 0,
      city: 'Lima, Perú',
      registeredDate: c.createdAt ? new Date(c.createdAt).toLocaleDateString('es-PE') : '',
      created_at: c.createdAt,
      status: c.active !== false ? 'active' : 'inactive',
      activo: c.active !== false,
    }));
  }, [remoteCustomers]);

  const reviewsList: ProductoResena[] = useMemo(() => {
    const prodById = new Map(productsList.map((p) => [String(p.id), p.name]));
    return toArray(remoteReviews).map((r: any) => ({
      id: String(r.id),
      producto_id: String(r.productId),
      producto_nombre: prodById.get(String(r.productId)) || `Producto #${r.productId}`,
      cliente_id: '',
      cliente_nombre: r.customerName || 'Cliente',
      calificacion: Number(r.rating),
      titulo: r.title || '',
      comentario: r.comment || '',
      estado: r.status,
      verificado: Boolean(r.isVerifiedPurchase),
      created_at: r.createdAt,
    }));
  }, [remoteReviews, productsList]);

  const promotionsList: ProductoPromocion[] = useMemo(() => {
    return toArray(remotePromotions).map((p: any) => ({
      id: String(p.id),
      producto_id: String(p.productId),
      producto_nombre: p.productName || `Producto #${p.productId}`,
      nombre: p.name,
      descripcion: p.description || '',
      descuento_porcentaje: parseFloat(p.discountPercentage) || 0,
      valor_descuento: parseFloat(p.discountPercentage) || 0,
      tipo_descuento: 'PORCENTAJE',
      inicia_en: p.startsAt || '',
      termina_en: p.endsAt || '',
      activo: Boolean(p.active ?? true),
      created_at: p.createdAt,
    }));
  }, [remotePromotions]);

  const couponsList: Cupon[] = useMemo(() => {
    return toArray(remoteCoupons).map((c: any) => ({
      id: String(c.id),
      codigo: c.code,
      descuento_porcentaje: parseFloat(c.discountPercentage) || 0,
      tipo: 'PORCENTAJE',
      valor: parseFloat(c.discountPercentage) || 0,
      minimo_compra: parseFloat(c.minimumPurchase) || 0,
      uso_maximo: c.maxUses ?? undefined,
      usos_actuales: Number(c.currentUses ?? 0),
      fecha_inicio: c.startDate || undefined,
      fecha_fin: c.endDate || undefined,
      activo: Boolean(c.active ?? true),
      created_at: c.createdAt,
    }));
  }, [remoteCoupons]);

  const staffUsersList: Usuario[] = useMemo(() => {
    return toArray(remoteUsers).map((u: any) => {
      const firstRole = Array.isArray(u.roles) && u.roles.length > 0 ? u.roles[0] : null;
      return {
        id: String(u.id),
        nombre: u.name,
        email: u.email,
        telefono: u.phone || '',
        rol_id: firstRole?.id || 1,
        rol_codigo: firstRole?.code || 'ADMIN',
        rol_nombre: firstRole?.name || 'Administrador',
        activo: Boolean(u.active ?? true),
        created_at: u.createdAt,
      };
    });
  }, [remoteUsers]);

  const rolesList: Rol[] = useMemo(() => {
    return toArray(remoteRoles).map((r: any) => ({
      id: String(r.id),
      codigo: r.code,
      nombre: r.name,
      created_at: r.createdAt,
    }));
  }, [remoteRoles]);

  const auditLogsList: Auditoria[] = useMemo(() => {
    return toArray(remoteAudits).map((a: any) => ({
      id: String(a.id),
      usuario_id: a.userId ?? null,
      usuario_nombre: a.userName || 'Sistema',
      entidad: a.entity,
      entidad_id: a.entityId,
      accion: a.action,
      anterior: a.before ?? a.previousData ?? null,
      nuevo: a.after ?? a.newData ?? null,
      created_at: a.createdAt,
    }));
  }, [remoteAudits]);

  // Dynamic notifications derived from real low-stock & pending orders
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);

  const notificationsList: AdminNotification[] = useMemo(() => {
    const items: AdminNotification[] = [];
    const lowStockCount = inventoriesList.filter((i) => i.stock_actual <= i.stock_minimo).length;
    if (lowStockCount > 0) {
      items.push({
        id: 'notif-low-stock',
        title: `${lowStockCount} productos con stock bajo o agotado`,
        message: 'Revisa el módulo de Inventario para reponer existencias.',
        time: 'Actualizado',
        read: readNotifIds.includes('notif-low-stock'),
        type: 'stock',
        linkSection: 'inventarios',
      });
    }
    const pendingPurchases = comprasList.filter((c) => c.estado === 'PENDIENTE').length;
    if (pendingPurchases > 0) {
      items.push({
        id: 'notif-purchases',
        title: `${pendingPurchases} órdenes de compra pendientes de recepción`,
        message: 'Confirma el ingreso en almacén desde Compras.',
        time: 'Actualizado',
        read: readNotifIds.includes('notif-purchases'),
        type: 'order',
        linkSection: 'compras',
      });
    }
    return items.filter((n) => !dismissedNotifIds.includes(n.id));
  }, [inventoriesList, comprasList, readNotifIds, dismissedNotifIds]);

  const unreadNotifsCount = notificationsList.filter((n) => !n.read).length;

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__ADMIN__ = { setActiveSection, activeSection };
    }
  }, [activeSection]);

  // ==========================================================================
  // Real Backend Mutations (CRUD)
  // ==========================================================================
  const handleAddProduct = async (newProd: Omit<Product, 'id'>) => {
    try {
      const dto: any = {
        subcategoryId: String(newProd.subcategoria_id || subcategoriesList[0]?.id || '1'),
        brandId: newProd.marca_id ? String(newProd.marca_id) : undefined,
        sku: newProd.sku,
        name: newProd.name || newProd.nombre || '',
        imagen_url: newProd.imagen_url || newProd.images?.[0] || 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80',
        description: newProd.description || newProd.descripcion || undefined,
        purchasePrice: Number(newProd.precio_compra ?? newProd.costo ?? 0),
        salePrice: Number(newProd.precio_venta ?? newProd.price ?? 0),
        discount: Number(newProd.descuento ?? 0),
        weightKg: newProd.peso_kg ? Number(newProd.peso_kg) : undefined,
        warrantyMonths: newProd.garantia_meses ? Number(newProd.garantia_meses) : undefined,
        specifications: (newProd.especificaciones || [])
          .filter((s) => s.especificacion_id && (s.valor || s.value))
          .map((s, idx) => ({
            specificationId: String(s.especificacion_id),
            value: String(s.valor || s.value),
            position: idx,
          })),
      };
      await adminApi.createProduct(dto);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      addToast('Producto Creado', `"${dto.name}" guardado en base de datos.`, 'success');
    } catch (err) {
      addToast('Error al crear producto', extractErrMsg(err, 'No se pudo registrar el producto.'), 'error');
    }
  };

  const handleUpdateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const dto: any = {
        subcategoryId: updates.subcategoria_id ? String(updates.subcategoria_id) : undefined,
        brandId: updates.marca_id ? String(updates.marca_id) : undefined,
        sku: updates.sku,
        name: updates.name || updates.nombre,
        imagen_url: updates.imagen_url,
        description: updates.description ?? updates.descripcion ?? undefined,
        purchasePrice: updates.precio_compra !== undefined ? Number(updates.precio_compra) : undefined,
        salePrice: updates.precio_venta !== undefined ? Number(updates.precio_venta) : undefined,
        discount: updates.descuento !== undefined ? Number(updates.descuento) : undefined,
        weightKg: updates.peso_kg !== undefined ? Number(updates.peso_kg) : undefined,
        warrantyMonths: updates.garantia_meses !== undefined ? Number(updates.garantia_meses) : undefined,
        status: updates.estado,
      };
      await adminApi.updateProduct(id, dto);
      if (updates.especificaciones && updates.especificaciones.length > 0) {
        const specsPayload = updates.especificaciones
          .filter((s) => s.especificacion_id && (s.valor || s.value))
          .map((s, idx) => ({
            specificationId: String(s.especificacion_id),
            value: String(s.valor || s.value),
            position: idx,
          }));
        if (specsPayload.length > 0) {
          await adminApi.upsertProductSpecifications(id, specsPayload);
        }
      }
      await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'product-specifications'] });
      addToast('Producto Actualizado', 'Cambios guardados en base de datos.', 'success');
    } catch (err) {
      addToast('Error al actualizar producto', extractErrMsg(err, 'No se pudieron guardar los cambios.'), 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await adminApi.deactivateProduct(id);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      addToast('Producto Desactivado', 'El producto fue marcado como INACTIVO.', 'info');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo desactivar el producto.'), 'error');
    }
  };

  const handleUpdateStock = async (productId: string | number, newStock: number) => {
    const current = inventoriesList.find((i) => String(i.producto_id) === String(productId));
    const diff = newStock - (current?.stock_actual ?? 0);
    if (diff === 0) return;
    try {
      await adminApi.adjustInventory(productId, {
        quantityChange: diff,
        reason: 'Ajuste manual desde panel administrativo',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'inventory-movements'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      addToast('Stock Actualizado', `Stock actualizado a ${newStock} unidades.`, 'success');
    } catch (err) {
      addToast('Error de Stock', extractErrMsg(err, 'No se pudo ajustar el inventario.'), 'error');
    }
  };

  const handleUpdateMinStock = (_producto_id: string | number, _min: number) => {
    // Stock mínimo actualizado junto con inventario
  };

  // --- Specifications ---
  const handleAddEspecificacion = async (newEsp: Omit<Especificacion, 'id'>) => {
    try {
      await adminApi.createSpecification({
        name: newEsp.nombre,
        group: newEsp.grupo || undefined,
        unit: newEsp.unidad || undefined,
        description: newEsp.descripcion || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'specifications'] });
      addToast('Especificación Creada', `"${newEsp.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la especificación.'), 'error');
    }
  };

  const handleUpdateEspecificacion = async (id: string | number, updates: Partial<Especificacion>) => {
    try {
      await adminApi.updateSpecification(id, {
        name: updates.nombre,
        group: updates.grupo || undefined,
        unit: updates.unidad || undefined,
        description: updates.descripcion || undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'specifications'] });
      addToast('Especificación Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la especificación.'), 'error');
    }
  };

  const handleDeleteEspecificacion = async (id: string | number) => {
    await handleUpdateEspecificacion(id, { activo: false });
  };

  // --- Categories ---
  const handleAddCategory = async (newCat: Category) => {
    try {
      await adminApi.createCategory({
        name: newCat.name || newCat.nombre || '',
        description: newCat.description || newCat.descripcion || undefined,
        imagen_url: newCat.imagen_url || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      addToast('Categoría Creada', `"${newCat.name}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la categoría.'), 'error');
    }
  };

  const handleUpdateCategory = async (id: CategoryId | string | number, updates: Partial<Category>) => {
    try {
      await adminApi.updateCategory(id, {
        name: updates.name || updates.nombre,
        description: updates.description ?? updates.descripcion ?? undefined,
        imagen_url: updates.imagen_url ?? undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      addToast('Categoría Actualizada', 'Cambios guardados en base de datos.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la categoría.'), 'error');
    }
  };

  const handleDeleteCategory = async (id: CategoryId | string | number) => {
    await handleUpdateCategory(id, { activo: false });
  };

  // --- Subcategories ---
  const handleAddSubcategoria = async (subcat: Omit<Subcategoria, 'id'>) => {
    try {
      await adminApi.createSubcategory({
        categoryId: String(subcat.categoria_id),
        name: subcat.nombre,
        description: subcat.descripcion || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'subcategories'] });
      await queryClient.invalidateQueries({ queryKey: ['subcategories'] });
      addToast('Subcategoría Creada', `"${subcat.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la subcategoría.'), 'error');
    }
  };

  const handleUpdateSubcategoria = async (id: string | number, updates: Partial<Subcategoria>) => {
    try {
      await adminApi.updateSubcategory(id, {
        categoryId: updates.categoria_id ? String(updates.categoria_id) : undefined,
        name: updates.nombre,
        description: updates.descripcion ?? undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'subcategories'] });
      await queryClient.invalidateQueries({ queryKey: ['subcategories'] });
      addToast('Subcategoría Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la subcategoría.'), 'error');
    }
  };

  const handleDeleteSubcategoria = async (id: string | number) => {
    await handleUpdateSubcategoria(id, { activo: false });
  };

  // --- Brands ---
  const handleAddBrand = async (brand: Omit<Marca, 'id'>) => {
    try {
      await adminApi.createBrand({ name: brand.nombre });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'brands'] });
      addToast('Marca Creada', `"${brand.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la marca.'), 'error');
    }
  };

  const handleUpdateBrand = async (id: number | string, updates: Partial<Marca>) => {
    try {
      await adminApi.updateBrand(id, { name: updates.nombre, active: updates.activo });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'brands'] });
      addToast('Marca Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la marca.'), 'error');
    }
  };

  const handleDeleteBrand = async (id: number | string) => {
    await handleUpdateBrand(id, { activo: false });
  };

  // --- Suppliers & Purchases ---
  const handleAddProveedor = async (prov: Omit<Proveedor, 'id'>) => {
    try {
      await adminApi.createSupplier({
        name: prov.nombre,
        ruc: prov.ruc || undefined,
        phone: prov.telefono || undefined,
        email: prov.email || undefined,
        address: prov.direccion || undefined,
        contact: prov.contacto_nombre || prov.contacto || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      addToast('Proveedor Registrado', `"${prov.nombre}" guardado en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo registrar el proveedor.'), 'error');
    }
  };

  const handleUpdateProveedor = async (id: string | number, updates: Partial<Proveedor>) => {
    try {
      await adminApi.updateSupplier(id, {
        name: updates.nombre,
        ruc: updates.ruc || undefined,
        phone: updates.telefono || undefined,
        email: updates.email || undefined,
        address: updates.direccion || undefined,
        contact: updates.contacto_nombre || updates.contacto || undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      addToast('Proveedor Actualizado', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar el proveedor.'), 'error');
    }
  };

  const handleDeleteProveedor = async (id: string | number) => {
    await handleUpdateProveedor(id, { activo: false });
  };

  const handleAddCompra = async (compra: Omit<Compra, 'id'>) => {
    try {
      await adminApi.createPurchase({
        supplierId: String(compra.proveedor_id),
        number: compra.numero,
        note: compra.observacion || undefined,
        items: (compra.detalles || []).map((d) => ({
          productId: String(d.producto_id),
          quantity: Number(d.cantidad),
          unitCost: Number(d.costo_unitario),
        })),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'purchases'] });
      addToast('Compra Registrada', `Orden ${compra.numero} registrada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo registrar la orden de compra.'), 'error');
    }
  };

  const handleUpdateCompraEstado = async (id: string | number, estado: CompraEstado) => {
    try {
      if (estado === 'RECIBIDA') {
        await adminApi.receivePurchase(id);
        await queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
        await queryClient.invalidateQueries({ queryKey: ['admin', 'inventory-movements'] });
        await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      } else if (estado === 'ANULADA') {
        await adminApi.cancelPurchase(id);
      }
      await queryClient.invalidateQueries({ queryKey: ['admin', 'purchases'] });
      addToast('Orden Actualizada', `Estado cambiado a ${estado}.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la compra.'), 'error');
    }
  };

  // --- Shipping & Destinations ---
  const handleUpdateShipmentStatus = async (pedido_id: string | number, updates: Partial<Envio>) => {
    try {
      if (updates.estado === 'PREPARANDO') {
        await adminApi.prepareShipping(pedido_id);
      } else if (updates.estado === 'LISTO_DESPACHO') {
        await adminApi.readyShipping(pedido_id);
      } else if (updates.estado === 'ENTREGADO_A_SHALOM') {
        await adminApi.handoverShalom(pedido_id, {
          shalomOrderNumber: updates.shalom_numero_orden || '',
          shalomCode: updates.shalom_codigo || '',
        });
      } else if (
        updates.estado === 'ENTREGADO' ||
        updates.estado === 'ENTREGADO_CLIENTE' ||
        updates.estado === 'RETIRADO_TIENDA'
      ) {
        await adminApi.confirmDelivery(pedido_id, {
          deliveryNote: updates.observacion_entrega || undefined,
          deliveryProofUrl: updates.evidencia_entrega_url || undefined,
        });
      }
      await queryClient.invalidateQueries({ queryKey: ['admin', 'shipping'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      addToast('Envío Actualizado', `Estado actualizado a ${updates.estado}.`, 'success');
    } catch (err) {
      addToast('Error de Envío', extractErrMsg(err, 'No se pudo actualizar el envío.'), 'error');
    }
  };

  const handleAddSede = async (sede: Omit<SedeRetiro, 'id'>) => {
    try {
      await adminApi.createPickupLocation({
        name: sede.nombre,
        department: sede.departamento,
        province: sede.provincia,
        district: sede.distrito,
        address: sede.direccion,
        reference: sede.referencia || undefined,
        phone: sede.telefono || undefined,
        schedule: sede.horario_atencion || sede.horario || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'pickup-locations'] });
      addToast('Sede Registrada', `"${sede.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo registrar la sede.'), 'error');
    }
  };

  const handleUpdateSede = async (id: string | number, updates: Partial<SedeRetiro>) => {
    try {
      await adminApi.updatePickupLocation(id, {
        name: updates.nombre,
        department: updates.departamento,
        province: updates.provincia,
        district: updates.distrito,
        address: updates.direccion,
        reference: updates.referencia || undefined,
        phone: updates.telefono || undefined,
        schedule: updates.horario_atencion || updates.horario || undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'pickup-locations'] });
      addToast('Sede Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la sede.'), 'error');
    }
  };

  const handleAddShalomAgencia = async (agencia: Omit<ShalomAgencia, 'id'>) => {
    try {
      await adminApi.createShalomAgency({
        externalCode: agencia.codigo_externo || undefined,
        name: agencia.nombre,
        department: agencia.departamento,
        province: agencia.provincia || undefined,
        district: agencia.distrito || undefined,
        address: agencia.direccion,
        phone: agencia.telefono || undefined,
        schedule: agencia.horario || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'shalom-agencies'] });
      addToast('Agencia Registrada', `"${agencia.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo registrar la agencia.'), 'error');
    }
  };

  const handleUpdateShalomAgencia = async (id: string | number, updates: Partial<ShalomAgencia>) => {
    try {
      await adminApi.updateShalomAgency(id, {
        externalCode: updates.codigo_externo || undefined,
        name: updates.nombre,
        department: updates.departamento,
        province: updates.provincia || undefined,
        district: updates.distrito || undefined,
        address: updates.direccion,
        phone: updates.telefono || undefined,
        schedule: updates.horario || undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'shalom-agencies'] });
      addToast('Agencia Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la agencia.'), 'error');
    }
  };

  // --- Billing ---
  const handleAnularComprobante = async (id: string | number, motivo: string) => {
    try {
      await adminApi.voidReceipt(id, motivo);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'receipts'] });
      addToast('Comprobante Anulado', 'La baja del comprobante se registró en base de datos.', 'info');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo anular el comprobante.'), 'error');
    }
  };

  const handleAddSerie = async (serie: Omit<ComprobanteSerie, 'id'>) => {
    try {
      await adminApi.createSeries({
        type: serie.tipo,
        series: serie.serie,
        nextNumber: serie.siguiente_numero,
        active: serie.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'series'] });
      addToast('Serie Creada', `Serie ${serie.serie} guardada.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la serie.'), 'error');
    }
  };

  const handleUpdateSerie = async (id: string | number, updates: Partial<ComprobanteSerie>) => {
    try {
      await adminApi.updateSeries(id, {
        type: updates.tipo,
        series: updates.serie,
        nextNumber: updates.siguiente_numero,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'series'] });
      addToast('Serie Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la serie.'), 'error');
    }
  };

  // --- Payments ---
  const handleCapturePayment = () => {
    addToast('Conciliación', 'Los pagos en línea se acreditan automáticamente al confirmarse.', 'info');
  };

  const handleRefundPayment = async (pago_id: string | number, motivo: string) => {
    try {
      await adminApi.refundPayment(pago_id, motivo);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
      addToast('Reembolso Registrado', 'Se procesó la solicitud de reembolso.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo reembolsar el pago.'), 'error');
    }
  };

  // --- Reviews ---
  const handleUpdateReviewStatus = async (id: string | number, estado: any) => {
    try {
      await adminApi.moderateReview(id, estado);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      addToast('Reseña Moderada', `Estado cambiado a ${estado}.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo moderar la reseña.'), 'error');
    }
  };

  const handleDeleteReview = async (id: string | number) => {
    await handleUpdateReviewStatus(id, 'RECHAZADA');
  };

  // --- Coupons & Promotions ---
  const handleAddCoupon = async (coupon: Omit<Cupon, 'id'>) => {
    try {
      await adminApi.createCoupon({
        code: coupon.codigo,
        discountPercentage: Number(coupon.descuento_porcentaje || coupon.valor || 10),
        minimumPurchase: Number(coupon.minimo_compra || 0),
        maxUses: coupon.uso_maximo ? Number(coupon.uso_maximo) : undefined,
        startDate: coupon.fecha_inicio ? new Date(coupon.fecha_inicio).toISOString() : undefined,
        endDate: coupon.fecha_fin ? new Date(coupon.fecha_fin).toISOString() : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      addToast('Cupón Creado', `Cupón ${coupon.codigo} guardado en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear el cupón.'), 'error');
    }
  };

  const handleUpdateCoupon = async (id: string | number, updates: Partial<Cupon>) => {
    try {
      await adminApi.updateCoupon(id, {
        code: updates.codigo,
        discountPercentage: updates.descuento_porcentaje ?? updates.valor,
        minimumPurchase: updates.minimo_compra,
        maxUses: updates.uso_maximo ?? null,
        startDate: updates.fecha_inicio ? new Date(updates.fecha_inicio).toISOString() : undefined,
        endDate: updates.fecha_fin ? new Date(updates.fecha_fin).toISOString() : undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      addToast('Cupón Actualizado', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar el cupón.'), 'error');
    }
  };

  const handleDeleteCoupon = async (id: string | number) => {
    try {
      await adminApi.deactivateCoupon(id);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      addToast('Cupón Desactivado', 'El cupón fue desactivado.', 'info');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo desactivar el cupón.'), 'error');
    }
  };

  const handleAddPromotion = async (promo: Omit<ProductoPromocion, 'id'>) => {
    try {
      await adminApi.createPromotion({
        productId: String(promo.producto_id),
        name: promo.nombre,
        description: promo.descripcion || undefined,
        discountPercentage: Number(promo.descuento_porcentaje || promo.valor_descuento || 10),
        startsAt: new Date(promo.inicia_en).toISOString(),
        endsAt: new Date(promo.termina_en).toISOString(),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'promotions'] });
      addToast('Promoción Creada', `"${promo.nombre}" guardada en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear la promoción.'), 'error');
    }
  };

  const handleUpdatePromotion = async (id: string | number, updates: Partial<ProductoPromocion>) => {
    try {
      await adminApi.updatePromotion(id, {
        name: updates.nombre,
        description: updates.descripcion,
        discountPercentage: updates.descuento_porcentaje ?? updates.valor_descuento,
        startsAt: updates.inicia_en ? new Date(updates.inicia_en).toISOString() : undefined,
        endsAt: updates.termina_en ? new Date(updates.termina_en).toISOString() : undefined,
        active: updates.activo,
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'promotions'] });
      addToast('Promoción Actualizada', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar la promoción.'), 'error');
    }
  };

  // --- Staff Users ---
  const handleAddUser = async (user: Omit<Usuario, 'id'>) => {
    try {
      await adminApi.createUser({
        name: user.nombre,
        email: user.email,
        password: user.password_hash || 'StaffSecure2026!',
        phone: user.telefono || undefined,
        roleCodes: [user.rol_codigo || 'ADMIN'],
      });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      addToast('Usuario Creado', `"${user.nombre}" registrado en base de datos.`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo crear el usuario.'), 'error');
    }
  };

  const handleUpdateUser = async (id: string | number, updates: Partial<Usuario>) => {
    try {
      await adminApi.updateUser(id, {
        name: updates.nombre,
        phone: updates.telefono || undefined,
        active: updates.activo,
      });
      if (updates.rol_codigo) {
        try {
          await adminApi.assignUserRole(id, updates.rol_codigo);
        } catch {
          // Role may already be assigned
        }
      }
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      addToast('Usuario Actualizado', 'Cambios guardados.', 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar el usuario.'), 'error');
    }
  };

  const handleDeleteUser = async (id: string | number) => {
    await handleUpdateUser(id, { activo: false });
  };

  // --- Orders ---
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, String(newStatus));
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      addToast('Estado Actualizado', `Pedido #${orderId} actualizado a "${newStatus}".`, 'success');
    } catch (err) {
      addToast('Error', extractErrMsg(err, 'No se pudo actualizar el estado del pedido.'), 'error');
    }
  };

  // --- Notifications ---
  const handleMarkAllAsRead = () => {
    setReadNotifIds(notificationsList.map((n) => n.id));
    addToast('Notificaciones', 'Todas las alertas marcadas como leídas.', 'info');
  };

  const handleMarkAsRead = (id: string) => {
    setReadNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleDeleteNotification = (id: string) => {
    setDismissedNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800 font-sans selection:bg-[#FF2D1A] selection:text-white">
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0 z-40">
        <AdminSidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          unreadCount={unreadNotifsCount}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full"
            >
              <AdminSidebar
                activeSection={activeSection}
                setActiveSection={setActiveSection}
                unreadCount={unreadNotifsCount}
                onCloseMobile={() => setIsMobileSidebarOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <AdminHeader
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          notifications={notificationsList}
          unreadCount={unreadNotifsCount}
          onMarkAllAsRead={handleMarkAllAsRead}
          onOpenNewProductModal={() => setActiveSection('productos')}
          onOpenNewCategoryModal={() => setActiveSection('categorias')}
        />

        <main className="flex-1 px-4 sm:px-5 lg:px-6 py-4 sm:py-5 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeSection === 'dashboard' && (
                <AdminDashboardSection
                  orders={adminOrders}
                  products={productsList}
                  customersCount={customersList.length}
                  onSelectOrder={(order) => openOrderDetail(order)}
                  setActiveSection={setActiveSection}
                  onUpdateStock={handleUpdateStock}
                />
              )}

              {(activeSection === 'productos' || activeSection === 'products') && (
                <AdminProductosSection
                  products={productsList}
                  categories={categoriesList}
                  subcategories={subcategoriesList}
                  brands={brandsList}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  especificaciones={especificacionesList}
                  onNavigateToEspecificaciones={() => setActiveSection('producto_especificaciones')}
                  onNavigateToInventarios={() => setActiveSection('inventarios')}
                />
              )}

              {(activeSection === 'categorias' || activeSection === 'categories') && (
                <AdminCategoriasSection
                  categories={categoriesList}
                  onAddCategory={handleAddCategory}
                  onUpdateCategory={handleUpdateCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              )}

              {activeSection === 'subcategorias' && (
                <AdminSubcategoriasSection
                  subcategories={subcategoriesList}
                  categories={categoriesList}
                  onAddSubcategoria={handleAddSubcategoria}
                  onUpdateSubcategoria={handleUpdateSubcategoria}
                  onDeleteSubcategoria={handleDeleteSubcategoria}
                  onNavigateToCategorias={() => setActiveSection('categorias')}
                />
              )}

              {(activeSection === 'marcas' || activeSection === 'brands') && (
                <AdminMarcasSection
                  brands={brandsList}
                  onAddBrand={handleAddBrand}
                  onUpdateBrand={handleUpdateBrand}
                  onDeleteBrand={handleDeleteBrand}
                />
              )}

              {activeSection === 'producto_especificaciones' && (
                <AdminProductoEspecificacionesSection
                  especificaciones={especificacionesList}
                  onAddEspecificacion={handleAddEspecificacion}
                  onUpdateEspecificacion={handleUpdateEspecificacion}
                  onDeleteEspecificacion={handleDeleteEspecificacion}
                  products={productsList}
                  onNavigateToProductos={() => setActiveSection('productos')}
                />
              )}

              {activeSection === 'producto_promociones' && (
                <AdminProductoPromocionesSection
                  promotions={promotionsList}
                  products={productsList}
                  onAddPromotion={handleAddPromotion}
                  onUpdatePromotion={handleUpdatePromotion}
                  onNavigateToCupones={() => setActiveSection('cupones')}
                />
              )}

              {(activeSection === 'inventarios' || activeSection === 'inventory') && (
                <AdminInventariosSection
                  inventories={inventoriesList}
                  products={productsList}
                  onUpdateStock={handleUpdateStock}
                  onUpdateMinStock={handleUpdateMinStock}
                  onNavigateToKardex={() => setActiveSection('movimientos_inventario')}
                />
              )}

              {activeSection === 'movimientos_inventario' && (
                <AdminMovimientosInventarioSection
                  movements={movementsList}
                  products={productsList}
                  onNavigateToInventarios={() => setActiveSection('inventarios')}
                />
              )}

              {activeSection === 'compras' && (
                <AdminComprasSection
                  compras={comprasList}
                  proveedores={proveedoresList}
                  products={productsList}
                  onAddCompra={handleAddCompra}
                  onUpdateCompraEstado={handleUpdateCompraEstado}
                  onNavigateToProveedores={() => setActiveSection('proveedores')}
                  onNavigateToInventarios={() => setActiveSection('inventarios')}
                />
              )}

              {activeSection === 'proveedores' && (
                <AdminProveedoresSection
                  proveedores={proveedoresList}
                  onAddProveedor={handleAddProveedor}
                  onUpdateProveedor={handleUpdateProveedor}
                  onDeleteProveedor={handleDeleteProveedor}
                  onNavigateToCompras={() => setActiveSection('compras')}
                />
              )}

              {(activeSection === 'pedidos' || activeSection === 'orders') && (
                <AdminPedidosSection
                  orders={adminOrders}
                  onSelectOrder={(order) => openOrderDetail(order)}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                />
              )}

              {(activeSection === 'envios' || activeSection === 'shipping') && (
                <AdminEnviosSection
                  shipments={shipmentsList}
                  onUpdateShipmentStatus={handleUpdateShipmentStatus}
                />
              )}

              {activeSection === 'sedes_retiro' && (
                <AdminSedesRetiroSection
                  sedes={sedesList}
                  onAddSede={handleAddSede}
                  onUpdateSede={handleUpdateSede}
                />
              )}

              {activeSection === 'shalom_agencias' && (
                <AdminShalomAgenciasSection
                  shalomAgencias={shalomAgenciasList}
                  onAddShalomAgencia={handleAddShalomAgencia}
                  onUpdateShalomAgencia={handleUpdateShalomAgencia}
                />
              )}

              {(activeSection === 'comprobantes' || activeSection === 'invoicing') && (
                <AdminComprobantesSection
                  comprobantes={comprobantesList}
                  onAnularComprobante={handleAnularComprobante}
                  onNavigateToSeries={() => setActiveSection('comprobante_series')}
                />
              )}

              {activeSection === 'comprobante_series' && (
                <AdminComprobanteSeriesSection
                  series={seriesList}
                  onAddSerie={handleAddSerie}
                  onUpdateSerie={handleUpdateSerie}
                  onNavigateToComprobantes={() => setActiveSection('comprobantes')}
                />
              )}

              {(activeSection === 'pagos' || activeSection === 'payments') && (
                <AdminPagosSection
                  payments={paymentsList}
                  onCapturePayment={handleCapturePayment}
                  onRefundPayment={handleRefundPayment}
                  onNavigateToEventos={() => setActiveSection('pago_eventos')}
                />
              )}

              {activeSection === 'pago_eventos' && (
                <AdminPagoEventosSection
                  paymentEvents={paymentEventsList}
                  onNavigateToPagos={() => setActiveSection('pagos')}
                />
              )}

              {(activeSection === 'clientes' || activeSection === 'customers') && (
                <AdminClientesSection customers={customersList} />
              )}

              {(activeSection === 'producto_resenas' || activeSection === 'reviews') && (
                <AdminProductoResenasSection
                  reviews={reviewsList}
                  onUpdateReviewStatus={handleUpdateReviewStatus}
                  onDeleteReview={handleDeleteReview}
                />
              )}

              {(activeSection === 'cupones' || activeSection === 'coupons') && (
                <AdminCuponesSection
                  coupons={couponsList}
                  onAddCoupon={handleAddCoupon}
                  onUpdateCoupon={handleUpdateCoupon}
                  onDeleteCoupon={handleDeleteCoupon}
                  onNavigateToPromociones={() => setActiveSection('producto_promociones')}
                />
              )}

              {(activeSection === 'usuarios' || activeSection === 'users') && (
                <AdminUsuariosSection
                  users={staffUsersList}
                  roles={rolesList}
                  onAddUser={handleAddUser}
                  onUpdateUser={handleUpdateUser}
                  onDeleteUser={handleDeleteUser}
                  onNavigateToRoles={() => setActiveSection('roles')}
                />
              )}

              {activeSection === 'roles' && (
                <AdminRolesSection
                  roles={rolesList}
                  onNavigateToUsuarios={() => setActiveSection('usuarios')}
                />
              )}

              {(activeSection === 'auditorias' || activeSection === 'audit') && (
                <AdminAuditoriasSection auditLogs={auditLogsList} />
              )}

              {(activeSection === 'notificaciones' || activeSection === 'notifications') && (
                <AdminNotificationsSection
                  notifications={notificationsList}
                  onMarkAllAsRead={handleMarkAllAsRead}
                  onMarkAsRead={handleMarkAsRead}
                  onDeleteNotification={handleDeleteNotification}
                  setActiveSection={setActiveSection}
                />
              )}

              {(activeSection === 'configuracion_tienda' || activeSection === 'settings') && (
                <AdminConfiguracionTiendaSection />
              )}

              {activeSection === 'reporte_ventas' && (
                <AdminReporteVentasSection
                  orders={adminOrders}
                  rawOrders={toArray(remoteOrders)}
                  products={productsList}
                  categories={categoriesList}
                />
              )}

              {activeSection === 'reporte_inventario' && (
                <AdminReporteInventarioSection
                  inventories={inventoriesList}
                  products={productsList}
                  categories={categoriesList}
                  movements={movementsList}
                  onNavigateToInventario={() => setActiveSection('inventarios')}
                />
              )}

              {activeSection === 'reclamos' && <AdminReclamosSection />}

              {activeSection === 'garantias' && <AdminGarantiasSection />}

              {activeSection === 'profile' && <AdminProfileSection />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

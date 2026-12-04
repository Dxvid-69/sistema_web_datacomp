import { adminClient, publicClient } from '@/shared/api';

export const adminApi = {
  // --- Products ---
  listProducts: async (params: { page?: number; limit?: number; search?: string; status?: string } = {}) => {
    const res = await adminClient.get<any>('/admin/products', { params: { page: 1, limit: 500, ...params } });
    return res.data;
  },
  createProduct: async (dto: any) => {
    const res = await adminClient.post<any>('/admin/products', dto);
    return res.data;
  },
  updateProduct: async (id: string | number, dto: any) => {
    const res = await adminClient.patch<any>(`/admin/products/${id}`, dto);
    return res.data;
  },
  deactivateProduct: async (id: string | number) => {
    const res = await adminClient.patch<any>(`/admin/products/${id}/deactivate`);
    return res.data;
  },

  // --- Categories ---
  listCategories: async () => {
    const res = await adminClient.get<any[]>('/admin/categories');
    return res.data;
  },
  createCategory: async (dto: { name: string; description?: string; imagen_url?: string }) => {
    const res = await adminClient.post<any>('/admin/categories', dto);
    return res.data;
  },
  updateCategory: async (id: string | number, dto: { name?: string; description?: string; imagen_url?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/categories/${id}`, dto);
    return res.data;
  },

  // --- Subcategories ---
  listSubcategories: async () => {
    const res = await adminClient.get<any[]>('/admin/subcategories');
    return res.data;
  },
  createSubcategory: async (dto: { categoryId: string; name: string; description?: string }) => {
    const res = await adminClient.post<any>('/admin/subcategories', dto);
    return res.data;
  },
  updateSubcategory: async (id: string | number, dto: { categoryId?: string; name?: string; description?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/subcategories/${id}`, dto);
    return res.data;
  },

  // --- Brands ---
  listBrands: async () => {
    const res = await adminClient.get<any[]>('/admin/brands');
    return res.data;
  },
  createBrand: async (dto: { name: string }) => {
    const res = await adminClient.post<any>('/admin/brands', dto);
    return res.data;
  },
  updateBrand: async (id: string | number, dto: { name?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/brands/${id}`, dto);
    return res.data;
  },

  // --- Specifications ---
  listSpecifications: async () => {
    const res = await adminClient.get<any[]>('/admin/specifications');
    return res.data;
  },
  createSpecification: async (dto: { name: string; group?: string; unit?: string; description?: string }) => {
    const res = await adminClient.post<any>('/admin/specifications', dto);
    return res.data;
  },
  updateSpecification: async (id: string | number, dto: { name?: string; group?: string; unit?: string; description?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/specifications/${id}`, dto);
    return res.data;
  },
  listProductSpecifications: async () => {
    const res = await adminClient.get<any[]>('/admin/product-specifications');
    return res.data;
  },
  upsertProductSpecifications: async (productId: string | number, specs: Array<{ specificationId: string; value: string; position?: number }>) => {
    const res = await adminClient.post<any>(`/admin/products/${productId}/specifications`, { specs });
    return res.data;
  },

  // --- Inventory & Kardex ---
  listInventory: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/inventory', { params: { page: 1, limit: 500, ...params } });
    return res.data;
  },
  adjustInventory: async (productId: string | number, dto: { quantityChange: number; reason: string }) => {
    const res = await adminClient.post<any>(`/admin/inventory/${productId}/adjust`, dto);
    return res.data;
  },
  listInventoryMovements: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/inventory/movements', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },

  // --- Suppliers & Purchases ---
  listSuppliers: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/suppliers', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  createSupplier: async (dto: { name: string; ruc?: string; phone?: string; email?: string; address?: string; contact?: string }) => {
    const res = await adminClient.post<any>('/admin/suppliers', dto);
    return res.data;
  },
  updateSupplier: async (id: string | number, dto: { name?: string; ruc?: string; phone?: string; email?: string; address?: string; contact?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/suppliers/${id}`, dto);
    return res.data;
  },
  listPurchases: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/purchases', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  createPurchase: async (dto: { supplierId: string; number: string; note?: string; items: Array<{ productId: string; quantity: number; unitCost: number }> }) => {
    const res = await adminClient.post<any>('/admin/purchases', dto);
    return res.data;
  },
  receivePurchase: async (id: string | number) => {
    const res = await adminClient.post<any>(`/admin/purchases/${id}/receive`);
    return res.data;
  },
  cancelPurchase: async (id: string | number) => {
    const res = await adminClient.post<any>(`/admin/purchases/${id}/cancel`);
    return res.data;
  },

  // --- Orders ---
  listOrders: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/orders', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  updateOrderStatus: async (id: string | number, status: string) => {
    const res = await adminClient.patch<any>(`/admin/orders/${id}/status`, { status });
    return res.data;
  },
  cancelOrder: async (id: string | number, reason: string) => {
    const res = await adminClient.post<any>(`/admin/orders/${id}/cancel`, { reason });
    return res.data;
  },

  // --- Shipping & Destinations ---
  listShippings: async () => {
    const res = await adminClient.get<any[]>('/admin/shipping');
    return res.data;
  },
  prepareShipping: async (orderId: string | number) => {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/prepare`);
    return res.data;
  },
  readyShipping: async (orderId: string | number) => {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/ready`);
    return res.data;
  },
  handoverShalom: async (orderId: string | number, dto: { shalomOrderNumber: string; shalomCode: string; shalomKey?: string; agencyOriginName?: string }) => {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/handover-shalom`, dto);
    return res.data;
  },
  confirmDelivery: async (orderId: string | number, dto: { deliveryNote?: string; deliveryProofUrl?: string } = {}) => {
    const res = await adminClient.post<any>(`/admin/shipping/${orderId}/confirm-delivery`, dto);
    return res.data;
  },
  listPickupLocations: async () => {
    const res = await adminClient.get<any[]>('/admin/destinations/pickup-locations');
    return res.data;
  },
  createPickupLocation: async (dto: any) => {
    const res = await adminClient.post<any>('/admin/destinations/pickup-locations', dto);
    return res.data;
  },
  updatePickupLocation: async (id: string | number, dto: any) => {
    const res = await adminClient.patch<any>(`/admin/destinations/pickup-locations/${id}`, dto);
    return res.data;
  },
  listShalomAgencies: async () => {
    const res = await adminClient.get<any[]>('/admin/destinations/shalom-agencies');
    return res.data;
  },
  createShalomAgency: async (dto: any) => {
    const res = await adminClient.post<any>('/admin/destinations/shalom-agencies', dto);
    return res.data;
  },
  updateShalomAgency: async (id: string | number, dto: any) => {
    const res = await adminClient.patch<any>(`/admin/destinations/shalom-agencies/${id}`, dto);
    return res.data;
  },

  // --- Billing ---
  listReceipts: async () => {
    const res = await adminClient.get<any[]>('/admin/billing/receipts');
    return res.data;
  },
  voidReceipt: async (id: string | number, reason: string) => {
    const res = await adminClient.post<any>(`/admin/billing/receipts/${id}/void`, { reason });
    return res.data;
  },
  listSeries: async () => {
    const res = await adminClient.get<any[]>('/admin/billing/series');
    return res.data;
  },
  createSeries: async (dto: { type: string; series: string; nextNumber?: number; active?: boolean }) => {
    const res = await adminClient.post<any>('/admin/billing/series', dto);
    return res.data;
  },
  updateSeries: async (id: string | number, dto: { type?: string; series?: string; nextNumber?: number; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/billing/series/${id}`, dto);
    return res.data;
  },

  // --- Payments ---
  listPayments: async () => {
    const res = await adminClient.get<any[]>('/admin/payments');
    return res.data;
  },
  listPaymentEvents: async () => {
    const res = await adminClient.get<any[]>('/admin/payments/events');
    return res.data;
  },
  refundPayment: async (paymentId: string | number, reason: string) => {
    const res = await adminClient.post<any>(`/admin/payments/${paymentId}/refund`, { reason });
    return res.data;
  },

  // --- Customers & Reviews ---
  listCustomers: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/customers/admin/all', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  listReviews: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/reviews', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  moderateReview: async (id: string | number, status: string) => {
    const res = await adminClient.patch<any>(`/admin/reviews/${id}/moderate`, { status });
    return res.data;
  },

  // --- Promotions & Coupons ---
  listPromotions: async () => {
    const res = await adminClient.get<any[]>('/admin/promotions');
    return res.data;
  },
  createPromotion: async (dto: { productId: string; name: string; description?: string; discountPercentage: number; startsAt: string; endsAt: string }) => {
    const res = await adminClient.post<any>('/admin/promotions', dto);
    return res.data;
  },
  updatePromotion: async (id: string | number, dto: any) => {
    const res = await adminClient.patch<any>(`/admin/promotions/${id}`, dto);
    return res.data;
  },
  listCoupons: async () => {
    const res = await adminClient.get<any[]>('/admin/coupons');
    return res.data;
  },
  createCoupon: async (dto: { code: string; discountPercentage: number; minimumPurchase?: number; maxUses?: number; startDate?: string; endDate?: string }) => {
    const res = await adminClient.post<any>('/admin/coupons', dto);
    return res.data;
  },
  updateCoupon: async (id: string | number, dto: any) => {
    const res = await adminClient.patch<any>(`/admin/coupons/${id}`, dto);
    return res.data;
  },
  deactivateCoupon: async (id: string | number) => {
    const res = await adminClient.patch<any>(`/admin/coupons/${id}/deactivate`);
    return res.data;
  },

  // --- Staff Users & Roles ---
  listUsers: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/users', { params: { page: 1, limit: 100, ...params } });
    return res.data;
  },
  createUser: async (dto: { name: string; email: string; password: string; phone?: string; roleCodes: string[] }) => {
    const res = await adminClient.post<any>('/admin/users', dto);
    return res.data;
  },
  updateUser: async (id: string | number, dto: { name?: string; phone?: string; active?: boolean }) => {
    const res = await adminClient.patch<any>(`/admin/users/${id}`, dto);
    return res.data;
  },
  assignUserRole: async (id: string | number, roleCode: string) => {
    const res = await adminClient.post<any>(`/admin/users/${id}/roles`, { roleCode });
    return res.data;
  },
  listRoles: async () => {
    const res = await adminClient.get<any[]>('/admin/users/roles/all');
    return res.data;
  },

  // --- Audits & Settings ---
  listAudits: async (params: { page?: number; limit?: number } = {}) => {
    const res = await adminClient.get<any>('/admin/audits', { params: { page: 1, limit: 200, ...params } });
    return res.data;
  },
  getSettings: async () => {
    const res = await publicClient.get<any>('/settings');
    return res.data;
  },
  updateSettings: async (dto: any) => {
    const res = await adminClient.patch<any>('/settings/admin', dto);
    return res.data;
  },
};

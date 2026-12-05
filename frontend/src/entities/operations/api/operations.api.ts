import { adminClient, customerClient, publicClient } from '@/shared/api';
import { API_BASE_URL } from '@/shared/config/api.config';

export interface ClaimRecord {
  id: string;
  code: string;
  type: 'RECLAMO' | 'QUEJA';
  customerName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  orderNumber?: string | null;
  detail: string;
  consumerRequest: string;
  status: string;
  providerResponse?: string | null;
  respondedAt?: string | null;
  createdAt: string;
}

export interface RmaRecord {
  id: string;
  code: string;
  orderNumber: string;
  customerEmail: string;
  productSku: string;
  productName: string;
  serialNumber: string;
  reason: string;
  status: string;
  diagnosis?: string | null;
  resolution?: string | null;
  createdAt: string;
}

export const operationsApi = {
  // Libro de Reclamaciones
  async createClaim(dto: {
    type: 'RECLAMO' | 'QUEJA';
    customerName: string;
    documentType: string;
    documentNumber: string;
    email: string;
    phone: string;
    orderNumber?: string;
    detail: string;
    consumerRequest: string;
  }): Promise<ClaimRecord> {
    const res = await publicClient.post<ClaimRecord>('/claims', dto);
    return res.data;
  },

  async listAdminClaims(): Promise<ClaimRecord[]> {
    const res = await adminClient.get<ClaimRecord[]>('/admin/claims');
    return res.data;
  },

  async respondClaim(id: string, dto: { status: string; providerResponse?: string }): Promise<ClaimRecord> {
    const res = await adminClient.patch<ClaimRecord>(`/admin/claims/${id}`, dto);
    return res.data;
  },

  // Garantías / RMA (N° Serie)
  async createRma(dto: {
    orderNumber: string;
    productSku: string;
    productName: string;
    serialNumber: string;
    reason: string;
    customerEmail?: string;
  }): Promise<RmaRecord> {
    const res = await customerClient.post<RmaRecord>('/rma', dto);
    return res.data;
  },

  async listMyRma(): Promise<RmaRecord[]> {
    const res = await customerClient.get<RmaRecord[]>('/rma/me');
    return res.data;
  },

  async listAdminRma(): Promise<RmaRecord[]> {
    const res = await adminClient.get<RmaRecord[]>('/admin/rma');
    return res.data;
  },

  async updateAdminRma(
    id: string,
    dto: { status: string; diagnosis?: string; resolution?: string },
  ): Promise<RmaRecord> {
    const res = await adminClient.patch<RmaRecord>(`/admin/rma/${id}`, dto);
    return res.data;
  },

  // Alertas de stock
  async subscribeStockAlert(productId: string, email: string): Promise<{ ok: boolean; message: string }> {
    const res = await publicClient.post('/catalog/stock-alerts', { productId, email });
    return res.data;
  },

  // Consulta DNI / RUC
  async lookupDocument(type: 'DNI' | 'RUC', number: string): Promise<{
    valid: boolean;
    documentType: string;
    documentNumber: string;
    fullName?: string;
    address?: string;
    source: string;
  }> {
    const res = await publicClient.get(`/customers/lookup/${type}/${number}`);
    return res.data;
  },

  // Cotización PDF
  async downloadQuotePdf(dto: {
    customerName?: string;
    documentNumber?: string;
    items: Array<{ sku?: string; name: string; quantity: number; unitPrice: number }>;
  }): Promise<void> {
    const res = await publicClient.post('/orders/quote-pdf', dto, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'COTIZACION_DATACOMP.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  // Exportaciones CSV Admin
  async downloadAdminCsv(endpoint: '/admin/billing/export-sales-csv' | '/admin/inventory/export-kardex-csv', filename: string): Promise<void> {
    const res = await adminClient.get(endpoint, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  // Subida de imagen de producto
  async uploadProductImage(file: File): Promise<{ url: string; filename: string; sizeBytes: number }> {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      reader.readAsDataURL(file);
    });
    const res = await adminClient.post<{ url: string; filename: string; sizeBytes: number }>(
      '/admin/products/upload-image',
      { filename: file.name, base64Data },
    );
    const origin = API_BASE_URL.replace(/\/api\/v1$/, '');
    return {
      ...res.data,
      url: res.data.url.startsWith('http') ? res.data.url : `${origin}${res.data.url}`,
    };
  },
};

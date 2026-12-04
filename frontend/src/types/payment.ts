// ============================================================================
// 11. PAGOS, PASARELAS Y EVENTOS (STRIPE / YAPE / PLIN - V7)
// ============================================================================

export type MetodoPagoCodigo = 'STRIPE' | 'YAPE' | 'PLIN';
export type MetodoPagoTipo = 'PASARELA' | 'TRANSFERENCIA' | 'BILLETERA' | 'CONTRAENTREGA';

export interface MetodoPago {
  id: number | string;
  codigo: MetodoPagoCodigo | string;
  nombre: string;
  activo: boolean;
  tipo?: MetodoPagoTipo; // Soporte legacy
  created_at?: string;
  updated_at?: string;
}

export type PagoEstado =
  | 'PENDIENTE'
  | 'PROCESANDO'
  | 'PAGADO'
  | 'FALLIDO'
  | 'CANCELADO'
  | 'REEMBOLSADO'
  | 'AUTORIZADO'
  | 'CAPTURADO'
  | 'PARCIAL_REEMBOLSO';

export interface Pago {
  id: number | string;
  pedido_id: number | string;
  metodo_pago_id: number | string;
  monto: number;
  moneda: 'PEN' | string;
  estado: PagoEstado;
  numero_operacion?: string | null;
  verificado_por?: number | string | null;
  verificado_en?: string | null;
  idempotency_key?: string | null;
  stripe_payment_intent_id?: string | null;
  stripe_estado?: string | null;
  stripe_charge_id?: string | null;
  stripe_payment_method_id?: string | null;
  stripe_customer_id?: string | null;
  stripe_receipt_url?: string | null;
  stripe_livemode?: boolean | null;
  tarjeta_marca?: string | null;
  tarjeta_ultimos4?: string | null;
  codigo_error?: string | null;
  mensaje_error?: string | null;
  pagado_en?: string | null;
  reembolsado_en?: string | null;
  created_at?: string;
  updated_at?: string;

  // Joined aliases for display
  metodo_nombre?: string;
  pedido_numero?: string;
  verificado_por_nombre?: string;

  // Legacy fields
  proveedor?: string | null;
  referencia_proveedor?: string | null;
  stripe_checkout_session_id?: string | null;
}

export interface PagoEvento {
  id: number | string;
  pago_id: number | string;
  proveedor: 'STRIPE' | string;
  proveedor_evento_id: string;
  tipo_evento: string;
  contenido?: Record<string, unknown> | null;
  procesado: boolean;
  recibido_en?: string;
  procesado_en?: string | null;
  mensaje_error?: string | null;
}

export type PaymentMethodType = 'card' | 'yape' | 'plin' | 'transfer' | 'stripe';

export interface CardData {
  number: string;
  holderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  installments: number;
}

export interface PaymentData {
  method: PaymentMethodType;
  cardData?: CardData;
  digitalWalletCode?: string;
  operationNumber?: string;
  bankSelected?: string;
  invoiceType?: 'boleta' | 'factura';
  invoiceRuc?: string;
  invoiceCompanyName?: string;
  invoiceAddress?: string;
  // Stripe Hosted Gateway Data
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  stripeCheckoutUrl?: string;
  stripeReceiptUrl?: string;
  stripeCustomerEmail?: string;
  stripeCardBrand?: string;
  stripeLast4?: string;
  stripeStatus?: string;
  stripeDate?: string;
}

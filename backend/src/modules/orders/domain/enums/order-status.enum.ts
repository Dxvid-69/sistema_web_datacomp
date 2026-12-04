export enum OrderState {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADO = 'CONFIRMADO',
  CANCELADO = 'CANCELADO',
  COMPLETADO = 'COMPLETADO',
}

export enum DeliveryMethod {
  RETIRO = 'RETIRO',
  ENVIO = 'ENVIO',
}

export enum ReceiptType {
  BOLETA = 'BOLETA',
  FACTURA = 'FACTURA',
}

export enum BillingDocumentType {
  DNI = 'DNI',
  CE = 'CE',
  RUC = 'RUC',
}

export enum ConsigneeDocumentType {
  DNI = 'DNI',
  CE = 'CE',
  PASAPORTE = 'PASAPORTE',
}

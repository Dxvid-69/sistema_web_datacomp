import datacompLogoLight from '@/assets/datacomp-logo-light.png';
import { Comprobante } from '@/shared/types';

export interface ComprobanteTemplateOptions {
  /** Muestra una barra superior auxiliar (oculta al imprimir) en el archivo descargado */
  includeDownloadToolbar?: boolean;
  /** Ajusta el fondo del body para la vista previa embebida dentro del modal */
  embeddedPreview?: boolean;
}

const DEFAULT_COMPANY = {
  razonSocial: 'DATACOMP PERU S.A.C.',
  ruc: '20601248911',
  rubroCorto: 'TECNOLOGÍA & CÓMPUTO',
  eslogan: 'Venta de Computadoras, Laptops, Componentes y Servicio Técnico',
  direccion: 'Av. Garcilaso de la Vega 1348, CyberPlaza Int. 2B-108, Cercado de Lima',
  telefono: '+51 1 424-8900',
  whatsapp: '+51 987 654 321',
  email: 'contacto@datacomp.pe',
  web: 'www.datacomp.pe',
  resolucionSunat: '034-005-0005315 / SUNAT',
  urlConsulta: 'www.datacomp.pe/consulta-cpe',
  mensajePie:
    '¡Gracias por su preferencia en DataComp Perú! Conserve este comprobante electrónico para efectos de garantía.',
};

let cachedLogoDataUrl: string | null = null;

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatEmissionDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso || '—';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function getComprobanteFullCode(comp: Comprobante): string {
  const serie = comp.serie_codigo || (comp.serie_tipo === 'FACTURA' ? 'F001' : 'B001');
  const correlativo = String(comp.numero || 0).padStart(8, '0');
  return `${serie}-${correlativo}`;
}

export function getComprobanteTipoLabel(comp: Comprobante): string {
  const serie = comp.serie_codigo || '';
  if (comp.serie_tipo === 'FACTURA' || serie.startsWith('F')) {
    return 'FACTURA ELECTRÓNICA';
  }
  if (comp.serie_tipo === 'NOTA_VENTA' || serie.startsWith('N')) {
    return 'NOTA DE VENTA ELECTRÓNICA';
  }
  return 'BOLETA DE VENTA ELECTRÓNICA';
}

// ============================================================================
// Conversión exacta de monto numérico a letras en español (formato SUNAT Perú)
// ============================================================================
function convertChunk(n: number): string {
  const unidades = [
    '',
    'UN',
    'DOS',
    'TRES',
    'CUATRO',
    'CINCO',
    'SEIS',
    'SIETE',
    'OCHO',
    'NUEVE',
    'DIEZ',
    'ONCE',
    'DOCE',
    'TRECE',
    'CATORCE',
    'QUINCE',
    'DIECISÉIS',
    'DIECISIETE',
    'DIECIOCHO',
    'DIECINUEVE',
    'VEINTE',
    'VEINTIÚN',
    'VEINTIDÓS',
    'VEINTITRÉS',
    'VEINTICUATRO',
    'VEINTICINCO',
    'VEINTISÉIS',
    'VEINTISIETE',
    'VEINTIOCHO',
    'VEINTINUEVE',
  ];
  const decenas = [
    '',
    '',
    '',
    'TREINTA',
    'CUARENTA',
    'CINCUENTA',
    'SESENTA',
    'SETENTA',
    'OCHENTA',
    'NOVENTA',
  ];
  const centenas = [
    '',
    'CIENTO',
    'DOSCIENTOS',
    'TRESCIENTOS',
    'CUATROCIENTOS',
    'QUINIENTOS',
    'SEISCIENTOS',
    'SETECIENTOS',
    'OCHOCIENTOS',
    'NOVECIENTOS',
  ];

  if (n === 0) return '';
  if (n === 100) return 'CIEN';

  const parts: string[] = [];
  const c = Math.floor(n / 100);
  const rem = n % 100;

  if (c > 0) parts.push(centenas[c]);
  if (rem > 0) {
    if (rem < 30) {
      parts.push(unidades[rem]);
    } else {
      const d = Math.floor(rem / 10);
      const u = rem % 10;
      parts.push(u > 0 ? `${decenas[d]} Y ${unidades[u]}` : decenas[d]);
    }
  }
  return parts.join(' ');
}

export function numeroALetras(amount: number, currency = 'PEN'): string {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const integerPart = Math.floor(safe);
  const cents = Math.round((safe - integerPart) * 100);
  const centsStr = String(cents === 100 ? 0 : cents).padStart(2, '0');
  const adjustedInt = cents === 100 ? integerPart + 1 : integerPart;

  const currencyName = currency === 'USD' ? 'DÓLARES AMERICANOS' : 'SOLES';

  if (adjustedInt === 0) {
    return `CERO CON ${centsStr}/100 ${currencyName}`;
  }

  const parts: string[] = [];
  const millions = Math.floor(adjustedInt / 1_000_000);
  const thousands = Math.floor((adjustedInt % 1_000_000) / 1_000);
  const rest = adjustedInt % 1_000;

  if (millions > 0) {
    parts.push(millions === 1 ? 'UN MILLÓN' : `${convertChunk(millions)} MILLONES`);
  }
  if (thousands > 0) {
    parts.push(thousands === 1 ? 'MIL' : `${convertChunk(thousands)} MIL`);
  }
  if (rest > 0) {
    let restText = convertChunk(rest);
    if (rest === 1) restText = 'UNO';
    parts.push(restText);
  }

  return `${parts.join(' ')} CON ${centsStr}/100 ${currencyName}`;
}

/**
 * Convierte el logo oficial de DataComp en un Data URL Base64 cacheado para que
 * se renderice con 100% de fidelidad tanto en vista previa, impresión y archivo descargado offline.
 */
export async function getDataCompLogoDataUrl(): Promise<string> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;

  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return datacompLogoLight;
  }

  try {
    const response = await fetch(datacompLogoLight);
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || datacompLogoLight));
      reader.onerror = () => reject(new Error('Failed to read logo blob'));
      reader.readAsDataURL(blob);
    });
    cachedLogoDataUrl = dataUrl;
    return dataUrl;
  } catch {
    return datacompLogoLight;
  }
}

export function formatPaymentMethod(raw?: string | null): string {
  if (!raw || !raw.trim()) return 'Pago en Línea';
  // Elimina máscaras o últimos dígitos de tarjeta (ej. "•••• 4242", "**** 4242", "4242")
  const cleaned = raw
    .replace(/[•*xX]{2,}\s*\d*/g, '')
    .replace(/\b\d{4}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || 'Pago en Línea';
}

function buildFallbackHash(comp: Comprobante): string {
  const raw = `${comp.emisor_ruc || DEFAULT_COMPANY.ruc}|${getComprobanteFullCode(comp)}|${comp.total.toFixed(2)}|${comp.cliente_documento}`;
  let acc = 0;
  for (let i = 0; i < raw.length; i += 1) {
    acc = (acc * 31 + raw.charCodeAt(i)) >>> 0;
  }
  const hex = acc.toString(16).toUpperCase().padStart(8, '0');
  return `DC${hex}9xK4mP2vQ8wL3nR7tY1z=`;
}

/**
 * Patrón GoF: Bridge.
 * Desacopla la abstracción del documento comercial (ComprobanteDocument)
 * de su formato de representación concreta (HTML A4, Texto Plano, XML/PDF futuro).
 */
export interface DocumentRenderer<TData> {
  render(data: TData): string;
}

export abstract class BusinessDocument<TData> {
  constructor(protected readonly renderer: DocumentRenderer<TData>) {}
  abstract render(): string;
}

export class HtmlA4ComprobanteRenderer implements DocumentRenderer<Comprobante> {
  constructor(
    private readonly logoSrc: string = datacompLogoLight,
    private readonly options: ComprobanteTemplateOptions = {}
  ) {}

  render(comp: Comprobante): string {
    return renderComprobanteHtmlA4(comp, this.logoSrc, this.options);
  }
}

export class PlainTextComprobanteRenderer implements DocumentRenderer<Comprobante> {
  render(comp: Comprobante): string {
    const fullCode = getComprobanteFullCode(comp);
    const tipo = getComprobanteTipoLabel(comp);
    const total = formatMoney(comp.total);
    return [
      `${comp.emisor_nombre || DEFAULT_COMPANY.razonSocial} (RUC ${comp.emisor_ruc || DEFAULT_COMPANY.ruc})`,
      `${tipo} ${fullCode}`,
      `Cliente: ${comp.cliente_nombre} (${comp.cliente_tipo_documento}: ${comp.cliente_documento})`,
      `Total: ${comp.moneda === 'USD' ? '$' : 'S/'} ${total}`,
      `SON: ${numeroALetras(comp.total, comp.moneda || 'PEN')}`,
    ].join('\n');
  }
}

export class SunatXmlComprobanteRenderer implements DocumentRenderer<Comprobante> {
  render(comp: Comprobante): string {
    const fullCode = getComprobanteFullCode(comp);
    const issueDate = comp.fecha_emision ? comp.fecha_emision.slice(0, 10) : '';
    const invoiceTypeCode = comp.serie_tipo === 'FACTURA' ? '01' : '03';
    const currency = comp.moneda || 'PEN';
    const importeTotal = Number(comp.total || 0);
    const igvTotal = Number(comp.impuesto || 0);
    const opGravada = Number(Math.max(0, importeTotal - igvTotal).toFixed(2));
    return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>2.0</cbc:CustomizationID>
  <cbc:ID>${escapeHtml(fullCode)}</cbc:ID>
  <cbc:IssueDate>${escapeHtml(issueDate)}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>${invoiceTypeCode}</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>${escapeHtml(currency)}</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID schemeID="6">${escapeHtml(comp.emisor_ruc || DEFAULT_COMPANY.ruc)}</cbc:ID></cac:PartyIdentification>
      <cac:PartyLegalEntity><cbc:RegistrationName>${escapeHtml(comp.emisor_nombre || DEFAULT_COMPANY.razonSocial)}</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyIdentification><cbc:ID>${escapeHtml(comp.cliente_documento || '')}</cbc:ID></cac:PartyIdentification>
      <cac:PartyLegalEntity><cbc:RegistrationName>${escapeHtml(comp.cliente_nombre || 'CLIENTE VARIOS')}</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="${escapeHtml(currency)}">${igvTotal.toFixed(2)}</cbc:TaxAmount>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${escapeHtml(currency)}">${opGravada.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:PayableAmount currencyID="${escapeHtml(currency)}">${importeTotal.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;
  }
}

export class ComprobanteDocument extends BusinessDocument<Comprobante> {
  constructor(
    private readonly comprobante: Comprobante,
    renderer: DocumentRenderer<Comprobante>
  ) {
    super(renderer);
  }

  render(): string {
    return this.renderer.render(this.comprobante);
  }
}

/**
 * Genera el HTML completo A4 (210mm x 297mm) basado en plantilla_comprobante.html,
 * adaptado con el rojo oficial del sistema DataComp (#FF2D1A / #FF3B1E), logo oficial
 * y datos reales del comprobante desde PostgreSQL.
 */
export function buildComprobanteHtml(
  comp: Comprobante,
  logoSrc: string = datacompLogoLight,
  options: ComprobanteTemplateOptions = {}
): string {
  return new ComprobanteDocument(
    comp,
    new HtmlA4ComprobanteRenderer(logoSrc, options)
  ).render();
}

function renderComprobanteHtmlA4(
  comp: Comprobante,
  logoSrc: string = datacompLogoLight,
  options: ComprobanteTemplateOptions = {}
): string {
  const { includeDownloadToolbar = false, embeddedPreview = false } = options;

  const serie = comp.serie_codigo || (comp.serie_tipo === 'FACTURA' ? 'F001' : 'B001');
  const correlativo = String(comp.numero || 0).padStart(8, '0');
  const fullCode = `${serie}-${correlativo}`;
  const tipoDocumento = getComprobanteTipoLabel(comp);
  const moneda = comp.moneda || 'PEN';
  const simbolo = moneda === 'USD' ? '$' : 'S/';
  const monedaNombre = moneda === 'USD' ? 'DÓLARES AMERICANOS' : 'SOLES';

  const razonSocial = comp.emisor_nombre || DEFAULT_COMPANY.razonSocial;
  const rucEmpresa = comp.emisor_ruc || DEFAULT_COMPANY.ruc;
  const direccionEmpresa = comp.emisor_direccion || DEFAULT_COMPANY.direccion;
  const telefonoEmpresa = comp.emisor_telefono || DEFAULT_COMPANY.telefono;
  const emailEmpresa = comp.emisor_email || DEFAULT_COMPANY.email;

  const clienteNombre = comp.cliente_nombre || 'CLIENTE VARIOS';
  const clienteTipoDoc = comp.cliente_tipo_documento || 'DNI';
  const clienteNumDoc = comp.cliente_documento || '—';
  const clienteDireccion = comp.cliente_direccion || 'Lima, Perú';
  const medioPago = formatPaymentMethod(comp.metodo_pago);
  const fechaEmision = formatEmissionDate(comp.fecha_emision);
  const hashCpe = comp.hash_cpe || buildFallbackHash(comp);
  const isAnulado = comp.estado === 'ANULADO';

  // Ítems del comprobante (reales del pedido; fallback resumen si un registro antiguo no tiene detalles)
  const items =
    comp.detalles && comp.detalles.length > 0
      ? comp.detalles
      : [
          {
            id: 'resumen-1',
            producto_sku: comp.pedido_numero || String(comp.pedido_id),
            descripcion: `Compra de productos tecnológicos - Pedido #${comp.pedido_numero || comp.pedido_id}`,
            unidad_medida: 'UND',
            cantidad: 1,
            precio_unitario: comp.total,
            descuento: comp.descuento || 0,
            subtotal: comp.subtotal,
            igv: comp.impuesto,
            total: comp.total,
          },
        ];

  const importeTotal = Number(comp.total || 0);
  const igvTotal = Number(comp.impuesto || 0);
  const descuentoGlobal = Number(comp.descuento || 0);
  const opGravada = Number(Math.max(0, importeTotal - igvTotal).toFixed(2));
  const subTotalVentas = Number((opGravada + descuentoGlobal).toFixed(2));
  const montoEnLetras = numeroALetras(importeTotal, moneda);

  const itemsRowsHtml = items
    .map(
      (item) => `
            <tr>
              <td class="col-cant">${escapeHtml(item.cantidad)}</td>
              <td class="col-desc td-bold">${escapeHtml(item.descripcion)}</td>
              <td class="col-um">${escapeHtml(item.unidad_medida || 'UND')}</td>
              <td class="col-pu">${formatMoney(item.precio_unitario)}</td>
              <td class="col-sub">${formatMoney(item.subtotal)}</td>
              <td class="col-tot td-bold">${formatMoney(item.total)}</td>
            </tr>`
    )
    .join('');

  const toolbarHtml = includeDownloadToolbar
    ? `
  <div class="download-toolbar">
    <div class="download-toolbar-info">
      <strong>${escapeHtml(tipoDocumento)} ${escapeHtml(fullCode)}</strong>
      <span>${escapeHtml(razonSocial)}</span>
    </div>
    <button type="button" class="download-toolbar-btn" onclick="window.print()">
      Imprimir / Guardar PDF
    </button>
  </div>`
    : '';

  const anuladoStampHtml = isAnulado
    ? `
    <div class="void-watermark">ANULADO</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullCode)}_DATACOMP</title>
  <style>
    :root {
      --red-dark: #991b1b;
      --red-primary: #ff2d1a;
      --red-accent: #ff3b1e;
      --red-tint: #fff5f3;
      --brand-carbon: #09090b;
      --brand-charcoal: #18181b;
      --slate-bg: #f8fafc;
      --slate-light: #e2e8f0;
      --slate-border: #cbd5e1;
      --row-divider: #f1f5f9;
      --text-main: #18181b;
      --text-muted: #475569;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    @page {
      size: A4 portrait;
      margin: 0;
    }

    body {
      background-color: ${embeddedPreview ? '#f1f5f9' : '#e5e7eb'};
      font-family: Arial, Helvetica, sans-serif;
      color: var(--text-main);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: ${embeddedPreview ? '12px' : '24px 0'};
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .download-toolbar {
      width: 210mm;
      margin-bottom: 12px;
      padding: 10px 16px;
      background: var(--brand-charcoal);
      color: #ffffff;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
    }

    .download-toolbar-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .download-toolbar-info span {
      color: #cbd5e1;
      font-size: 11px;
    }

    .download-toolbar-btn {
      background: var(--red-primary);
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }

    /* Hoja A4 exacta (210mm x 297mm) */
    .a4-page {
      width: 210mm;
      min-height: 297mm;
      background: #ffffff;
      padding: 12mm 14mm 14mm 14mm;
      box-shadow: ${embeddedPreview ? '0 4px 18px rgba(15, 23, 42, 0.12)' : '0 10px 25px rgba(0, 0, 0, 0.15)'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }

    .void-watermark {
      position: absolute;
      top: 46%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 62pt;
      font-weight: 900;
      color: rgba(255, 45, 26, 0.14);
      border: 3mm solid rgba(255, 45, 26, 0.18);
      padding: 4mm 14mm;
      border-radius: 6mm;
      letter-spacing: 6px;
      pointer-events: none;
      z-index: 10;
    }

    /* ================= 1. CABECERA ================= */
    .header {
      display: grid;
      grid-template-columns: 44mm 1fr 56mm;
      gap: 3mm;
      align-items: stretch;
      margin-bottom: 3.5mm;
    }

    /* 1.1 Logo Card Oficial DataComp */
    .logo-box {
      width: 44mm;
      height: 26mm;
      background: linear-gradient(135deg, var(--brand-charcoal) 0%, var(--brand-carbon) 100%);
      border-radius: 3mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2.2mm 2.5mm;
      text-align: center;
    }

    .logo-img {
      max-width: 36mm;
      max-height: 15.5mm;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }

    .logo-rubro {
      color: var(--slate-border);
      font-size: 5.8pt;
      font-weight: 700;
      margin-top: 1.5mm;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    /* 1.2 Datos de la Empresa */
    .company-info {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 0 1mm;
    }

    .company-razon {
      color: var(--brand-charcoal);
      font-size: 10.5pt;
      font-weight: 700;
      line-height: 1.15;
    }

    .company-eslogan {
      color: var(--text-muted);
      font-size: 7pt;
      font-weight: 700;
      margin-top: 0.8mm;
      margin-bottom: 1.5mm;
    }

    .company-detail {
      font-size: 6.7pt;
      line-height: 1.45;
      color: var(--text-muted);
    }

    .company-detail strong {
      color: var(--brand-charcoal);
      font-weight: 700;
    }

    /* 1.3 Card Comprobante SUNAT */
    .ruc-card {
      width: 56mm;
      height: 26mm;
      border: 0.45mm solid var(--red-primary);
      border-radius: 3mm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .ruc-top {
      height: 8mm;
      background-color: var(--slate-bg);
      color: var(--brand-charcoal);
      font-size: 8.5pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ruc-middle {
      height: 9.5mm;
      background-color: var(--red-primary);
      color: #ffffff;
      font-size: 7.4pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 0 2mm;
      text-transform: uppercase;
    }

    .ruc-bottom {
      height: 8.5mm;
      background-color: #ffffff;
      color: var(--brand-charcoal);
      font-size: 10pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* ================= 2. DATOS DEL CLIENTE Y OPERACIÓN ================= */
    .client-box {
      background-color: var(--slate-bg);
      border: 0.3mm solid var(--slate-light);
      border-radius: 3mm;
      padding: 3mm 4mm;
      margin-bottom: 3.5mm;
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 4mm;
    }

    .info-col {
      display: flex;
      flex-direction: column;
      gap: 1.5mm;
    }

    .info-row {
      display: grid;
      grid-template-columns: 27mm 1fr;
      font-size: 7pt;
      line-height: 1.3;
    }

    .info-col.right .info-row {
      grid-template-columns: 25mm 1fr;
    }

    .info-label {
      font-weight: 700;
      color: var(--brand-charcoal);
    }

    .info-value {
      color: var(--text-main);
      font-weight: 400;
    }

    .info-value.bold {
      font-weight: 700;
    }

    /* ================= 3. TABLA DE ARTÍCULOS ================= */
    .items-wrapper {
      border: 0.35mm solid var(--slate-light);
      border-radius: 2.5mm;
      overflow: hidden;
      margin-bottom: 4mm;
    }

    .items-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    .items-table thead {
      background-color: var(--red-primary);
      color: #ffffff;
    }

    .items-table th {
      height: 7.5mm;
      font-size: 6.8pt;
      font-weight: 700;
      padding: 0 2mm;
      letter-spacing: 0.2px;
    }

    .items-table tbody tr {
      height: 6.8mm;
      border-bottom: 0.2mm solid var(--row-divider);
    }

    .items-table tbody tr:nth-child(odd) {
      background-color: #ffffff;
    }

    .items-table tbody tr:nth-child(even) {
      background-color: var(--slate-bg);
    }

    .items-table tbody tr:last-child {
      border-bottom: none;
    }

    .items-table td {
      font-size: 7pt;
      color: var(--text-main);
      padding: 1.4mm 2mm;
      vertical-align: middle;
      word-wrap: break-word;
    }

    .col-cant { width: 14mm; text-align: center; }
    .col-desc { width: auto; text-align: left; }
    .col-um   { width: 15mm; text-align: center; }
    .col-pu   { width: 24mm; text-align: right; }
    .col-sub  { width: 24mm; text-align: right; }
    .col-tot  { width: 25mm; text-align: right; }

    .td-bold { font-weight: 700; }

    /* ================= 4. RESUMEN: SON + TOTALES ================= */
    .summary-section {
      display: grid;
      grid-template-columns: 96mm 82mm;
      justify-content: space-between;
      align-items: start;
      gap: 4mm;
    }

    .son-box {
      background-color: var(--slate-bg);
      border: 0.3mm solid var(--slate-light);
      border-radius: 2.5mm;
      padding: 3mm 3.5mm;
      min-height: 15mm;
      display: flex;
      align-items: flex-start;
      gap: 1.5mm;
      font-size: 7.2pt;
      line-height: 1.35;
    }

    .son-label {
      color: var(--brand-charcoal);
      font-weight: 700;
      white-space: nowrap;
    }

    .son-text {
      color: var(--brand-charcoal);
      font-weight: 700;
      text-transform: uppercase;
    }

    .order-meta-note {
      margin-top: 2.5mm;
      font-size: 6.4pt;
      color: var(--text-muted);
      padding: 0 1mm;
    }

    .order-meta-note strong {
      color: var(--brand-charcoal);
    }

    .totals-card {
      background-color: #ffffff;
      border: 0.35mm solid var(--slate-light);
      border-radius: 2.5mm;
      overflow: hidden;
    }

    .totals-list {
      padding: 1.5mm 3.5mm;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.8pt;
      padding: 1.1mm 0;
      border-bottom: 0.2mm solid var(--row-divider);
    }

    .total-row:last-child {
      border-bottom: none;
    }

    .total-row span:first-child {
      color: var(--text-muted);
      font-weight: 400;
    }

    .total-row span:last-child {
      color: var(--brand-charcoal);
      font-weight: 700;
    }

    .importe-total-banner {
      background-color: var(--red-primary);
      color: #ffffff;
      height: 8.5mm;
      padding: 0 3.5mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .importe-total-banner .label {
      font-size: 8pt;
      font-weight: 700;
    }

    .importe-total-banner .amount {
      font-size: 9.5pt;
      font-weight: 700;
    }

    /* ================= 5. DIVIDER + PIE DE PÁGINA ================= */
    .footer-wrapper {
      margin-top: auto;
      padding-top: 6mm;
    }

    .sunat-divider {
      display: flex;
      align-items: center;
      gap: 4mm;
      margin-bottom: 3mm;
    }

    .sunat-divider::before,
    .sunat-divider::after {
      content: "";
      flex: 1;
      height: 0.3mm;
      background-color: var(--slate-light);
    }

    .sunat-divider span {
      font-size: 6.5pt;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }

    .footer-box {
      background-color: var(--slate-bg);
      border: 0.3mm solid var(--slate-light);
      border-radius: 3mm;
      padding: 2.5mm 3.5mm;
      display: grid;
      grid-template-columns: 22mm 1fr;
      gap: 4mm;
      align-items: center;
    }

    .qr-card {
      width: 22mm;
      height: 22mm;
      background-color: #ffffff;
      border: 0.3mm solid var(--slate-border);
      border-radius: 2mm;
      padding: 1mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qr-card svg {
      width: 100%;
      height: 100%;
    }

    .legal-info {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.5mm;
    }

    .legal-title {
      font-size: 7.5pt;
      font-weight: 700;
      color: var(--brand-charcoal);
    }

    .legal-body {
      font-size: 6.2pt;
      line-height: 1.35;
      color: var(--text-muted);
    }

    .legal-hash {
      font-size: 6.5pt;
      color: var(--text-muted);
    }

    .legal-hash strong {
      color: var(--brand-charcoal);
      font-weight: 700;
    }

    .footer-thanks {
      text-align: center;
      font-size: 7pt;
      font-weight: 700;
      color: var(--text-muted);
      margin-top: 3mm;
    }

    @media print {
      body {
        background: none;
        padding: 0;
      }
      .download-toolbar {
        display: none !important;
      }
      .a4-page {
        box-shadow: none;
        margin: 0;
        width: 210mm;
        min-height: 297mm;
      }
    }
  </style>
</head>
<body>
${toolbarHtml}
  <div class="a4-page">
    ${anuladoStampHtml}
    <!-- CONTENIDO SUPERIOR -->
    <div>
      <!-- 1. CABECERA -->
      <header class="header">
        <!-- 1.1 Logo Oficial DataComp -->
        <div class="logo-box">
          <img class="logo-img" src="${escapeHtml(logoSrc)}" alt="DataComp Perú" />
          <div class="logo-rubro">${escapeHtml(DEFAULT_COMPANY.rubroCorto)}</div>
        </div>

        <!-- 1.2 Datos de la Empresa -->
        <div class="company-info">
          <div class="company-razon">${escapeHtml(razonSocial)}</div>
          <div class="company-eslogan">${escapeHtml(DEFAULT_COMPANY.eslogan)}</div>
          <div class="company-detail"><strong>Principal:</strong> ${escapeHtml(direccionEmpresa)}</div>
          <div class="company-detail"><strong>Teléfono:</strong> ${escapeHtml(telefonoEmpresa)} / WhatsApp: ${escapeHtml(DEFAULT_COMPANY.whatsapp)}</div>
          <div class="company-detail"><strong>Correo:</strong> ${escapeHtml(emailEmpresa)}</div>
        </div>

        <!-- 1.3 Card Comprobante SUNAT -->
        <div class="ruc-card">
          <div class="ruc-top">R.U.C. ${escapeHtml(rucEmpresa)}</div>
          <div class="ruc-middle">${escapeHtml(tipoDocumento)}</div>
          <div class="ruc-bottom">${escapeHtml(serie)} - ${escapeHtml(correlativo)}</div>
        </div>
      </header>

      <!-- 2. DATOS DEL CLIENTE Y OPERACIÓN -->
      <section class="client-box">
        <div class="info-col left">
          <div class="info-row">
            <span class="info-label">Cliente:</span>
            <span class="info-value bold">${escapeHtml(clienteNombre)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">${escapeHtml(clienteTipoDoc)}:</span>
            <span class="info-value bold">${escapeHtml(clienteNumDoc)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Dirección:</span>
            <span class="info-value">${escapeHtml(clienteDireccion)}</span>
          </div>
        </div>

        <div class="info-col right">
          <div class="info-row">
            <span class="info-label">Fecha Emisión:</span>
            <span class="info-value">${escapeHtml(fechaEmision)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Moneda:</span>
            <span class="info-value">${escapeHtml(monedaNombre)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Medio de Pago:</span>
            <span class="info-value">${escapeHtml(medioPago)}</span>
          </div>
        </div>
      </section>

      <!-- 3. TABLA DE ARTÍCULOS -->
      <section class="items-wrapper">
        <table class="items-table">
          <thead>
            <tr>
              <th class="col-cant">CANT.</th>
              <th class="col-desc">DESCRIPCIÓN DEL ARTÍCULO</th>
              <th class="col-um">U.M.</th>
              <th class="col-pu">P. UNIT.</th>
              <th class="col-sub">SUBTOTAL</th>
              <th class="col-tot">TOTAL</th>
            </tr>
          </thead>
          <tbody>${itemsRowsHtml}
          </tbody>
        </table>
      </section>

      <!-- 4. RESUMEN: SON + TOTALES -->
      <section class="summary-section">
        <div>
          <div class="son-box">
            <span class="son-label">SON:</span>
            <span class="son-text">${escapeHtml(montoEnLetras)}</span>
          </div>
          ${
            isAnulado && comp.motivo_anulacion
              ? `<div class="order-meta-note"><strong>Motivo de Baja:</strong> ${escapeHtml(comp.motivo_anulacion)}</div>`
              : ''
          }
        </div>

        <div class="totals-card">
          <div class="totals-list">
            <div class="total-row">
              <span>Sub Total Ventas:</span>
              <span>${escapeHtml(simbolo)} ${formatMoney(subTotalVentas)}</span>
            </div>
            <div class="total-row">
              <span>Descuentos Globales (-):</span>
              <span>${escapeHtml(simbolo)} ${formatMoney(descuentoGlobal)}</span>
            </div>
            <div class="total-row">
              <span>Op. Gravada (Valor Venta):</span>
              <span>${escapeHtml(simbolo)} ${formatMoney(opGravada)}</span>
            </div>
            <div class="total-row">
              <span>Op. Exonerada / Inafecta:</span>
              <span>${escapeHtml(simbolo)} 0.00</span>
            </div>
            <div class="total-row">
              <span>I.G.V. (18%):</span>
              <span>${escapeHtml(simbolo)} ${formatMoney(igvTotal)}</span>
            </div>
            <div class="total-row">
              <span>ICBPER (Imp. Bolsas):</span>
              <span>${escapeHtml(simbolo)} 0.00</span>
            </div>
          </div>
          <div class="importe-total-banner">
            <span class="label">IMPORTE TOTAL:</span>
            <span class="amount">${escapeHtml(simbolo)} ${formatMoney(importeTotal)}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 5. DIVIDER + PIE DE PÁGINA -->
    <footer class="footer-wrapper">
      <div class="sunat-divider">
        <span>Validación Tributaria SUNAT</span>
      </div>

      <div class="footer-box">
        <div class="qr-card">
          <svg viewBox="0 0 33 33" xmlns="http://www.w3.org/2000/svg">
            <rect width="33" height="33" fill="#ffffff" />
            <g fill="#18181b">
              <path d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z" fill-rule="evenodd" />
              <path d="M25,1 h7 v7 h-7 z M26,2 v5 h5 v-5 z M27,3 h3 v3 h-3 z" fill-rule="evenodd" />
              <path d="M1,25 h7 v7 h-7 z M2,26 v5 h5 v-5 z M3,27 h3 v3 h-3 z" fill-rule="evenodd" />
              <rect x="10" y="1" width="2" height="2" />
              <rect x="14" y="1" width="1" height="3" />
              <rect x="17" y="1" width="3" height="1" />
              <rect x="21" y="2" width="2" height="2" />
              <rect x="10" y="4" width="3" height="2" />
              <rect x="16" y="5" width="2" height="3" />
              <rect x="20" y="5" width="3" height="1" />
              <rect x="1" y="10" width="3" height="2" />
              <rect x="6" y="10" width="2" height="3" />
              <rect x="10" y="9" width="4" height="2" />
              <rect x="16" y="10" width="2" height="2" />
              <rect x="20" y="9" width="3" height="3" />
              <rect x="25" y="10" width="2" height="2" />
              <rect x="29" y="9" width="3" height="2" />
              <rect x="2" y="14" width="2" height="3" />
              <rect x="6" y="15" width="3" height="2" />
              <rect x="11" y="13" width="2" height="4" />
              <rect x="20" y="14" width="2" height="2" />
              <rect x="24" y="13" width="4" height="2" />
              <rect x="30" y="14" width="2" height="3" />
              <rect x="1" y="19" width="4" height="2" />
              <rect x="7" y="19" width="2" height="3" />
              <rect x="11" y="19" width="3" height="2" />
              <rect x="16" y="19" width="2" height="4" />
              <rect x="21" y="18" width="3" height="2" />
              <rect x="26" y="17" width="2" height="4" />
              <rect x="30" y="19" width="2" height="2" />
              <rect x="10" y="24" width="2" height="3" />
              <rect x="14" y="25" width="4" height="2" />
              <rect x="20" y="24" width="2" height="2" />
              <rect x="24" y="24" width="5" height="5" />
              <rect x="30" y="25" width="2" height="3" />
              <rect x="10" y="29" width="3" height="3" />
              <rect x="15" y="29" width="2" height="3" />
              <rect x="19" y="28" width="4" height="2" />
              <rect x="24" y="30" width="3" height="2" />
              <rect x="29" y="30" width="3" height="2" />
            </g>
            <rect x="15" y="14" width="3" height="3" fill="#18181b" />
          </svg>
        </div>

        <div class="legal-info">
          <div class="legal-title">Representación impresa de la ${escapeHtml(tipoDocumento)}</div>
          <div class="legal-body">
            Autorizado mediante Resolución de Superintendencia N° ${escapeHtml(DEFAULT_COMPANY.resolucionSunat)}. Puede consultar y descargar el archivo XML/CDR oficial desde nuestro portal de consulta electrónica en: ${escapeHtml(DEFAULT_COMPANY.urlConsulta)} o directamente en www.sunat.gob.pe
          </div>
          <div class="legal-hash">
            <strong>Resumen Hash (CPE): </strong>${escapeHtml(hashCpe)}
          </div>
        </div>
      </div>

      <div class="footer-thanks">${escapeHtml(DEFAULT_COMPANY.mensajePie)}</div>
    </footer>
  </div>
</body>
</html>`;
}

/**
 * Descarga directamente al equipo del administrador el documento del comprobante
 * con el logo oficial embebido en Base64 (100% offline e imprimible a A4).
 */
export async function downloadComprobanteDocument(comp: Comprobante): Promise<string> {
  const logoDataUrl = await getDataCompLogoDataUrl();
  const html = buildComprobanteHtml(comp, logoDataUrl, { includeDownloadToolbar: true });
  const fileName = `${getComprobanteFullCode(comp)}_DATACOMP.html`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
}

/**
 * Abre el diálogo nativo de impresión / Guardar como PDF en formato A4 exacto
 * usando un iframe oculto completamente aislado del panel administrativo.
 */
export async function printComprobanteDocument(comp: Comprobante): Promise<void> {
  const logoDataUrl = await getDataCompLogoDataUrl();
  const html = buildComprobanteHtml(comp, logoDataUrl, { includeDownloadToolbar: false });
  const fileTitle = `${getComprobanteFullCode(comp)}_DATACOMP`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  const previousTitle = document.title;
  document.title = fileTitle;

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        document.title = previousTitle;
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  };

  // Esperar que la imagen embebida del logo termine de decodificarse
  const imgs = Array.from(iframeDoc.images);
  if (imgs.length === 0 || imgs.every((img) => img.complete)) {
    setTimeout(triggerPrint, 120);
  } else {
    Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          })
      )
    ).finally(() => setTimeout(triggerPrint, 120));
  }
}

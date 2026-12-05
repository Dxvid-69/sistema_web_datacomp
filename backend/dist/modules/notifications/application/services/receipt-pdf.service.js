"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ReceiptPdfService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptPdfService = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const puppeteer_core_1 = __importDefault(require("puppeteer-core"));
const DEFAULT_COMPANY = {
    razonSocial: 'DATACOMP PERU S.A.C.',
    ruc: '20601248911',
    rubroCorto: 'TECNOLOGÍA & CÓMPUTO',
    eslogan: 'Venta de Computadoras, Laptops, Componentes y Servicio Técnico',
    direccion: 'Av. Garcilaso de la Vega 1348, CyberPlaza Int. 2B-108, Cercado de Lima',
    telefono: '+51 1 424-8900',
    whatsapp: '+51 987 654 321',
    email: 'contacto@datacomp.pe',
    resolucionSunat: '034-005-0005315 / SUNAT',
    urlConsulta: 'www.datacomp.pe/consulta-cpe',
    mensajePie: '¡Gracias por su preferencia en DataComp Perú! Conserve este comprobante electrónico para efectos de garantía.',
};
let ReceiptPdfService = ReceiptPdfService_1 = class ReceiptPdfService {
    logger = new common_1.Logger(ReceiptPdfService_1.name);
    cachedLogoDataUrl = null;
    async generateReceiptPdf(data) {
        const html = this.buildExactA4Html(data);
        const executablePath = this.resolveChromiumPath();
        const browser = await puppeteer_core_1.default.launch({
            ...(executablePath ? { executablePath } : {}),
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
            ],
        });
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const pdfUint8 = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
            });
            return Buffer.from(pdfUint8);
        }
        finally {
            await browser.close();
        }
    }
    resolveChromiumPath() {
        const candidates = [
            process.env.PUPPETEER_EXECUTABLE_PATH,
            '/usr/bin/chromium-browser',
            '/usr/bin/chromium',
            '/usr/bin/google-chrome',
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ].filter(Boolean);
        for (const candidate of candidates) {
            if (fs.existsSync(candidate)) {
                return candidate;
            }
        }
        this.logger.warn('No se encontró un binario de Chromium explícito; usando default de Puppeteer.');
        return undefined;
    }
    getLogoDataUrl() {
        if (this.cachedLogoDataUrl)
            return this.cachedLogoDataUrl;
        const candidates = [
            path.resolve(process.cwd(), 'assets/datacomp-logo-light.png'),
            path.resolve(__dirname, '../../../../../assets/datacomp-logo-light.png'),
            path.resolve(process.cwd(), '../frontend/src/assets/datacomp-logo-light.png'),
        ];
        for (const p of candidates) {
            if (fs.existsSync(p)) {
                const b64 = fs.readFileSync(p).toString('base64');
                this.cachedLogoDataUrl = `data:image/png;base64,${b64}`;
                return this.cachedLogoDataUrl;
            }
        }
        return '';
    }
    escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    formatMoney(value) {
        const safe = Number.isFinite(value) ? value : 0;
        return safe.toLocaleString('es-PE', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }
    formatEmissionDate(iso) {
        const date = iso ? new Date(iso) : new Date();
        if (Number.isNaN(date.getTime()))
            return '—';
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yyyy = date.getFullYear();
        const hh = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
    }
    convertChunk(n) {
        const unidades = [
            '', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE',
            'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE',
            'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIÚN', 'VEINTIDÓS', 'VEINTITRÉS',
            'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE',
        ];
        const decenas = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
        const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
        if (n === 0)
            return '';
        if (n === 100)
            return 'CIEN';
        const parts = [];
        const c = Math.floor(n / 100);
        const rem = n % 100;
        if (c > 0)
            parts.push(centenas[c]);
        if (rem > 0) {
            if (rem < 30)
                parts.push(unidades[rem]);
            else {
                const d = Math.floor(rem / 10);
                const u = rem % 10;
                parts.push(u > 0 ? `${decenas[d]} Y ${unidades[u]}` : decenas[d]);
            }
        }
        return parts.join(' ');
    }
    numeroALetras(amount, currency = 'PEN') {
        const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
        const integerPart = Math.floor(safe);
        const cents = Math.round((safe - integerPart) * 100);
        const centsStr = String(cents === 100 ? 0 : cents).padStart(2, '0');
        const adjustedInt = cents === 100 ? integerPart + 1 : integerPart;
        const currencyName = currency === 'USD' ? 'DÓLARES AMERICANOS' : 'SOLES';
        if (adjustedInt === 0)
            return `CERO CON ${centsStr}/100 ${currencyName}`;
        const parts = [];
        const millions = Math.floor(adjustedInt / 1_000_000);
        const thousands = Math.floor((adjustedInt % 1_000_000) / 1_000);
        const rest = adjustedInt % 1_000;
        if (millions > 0)
            parts.push(millions === 1 ? 'UN MILLÓN' : `${this.convertChunk(millions)} MILLONES`);
        if (thousands > 0)
            parts.push(thousands === 1 ? 'MIL' : `${this.convertChunk(thousands)} MIL`);
        if (rest > 0)
            parts.push(rest === 1 ? 'UNO' : this.convertChunk(rest));
        return `${parts.join(' ')} CON ${centsStr}/100 ${currencyName}`;
    }
    buildFallbackHash(data) {
        const raw = `${data.issuerRuc || DEFAULT_COMPANY.ruc}|${data.fullNumber}|${data.total.toFixed(2)}|${data.customerDocument || ''}`;
        let acc = 0;
        for (let i = 0; i < raw.length; i += 1) {
            acc = (acc * 31 + raw.charCodeAt(i)) >>> 0;
        }
        const hex = acc.toString(16).toUpperCase().padStart(8, '0');
        return `DC${hex}9xK4mP2vQ8wL3nR7tY1z=`;
    }
    buildExactA4Html(data) {
        const logoSrc = this.getLogoDataUrl();
        const serie = data.seriesCode || (data.receiptType === 'FACTURA' ? 'F001' : 'B001');
        const correlativo = String(data.number || 0).padStart(8, '0');
        const tipoDocumento = data.receiptType === 'FACTURA'
            ? 'FACTURA ELECTRÓNICA'
            : data.receiptType === 'NOTA_VENTA'
                ? 'NOTA DE VENTA ELECTRÓNICA'
                : 'BOLETA DE VENTA ELECTRÓNICA';
        const moneda = data.currency || 'PEN';
        const simbolo = moneda === 'USD' ? '$' : 'S/';
        const monedaNombre = moneda === 'USD' ? 'DÓLARES AMERICANOS' : 'SOLES';
        const razonSocial = data.issuerName || DEFAULT_COMPANY.razonSocial;
        const rucEmpresa = data.issuerRuc || DEFAULT_COMPANY.ruc;
        const direccionEmpresa = data.issuerAddress || DEFAULT_COMPANY.direccion;
        const telefonoEmpresa = data.issuerPhone || DEFAULT_COMPANY.telefono;
        const emailEmpresa = data.issuerEmail || DEFAULT_COMPANY.email;
        const clienteNombre = data.customerName || 'CLIENTE VARIOS';
        const clienteTipoDoc = data.customerDocumentType || 'DNI';
        const clienteNumDoc = data.customerDocument || '—';
        const clienteDireccion = data.customerAddress || 'Lima, Perú';
        const medioPago = data.paymentMethod || 'Pago en Línea';
        const fechaEmision = this.formatEmissionDate(data.issuedAt);
        const hashCpe = data.hashCode || this.buildFallbackHash(data);
        const isAnulado = data.status === 'ANULADO';
        const importeTotal = Number(data.total || 0);
        const igvTotal = Number(data.tax || 0);
        const descuentoGlobal = Number(data.discount || 0);
        const opGravada = Number(Math.max(0, importeTotal - igvTotal).toFixed(2));
        const subTotalVentas = Number((opGravada + descuentoGlobal).toFixed(2));
        const montoEnLetras = this.numeroALetras(importeTotal, moneda);
        const items = data.items && data.items.length > 0
            ? data.items
            : [
                {
                    description: `Compra de productos tecnológicos - Pedido #${data.orderNumber}`,
                    unitMeasure: 'UND',
                    quantity: 1,
                    unitPrice: importeTotal,
                    subtotal: data.subtotal,
                    total: importeTotal,
                },
            ];
        const itemsRowsHtml = items
            .map((item) => `
            <tr>
              <td class="col-cant">${this.escapeHtml(item.quantity)}</td>
              <td class="col-desc td-bold">${this.escapeHtml(item.description)}</td>
              <td class="col-um">${this.escapeHtml(item.unitMeasure || 'UND')}</td>
              <td class="col-pu">${this.formatMoney(item.unitPrice)}</td>
              <td class="col-sub">${this.formatMoney(item.subtotal)}</td>
              <td class="col-tot td-bold">${this.formatMoney(item.total)}</td>
            </tr>`)
            .join('');
        const anuladoStampHtml = isAnulado ? `<div class="void-watermark">ANULADO</div>` : '';
        return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${this.escapeHtml(data.fullNumber)}_DATACOMP</title>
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
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4 portrait; margin: 0; }
    body {
      background: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
      color: var(--text-main);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .a4-page {
      width: 210mm;
      min-height: 297mm;
      background: #ffffff;
      padding: 12mm 14mm 14mm 14mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }
    .void-watermark {
      position: absolute; top: 46%; left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 62pt; font-weight: 900;
      color: rgba(255, 45, 26, 0.14);
      border: 3mm solid rgba(255, 45, 26, 0.18);
      padding: 4mm 14mm; border-radius: 6mm; letter-spacing: 6px; z-index: 10;
    }
    .header { display: grid; grid-template-columns: 44mm 1fr 56mm; gap: 3mm; align-items: stretch; margin-bottom: 3.5mm; }
    .logo-box { width: 44mm; height: 26mm; background: linear-gradient(135deg, var(--brand-charcoal) 0%, var(--brand-carbon) 100%); border-radius: 3mm; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2.2mm 2.5mm; text-align: center; }
    .logo-img { max-width: 36mm; max-height: 15.5mm; width: auto; height: auto; object-fit: contain; display: block; }
    .logo-rubro { color: var(--slate-border); font-size: 5.8pt; font-weight: 700; margin-top: 1.5mm; letter-spacing: 0.5px; text-transform: uppercase; }
    .company-info { display: flex; flex-direction: column; justify-content: center; padding: 0 1mm; }
    .company-razon { color: var(--brand-charcoal); font-size: 10.5pt; font-weight: 700; line-height: 1.15; }
    .company-eslogan { color: var(--text-muted); font-size: 7pt; font-weight: 700; margin-top: 0.8mm; margin-bottom: 1.5mm; }
    .company-detail { font-size: 6.7pt; line-height: 1.45; color: var(--text-muted); }
    .company-detail strong { color: var(--brand-charcoal); font-weight: 700; }
    .ruc-card { width: 56mm; height: 26mm; border: 0.45mm solid var(--red-primary); border-radius: 3mm; overflow: hidden; display: flex; flex-direction: column; }
    .ruc-top { height: 8mm; background-color: var(--slate-bg); color: var(--brand-charcoal); font-size: 8.5pt; font-weight: 700; display: flex; align-items: center; justify-content: center; }
    .ruc-middle { height: 9.5mm; background-color: var(--red-primary); color: #ffffff; font-size: 7.4pt; font-weight: 700; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 2mm; text-transform: uppercase; }
    .ruc-bottom { height: 8.5mm; background-color: #ffffff; color: var(--brand-charcoal); font-size: 10pt; font-weight: 700; display: flex; align-items: center; justify-content: center; }
    .client-box { background-color: var(--slate-bg); border: 0.3mm solid var(--slate-light); border-radius: 3mm; padding: 3mm 4mm; margin-bottom: 3.5mm; display: grid; grid-template-columns: 1.25fr 1fr; gap: 4mm; }
    .info-col { display: flex; flex-direction: column; gap: 1.5mm; }
    .info-row { display: grid; grid-template-columns: 27mm 1fr; font-size: 7pt; line-height: 1.3; }
    .info-col.right .info-row { grid-template-columns: 25mm 1fr; }
    .info-label { font-weight: 700; color: var(--brand-charcoal); }
    .info-value { color: var(--text-main); font-weight: 400; }
    .info-value.bold { font-weight: 700; }
    .items-wrapper { border: 0.35mm solid var(--slate-light); border-radius: 2.5mm; overflow: hidden; margin-bottom: 4mm; }
    .items-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .items-table thead { background-color: var(--red-primary); color: #ffffff; }
    .items-table th { height: 7.5mm; font-size: 6.8pt; font-weight: 700; padding: 0 2mm; letter-spacing: 0.2px; }
    .items-table tbody tr { height: 6.8mm; border-bottom: 0.2mm solid var(--row-divider); }
    .items-table tbody tr:nth-child(odd) { background-color: #ffffff; }
    .items-table tbody tr:nth-child(even) { background-color: var(--slate-bg); }
    .items-table tbody tr:last-child { border-bottom: none; }
    .items-table td { font-size: 7pt; color: var(--text-main); padding: 1.4mm 2mm; vertical-align: middle; word-wrap: break-word; }
    .col-cant { width: 14mm; text-align: center; }
    .col-desc { width: auto; text-align: left; }
    .col-um   { width: 15mm; text-align: center; }
    .col-pu   { width: 24mm; text-align: right; }
    .col-sub  { width: 24mm; text-align: right; }
    .col-tot  { width: 25mm; text-align: right; }
    .td-bold { font-weight: 700; }
    .summary-section { display: grid; grid-template-columns: 96mm 82mm; justify-content: space-between; align-items: start; gap: 4mm; }
    .son-box { background-color: var(--slate-bg); border: 0.3mm solid var(--slate-light); border-radius: 2.5mm; padding: 3mm 3.5mm; min-height: 15mm; display: flex; align-items: flex-start; gap: 1.5mm; font-size: 7.2pt; line-height: 1.35; }
    .son-label { color: var(--brand-charcoal); font-weight: 700; white-space: nowrap; }
    .son-text { color: var(--brand-charcoal); font-weight: 700; text-transform: uppercase; }
    .order-meta-note { margin-top: 2.5mm; font-size: 6.4pt; color: var(--text-muted); padding: 0 1mm; }
    .order-meta-note strong { color: var(--brand-charcoal); }
    .totals-card { background-color: #ffffff; border: 0.35mm solid var(--slate-light); border-radius: 2.5mm; overflow: hidden; }
    .totals-list { padding: 1.5mm 3.5mm; }
    .total-row { display: flex; justify-content: space-between; align-items: center; font-size: 6.8pt; padding: 1.1mm 0; border-bottom: 0.2mm solid var(--row-divider); }
    .total-row:last-child { border-bottom: none; }
    .total-row span:first-child { color: var(--text-muted); font-weight: 400; }
    .total-row span:last-child { color: var(--brand-charcoal); font-weight: 700; }
    .importe-total-banner { background-color: var(--red-primary); color: #ffffff; height: 8.5mm; padding: 0 3.5mm; display: flex; justify-content: space-between; align-items: center; }
    .importe-total-banner .label { font-size: 8pt; font-weight: 700; }
    .importe-total-banner .amount { font-size: 9.5pt; font-weight: 700; }
    .footer-wrapper { margin-top: auto; padding-top: 6mm; }
    .sunat-divider { display: flex; align-items: center; gap: 4mm; margin-bottom: 3mm; }
    .sunat-divider::before, .sunat-divider::after { content: ""; flex: 1; height: 0.3mm; background-color: var(--slate-light); }
    .sunat-divider span { font-size: 6.5pt; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px; }
    .footer-box { background-color: var(--slate-bg); border: 0.3mm solid var(--slate-light); border-radius: 3mm; padding: 2.5mm 3.5mm; display: grid; grid-template-columns: 22mm 1fr; gap: 4mm; align-items: center; }
    .qr-card { width: 22mm; height: 22mm; background-color: #ffffff; border: 0.3mm solid var(--slate-border); border-radius: 2mm; padding: 1mm; display: flex; align-items: center; justify-content: center; }
    .qr-card svg { width: 100%; height: 100%; }
    .legal-info { display: flex; flex-direction: column; justify-content: space-between; gap: 1.5mm; }
    .legal-title { font-size: 7.5pt; font-weight: 700; color: var(--brand-charcoal); }
    .legal-body { font-size: 6.2pt; line-height: 1.35; color: var(--text-muted); }
    .legal-hash { font-size: 6.5pt; color: var(--text-muted); }
    .legal-hash strong { color: var(--brand-charcoal); font-weight: 700; }
    .footer-thanks { text-align: center; font-size: 7pt; font-weight: 700; color: var(--text-muted); margin-top: 3mm; }
  </style>
</head>
<body>
  <div class="a4-page">
    ${anuladoStampHtml}
    <div>
      <header class="header">
        <div class="logo-box">
          ${logoSrc ? `<img class="logo-img" src="${logoSrc}" alt="DataComp Perú" />` : `<div style="color:#fff;font-weight:900;font-size:14pt;">DATACOMP</div>`}
          <div class="logo-rubro">${this.escapeHtml(DEFAULT_COMPANY.rubroCorto)}</div>
        </div>
        <div class="company-info">
          <div class="company-razon">${this.escapeHtml(razonSocial)}</div>
          <div class="company-eslogan">${this.escapeHtml(DEFAULT_COMPANY.eslogan)}</div>
          <div class="company-detail"><strong>Principal:</strong> ${this.escapeHtml(direccionEmpresa)}</div>
          <div class="company-detail"><strong>Teléfono:</strong> ${this.escapeHtml(telefonoEmpresa)} / WhatsApp: ${this.escapeHtml(DEFAULT_COMPANY.whatsapp)}</div>
          <div class="company-detail"><strong>Correo:</strong> ${this.escapeHtml(emailEmpresa)}</div>
        </div>
        <div class="ruc-card">
          <div class="ruc-top">R.U.C. ${this.escapeHtml(rucEmpresa)}</div>
          <div class="ruc-middle">${this.escapeHtml(tipoDocumento)}</div>
          <div class="ruc-bottom">${this.escapeHtml(serie)} - ${this.escapeHtml(correlativo)}</div>
        </div>
      </header>

      <section class="client-box">
        <div class="info-col left">
          <div class="info-row"><span class="info-label">Cliente:</span><span class="info-value bold">${this.escapeHtml(clienteNombre)}</span></div>
          <div class="info-row"><span class="info-label">${this.escapeHtml(clienteTipoDoc)}:</span><span class="info-value bold">${this.escapeHtml(clienteNumDoc)}</span></div>
          <div class="info-row"><span class="info-label">Dirección:</span><span class="info-value">${this.escapeHtml(clienteDireccion)}</span></div>
        </div>
        <div class="info-col right">
          <div class="info-row"><span class="info-label">Fecha Emisión:</span><span class="info-value">${this.escapeHtml(fechaEmision)}</span></div>
          <div class="info-row"><span class="info-label">Moneda:</span><span class="info-value">${this.escapeHtml(monedaNombre)}</span></div>
          <div class="info-row"><span class="info-label">Medio de Pago:</span><span class="info-value">${this.escapeHtml(medioPago)}</span></div>
        </div>
      </section>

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
          <tbody>${itemsRowsHtml}</tbody>
        </table>
      </section>

      <section class="summary-section">
        <div>
          <div class="son-box">
            <span class="son-label">SON:</span>
            <span class="son-text">${this.escapeHtml(montoEnLetras)}</span>
          </div>
          ${isAnulado && data.voidReason ? `<div class="order-meta-note"><strong>Motivo de Baja:</strong> ${this.escapeHtml(data.voidReason)}</div>` : ''}
        </div>

        <div class="totals-card">
          <div class="totals-list">
            <div class="total-row"><span>Sub Total Ventas:</span><span>${this.escapeHtml(simbolo)} ${this.formatMoney(subTotalVentas)}</span></div>
            <div class="total-row"><span>Descuentos Globales (-):</span><span>${this.escapeHtml(simbolo)} ${this.formatMoney(descuentoGlobal)}</span></div>
            <div class="total-row"><span>Op. Gravada (Valor Venta):</span><span>${this.escapeHtml(simbolo)} ${this.formatMoney(opGravada)}</span></div>
            <div class="total-row"><span>Op. Exonerada / Inafecta:</span><span>${this.escapeHtml(simbolo)} 0.00</span></div>
            <div class="total-row"><span>I.G.V. (18%):</span><span>${this.escapeHtml(simbolo)} ${this.formatMoney(igvTotal)}</span></div>
            <div class="total-row"><span>ICBPER (Imp. Bolsas):</span><span>${this.escapeHtml(simbolo)} 0.00</span></div>
          </div>
          <div class="importe-total-banner">
            <span class="label">IMPORTE TOTAL:</span>
            <span class="amount">${this.escapeHtml(simbolo)} ${this.formatMoney(importeTotal)}</span>
          </div>
        </div>
      </section>
    </div>

    <footer class="footer-wrapper">
      <div class="sunat-divider"><span>Validación Tributaria SUNAT</span></div>
      <div class="footer-box">
        <div class="qr-card">
          <svg viewBox="0 0 33 33" xmlns="http://www.w3.org/2000/svg">
            <rect width="33" height="33" fill="#ffffff" />
            <g fill="#18181b">
              <path d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z" fill-rule="evenodd" />
              <path d="M25,1 h7 v7 h-7 z M26,2 v5 h5 v-5 z M27,3 h3 v3 h-3 z" fill-rule="evenodd" />
              <path d="M1,25 h7 v7 h-7 z M2,26 v5 h5 v-5 z M3,27 h3 v3 h-3 z" fill-rule="evenodd" />
              <rect x="10" y="1" width="2" height="2" /><rect x="14" y="1" width="1" height="3" /><rect x="17" y="1" width="3" height="1" /><rect x="21" y="2" width="2" height="2" />
              <rect x="10" y="4" width="3" height="2" /><rect x="16" y="5" width="2" height="3" /><rect x="20" y="5" width="3" height="1" />
              <rect x="1" y="10" width="3" height="2" /><rect x="6" y="10" width="2" height="3" /><rect x="10" y="9" width="4" height="2" /><rect x="16" y="10" width="2" height="2" /><rect x="20" y="9" width="3" height="3" /><rect x="25" y="10" width="2" height="2" /><rect x="29" y="9" width="3" height="2" />
              <rect x="2" y="14" width="2" height="3" /><rect x="6" y="15" width="3" height="2" /><rect x="11" y="13" width="2" height="4" /><rect x="20" y="14" width="2" height="2" /><rect x="24" y="13" width="4" height="2" /><rect x="30" y="14" width="2" height="3" />
              <rect x="1" y="19" width="4" height="2" /><rect x="7" y="19" width="2" height="3" /><rect x="11" y="19" width="3" height="2" /><rect x="16" y="19" width="2" height="4" /><rect x="21" y="18" width="3" height="2" /><rect x="26" y="17" width="2" height="4" /><rect x="30" y="19" width="2" height="2" />
              <rect x="10" y="24" width="2" height="3" /><rect x="14" y="25" width="4" height="2" /><rect x="20" y="24" width="2" height="2" /><rect x="24" y="24" width="5" height="5" /><rect x="30" y="25" width="2" height="3" />
              <rect x="10" y="29" width="3" height="3" /><rect x="15" y="29" width="2" height="3" /><rect x="19" y="28" width="4" height="2" /><rect x="24" y="30" width="3" height="2" /><rect x="29" y="30" width="3" height="2" />
            </g>
            <rect x="15" y="14" width="3" height="3" fill="#18181b" />
          </svg>
        </div>
        <div class="legal-info">
          <div class="legal-title">Representación impresa de la ${this.escapeHtml(tipoDocumento)}</div>
          <div class="legal-body">
            Autorizado mediante Resolución de Superintendencia N° ${this.escapeHtml(DEFAULT_COMPANY.resolucionSunat)}. Puede consultar y descargar el archivo XML/CDR oficial desde nuestro portal de consulta electrónica en: ${this.escapeHtml(DEFAULT_COMPANY.urlConsulta)} o directamente en www.sunat.gob.pe
          </div>
          <div class="legal-hash"><strong>Resumen Hash (CPE): </strong>${this.escapeHtml(hashCpe)}</div>
        </div>
      </div>
      <div class="footer-thanks">${this.escapeHtml(DEFAULT_COMPANY.mensajePie)}</div>
    </footer>
  </div>
</body>
</html>`;
    }
};
exports.ReceiptPdfService = ReceiptPdfService;
exports.ReceiptPdfService = ReceiptPdfService = ReceiptPdfService_1 = __decorate([
    (0, common_1.Injectable)()
], ReceiptPdfService);
//# sourceMappingURL=receipt-pdf.service.js.map
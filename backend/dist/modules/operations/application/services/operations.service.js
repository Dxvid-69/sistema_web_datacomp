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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var OperationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OperationsService = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto_1 = require("crypto");
const puppeteer_core_1 = __importDefault(require("puppeteer-core"));
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const email_service_1 = require("../../../notifications/application/services/email.service");
const inventory_movement_iterator_1 = require("../../../inventory/domain/iterators/inventory-movement.iterator");
const business_analytics_visitor_1 = require("../../../../shared/domain/visitors/business-analytics.visitor");
let OperationsService = OperationsService_1 = class OperationsService {
    prisma;
    eventBus;
    emailService;
    movementIterator;
    logger = new common_1.Logger(OperationsService_1.name);
    constructor(prisma, eventBus, emailService, movementIterator) {
        this.prisma = prisma;
        this.eventBus = eventBus;
        this.emailService = emailService;
        this.movementIterator = movementIterator;
    }
    onModuleInit() {
        this.eventBus.subscribe('inventory.updated', async (ev) => {
            if (ev.stock <= 0)
                return;
            try {
                const pendingAlerts = await this.prisma.stockAlert.findMany({
                    where: { productId: BigInt(ev.productId), notified: false },
                });
                if (pendingAlerts.length === 0)
                    return;
                const product = await this.prisma.product.findUnique({
                    where: { id: BigInt(ev.productId) },
                    select: { name: true, sku: true, salePrice: true },
                });
                if (!product)
                    return;
                for (const alert of pendingAlerts) {
                    if (this.emailService.isConfigured()) {
                        await this.emailService.sendMail({
                            to: alert.email,
                            subject: `¡Stock disponible! ${product.name} — DataComp`,
                            html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;padding:24px;"><h2 style="color:#ff2d1a;margin-top:0;">¡Producto nuevamente en stock!</h2><p>El producto <strong>${product.name}</strong> (SKU: ${product.sku}) ya cuenta con <strong>${ev.stock} unidades</strong> disponibles a <strong>S/ ${Number(product.salePrice).toFixed(2)}</strong>.</p><p>Ingresa a DataComp para completar tu compra antes de que se agote.</p></div>`,
                            text: `El producto ${product.name} (${product.sku}) ya tiene ${ev.stock} unidades disponibles en DataComp.`,
                        });
                    }
                    await this.prisma.stockAlert.update({
                        where: { id: alert.id },
                        data: { notified: true, notifiedAt: new Date() },
                    });
                }
            }
            catch (err) {
                this.logger.warn(`Error procesando alertas de stock: ${err?.message || err}`);
            }
        });
    }
    async createClaim(dto) {
        const count = await this.prisma.claim.count();
        const year = new Date().getFullYear();
        const code = `REC-${year}-${String(count + 1).padStart(4, '0')}`;
        const created = await this.prisma.claim.create({
            data: {
                code,
                type: dto.type === 'QUEJA' ? 'QUEJA' : 'RECLAMO',
                customerName: dto.customerName.trim(),
                documentType: dto.documentType.trim().toUpperCase(),
                documentNumber: dto.documentNumber.trim(),
                email: dto.email.trim().toLowerCase(),
                phone: dto.phone.trim(),
                orderNumber: dto.orderNumber?.trim() || null,
                detail: dto.detail.trim(),
                consumerRequest: dto.consumerRequest.trim(),
                status: 'PENDIENTE',
            },
        });
        if (this.emailService.isConfigured()) {
            void this.emailService.sendMail({
                to: created.email,
                subject: `Constancia Libro de Reclamaciones ${created.code} — DataComp`,
                html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;padding:24px;"><h2 style="margin-top:0;color:#09090b;">Libro de Reclamaciones Virtual — DataComp</h2><p>Hemos registrado tu <strong>${created.type}</strong> con código <strong>${created.code}</strong>.</p><p><strong>Detalle:</strong> ${created.detail}</p><p><strong>Pedido del consumidor:</strong> ${created.consumerRequest}</p><p style="color:#475569;font-size:12px;">Conforme a ley, nuestro equipo emitirá respuesta en un plazo máximo de 15 días hábiles.</p></div>`,
                text: `Constancia ${created.code} (${created.type}) registrada en el Libro de Reclamaciones de DataComp.`,
            });
        }
        return this.mapClaim(created);
    }
    async listClaims() {
        const rows = await this.prisma.claim.findMany({
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return rows.map((r) => this.mapClaim(r));
    }
    async respondClaim(id, dto) {
        const existing = await this.prisma.claim.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Reclamo no encontrado.');
        const updated = await this.prisma.claim.update({
            where: { id },
            data: {
                status: dto.status,
                providerResponse: dto.providerResponse?.trim() ?? existing.providerResponse,
                respondedAt: dto.providerResponse?.trim() ? new Date() : existing.respondedAt,
                updatedAt: new Date(),
            },
        });
        if (dto.providerResponse?.trim() && this.emailService.isConfigured()) {
            void this.emailService.sendMail({
                to: updated.email,
                subject: `Respuesta a tu registro ${updated.code} — DataComp`,
                html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;padding:24px;"><h2 style="margin-top:0;">Respuesta Oficial — ${updated.code}</h2><p><strong>Estado:</strong> ${updated.status}</p><p>${updated.providerResponse}</p></div>`,
            });
        }
        return this.mapClaim(updated);
    }
    mapClaim(c) {
        return {
            id: c.id.toString(),
            code: c.code,
            type: c.type,
            customerName: c.customerName,
            documentType: c.documentType,
            documentNumber: c.documentNumber,
            email: c.email,
            phone: c.phone,
            orderNumber: c.orderNumber,
            detail: c.detail,
            consumerRequest: c.consumerRequest,
            status: c.status,
            providerResponse: c.providerResponse,
            respondedAt: c.respondedAt?.toISOString() ?? null,
            createdAt: c.createdAt.toISOString(),
        };
    }
    async createRma(dto, customerId, actorEmail) {
        const email = (actorEmail || dto.customerEmail || '').trim().toLowerCase();
        if (!email) {
            throw new common_1.BadRequestException('Se requiere el correo electrónico del cliente.');
        }
        const count = await this.prisma.rmaRequest.count();
        const year = new Date().getFullYear();
        const code = `RMA-${year}-${String(count + 1).padStart(4, '0')}`;
        const created = await this.prisma.rmaRequest.create({
            data: {
                code,
                orderNumber: dto.orderNumber.trim(),
                customerId: customerId ?? null,
                customerEmail: email,
                productSku: dto.productSku.trim(),
                productName: dto.productName.trim(),
                serialNumber: dto.serialNumber.trim().toUpperCase(),
                reason: dto.reason.trim(),
                status: 'SOLICITADO',
            },
        });
        return this.mapRma(created);
    }
    async listMyRma(customerId, email) {
        const rows = await this.prisma.rmaRequest.findMany({
            where: customerId
                ? { OR: [{ customerId }, ...(email ? [{ customerEmail: email.toLowerCase() }] : [])] }
                : email
                    ? { customerEmail: email.toLowerCase() }
                    : undefined,
            orderBy: { createdAt: 'desc' },
        });
        return rows.map((r) => this.mapRma(r));
    }
    async listAllRma() {
        const rows = await this.prisma.rmaRequest.findMany({
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return rows.map((r) => this.mapRma(r));
    }
    async updateRma(id, dto) {
        const existing = await this.prisma.rmaRequest.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Solicitud RMA no encontrada.');
        const updated = await this.prisma.rmaRequest.update({
            where: { id },
            data: {
                status: dto.status,
                diagnosis: dto.diagnosis?.trim() ?? existing.diagnosis,
                resolution: dto.resolution?.trim() ?? existing.resolution,
                updatedAt: new Date(),
            },
        });
        return this.mapRma(updated);
    }
    mapRma(r) {
        return {
            id: r.id.toString(),
            code: r.code,
            orderNumber: r.orderNumber,
            customerEmail: r.customerEmail,
            productSku: r.productSku,
            productName: r.productName,
            serialNumber: r.serialNumber,
            reason: r.reason,
            status: r.status,
            diagnosis: r.diagnosis,
            resolution: r.resolution,
            createdAt: r.createdAt.toISOString(),
        };
    }
    async subscribeStockAlert(productId, email) {
        const cleanEmail = email.trim().toLowerCase();
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado.');
        await this.prisma.stockAlert.upsert({
            where: { productId_email: { productId, email: cleanEmail } },
            update: { notified: false, notifiedAt: null },
            create: { productId, email: cleanEmail, notified: false },
        });
        return {
            ok: true,
            message: `Te avisaremos al correo ${cleanEmail} en cuanto "${product.name}" vuelva a tener stock.`,
        };
    }
    async lookupDocument(type, number) {
        const docType = type.trim().toUpperCase();
        const docNum = number.trim();
        if (docType === 'DNI' && !/^\d{8}$/.test(docNum)) {
            throw new common_1.BadRequestException('El DNI debe tener exactamente 8 dígitos numéricos.');
        }
        if (docType === 'RUC' && !/^(10|20)\d{9}$/.test(docNum)) {
            throw new common_1.BadRequestException('El RUC debe tener 11 dígitos válidos (iniciar en 10 o 20).');
        }
        const token = process.env.RENIEC_API_TOKEN?.trim();
        if (token) {
            try {
                const endpoint = docType === 'RUC'
                    ? `https://api.apis.net.pe/v2/sunat/ruc?numero=${docNum}`
                    : `https://api.apis.net.pe/v2/reniec/dni?numero=${docNum}`;
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 4000);
                const res = await fetch(endpoint, {
                    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
                    signal: controller.signal,
                });
                clearTimeout(timer);
                if (res.ok) {
                    const data = await res.json();
                    if (docType === 'RUC') {
                        return {
                            valid: true,
                            documentType: 'RUC',
                            documentNumber: docNum,
                            fullName: data.razonSocial || data.nombre || '',
                            address: data.direccion || '',
                            source: 'SUNAT',
                        };
                    }
                    const fullName = [data.nombres, data.apellidoPaterno, data.apellidoMaterno]
                        .filter(Boolean)
                        .join(' ')
                        .trim();
                    return {
                        valid: true,
                        documentType: 'DNI',
                        documentNumber: docNum,
                        fullName,
                        source: 'RENIEC',
                    };
                }
            }
            catch (err) {
                this.logger.warn(`Fallback validación local para ${docType} ${docNum}: ${err?.message}`);
            }
        }
        return {
            valid: true,
            documentType: docType,
            documentNumber: docNum,
            fullName: '',
            address: '',
            source: 'FORMAT_VALIDATION',
        };
    }
    async generateQuotePdf(dto) {
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('El carrito debe contener al menos un producto para cotizar.');
        }
        const total = dto.items.reduce((acc, it) => acc + Number(it.unitPrice) * Number(it.quantity), 0);
        const opGravada = total / 1.18;
        const igv = total - opGravada;
        const quoteCode = `COT-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
        const today = new Date().toLocaleDateString('es-PE');
        const rowsHtml = dto.items
            .map((it) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center;">${it.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>${this.escape(it.name)}</strong>${it.sku ? `<br><span style="color:#64748b;font-size:10px;">SKU: ${this.escape(it.sku)}</span>` : ''}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">S/ ${Number(it.unitPrice).toFixed(2)}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">S/ ${(Number(it.unitPrice) * Number(it.quantity)).toFixed(2)}</td>
      </tr>`)
            .join('');
        const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><style>
body{font-family:Arial,sans-serif;color:#18181b;margin:0;padding:28px;font-size:12px;}
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #ff2d1a;padding-bottom:14px;margin-bottom:18px;}
.box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:16px;}
table{width:100%;border-collapse:collapse;}
thead{background:#09090b;color:#fff;}
th{padding:9px 8px;text-align:left;font-size:11px;}
</style></head><body>
<div class="hdr">
  <div><div style="font-size:22px;font-weight:900;">DATACOMP PERÚ S.A.C.</div><div style="color:#475569;font-size:11px;">RUC: 20601248911 · Av. Garcilaso de la Vega 1348, Lima</div></div>
  <div style="text-align:right;"><div style="background:#ff2d1a;color:#fff;padding:6px 12px;border-radius:8px;font-weight:800;">COTIZACIÓN FORMAL</div><div style="font-weight:700;margin-top:6px;">${quoteCode} · ${today}</div></div>
</div>
<div class="box">
  <div><strong>Cliente / Empresa:</strong> ${this.escape(dto.customerName || 'Cliente DataComp')}</div>
  ${dto.documentNumber ? `<div style="margin-top:4px;"><strong>Documento / RUC:</strong> ${this.escape(dto.documentNumber)}</div>` : ''}
  <div style="margin-top:4px;color:#475569;">Validez de la oferta: 48 horas o hasta agotar stock. Precios incluyen IGV (18%).</div>
</div>
<table>
  <thead><tr><th style="text-align:center;width:55px;">Cant.</th><th>Producto</th><th style="text-align:right;width:100px;">P. Unit.</th><th style="text-align:right;width:110px;">Total</th></tr></thead>
  <tbody>${rowsHtml}</tbody>
</table>
<div style="margin-top:18px;display:flex;justify-content:flex-end;">
  <table style="width:260px;">
    <tr><td style="padding:4px;color:#475569;">Op. Gravada:</td><td style="padding:4px;text-align:right;font-weight:700;">S/ ${opGravada.toFixed(2)}</td></tr>
    <tr><td style="padding:4px;color:#475569;">IGV (18%):</td><td style="padding:4px;text-align:right;font-weight:700;">S/ ${igv.toFixed(2)}</td></tr>
    <tr style="background:#ff2d1a;color:#fff;"><td style="padding:8px;font-weight:800;">TOTAL COTIZADO:</td><td style="padding:8px;text-align:right;font-weight:800;">S/ ${total.toFixed(2)}</td></tr>
  </table>
</div>
</body></html>`;
        const executablePath = [
            process.env.PUPPETEER_EXECUTABLE_PATH,
            '/usr/bin/chromium-browser',
            '/usr/bin/chromium',
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ].find((p) => p && fs.existsSync(p));
        const browser = await puppeteer_core_1.default.launch({
            ...(executablePath ? { executablePath } : {}),
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
        });
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const pdf = await page.pdf({ format: 'A4', printBackground: true });
            return Buffer.from(pdf);
        }
        finally {
            await browser.close();
        }
    }
    async exportSalesCsv() {
        const receipts = await this.prisma.receipt.findMany({
            where: { status: 'EMITIDO' },
            include: { series: true, order: { select: { number: true } } },
            orderBy: { issuedAt: 'desc' },
        });
        const taxVisitor = new business_analytics_visitor_1.TaxDeclarationVisitor();
        const lines = [
            'Fecha Emisión,Tipo,Serie-Número,Pedido,Cliente,Tipo Doc,N° Documento,Moneda,Op. Gravada,Descuento,IGV (18%),Total',
        ];
        for (const r of receipts) {
            const total = Number(r.total);
            const tax = Number(r.tax);
            const discount = Number(r.discount);
            const subtotal = Number(r.subtotal);
            const opGravada = Math.max(0, total - tax);
            const fullNumber = `${r.series.series}-${r.number.toString().padStart(8, '0')}`;
            const rType = r.series.type === 'FACTURA' ? 'FACTURA' : 'BOLETA';
            new business_analytics_visitor_1.OrderAnalyticsElement(r.order.number, subtotal, discount, tax, total, rType).accept(taxVisitor);
            lines.push([
                r.issuedAt.toISOString().slice(0, 10),
                rType,
                fullNumber,
                r.order.number,
                `"${String(r.customerName).replace(/"/g, '""')}"`,
                r.customerDocumentType,
                r.customerDocument,
                r.currency,
                opGravada.toFixed(2),
                discount.toFixed(2),
                tax.toFixed(2),
                total.toFixed(2),
            ].join(','));
        }
        const summary = taxVisitor.getReport();
        lines.push('');
        lines.push(`RESUMEN TRIBUTARIO,Boletas: ${summary.boletaCount},Facturas: ${summary.facturaCount},Total Docs: ${summary.totalDocuments},,,,,${summary.taxableBase.toFixed(2)},,${summary.totalIgv.toFixed(2)},${summary.totalGross.toFixed(2)}`);
        return '\uFEFF' + lines.join('\r\n');
    }
    async exportKardexCsv() {
        const lines = [
            'ID Movimiento,ID Producto,Tipo,Cantidad,Stock Antes,Stock Después,Reservado Antes,Reservado Después,Motivo,Fecha',
        ];
        for await (const mov of this.movementIterator.iterateMovements(250)) {
            lines.push([
                mov.id,
                mov.productId,
                mov.type,
                mov.quantity,
                mov.stockBefore,
                mov.stockAfter,
                mov.reservedBefore,
                mov.reservedAfter,
                `"${String(mov.reason || '').replace(/"/g, '""')}"`,
                mov.createdAt,
            ].join(','));
        }
        return '\uFEFF' + lines.join('\r\n');
    }
    async saveUploadedImage(dto) {
        const cleanName = path.basename(dto.filename || 'product.png').replace(/[^a-zA-Z0-9._-]/g, '_');
        const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dto.base64Data || '');
        const rawBase64 = match ? match[2] : dto.base64Data;
        if (!rawBase64) {
            throw new common_1.BadRequestException('Imagen inválida o vacía.');
        }
        const buffer = Buffer.from(rawBase64, 'base64');
        if (buffer.length > 5 * 1024 * 1024) {
            throw new common_1.BadRequestException('La imagen excede el tamaño máximo permitido (5 MB).');
        }
        const uploadDir = path.resolve(process.cwd(), 'uploads/products');
        fs.mkdirSync(uploadDir, { recursive: true });
        const finalName = `${Date.now()}-${(0, crypto_1.randomUUID)().slice(0, 8)}-${cleanName}`;
        fs.writeFileSync(path.join(uploadDir, finalName), buffer);
        return {
            url: `/uploads/products/${finalName}`,
            filename: finalName,
            sizeBytes: buffer.length,
        };
    }
    escape(v) {
        return String(v ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
};
exports.OperationsService = OperationsService;
exports.OperationsService = OperationsService = OperationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        domain_event_bus_service_1.DomainEventBus,
        email_service_1.EmailService,
        inventory_movement_iterator_1.InventoryMovementIterator])
], OperationsService);
//# sourceMappingURL=operations.service.js.map
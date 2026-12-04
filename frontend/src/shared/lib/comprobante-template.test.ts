import { describe, expect, it } from 'vitest';
import {
  ComprobanteDocument,
  HtmlA4ComprobanteRenderer,
  PlainTextComprobanteRenderer,
  SunatXmlComprobanteRenderer,
  buildComprobanteHtml,
  getComprobanteFullCode,
  getComprobanteTipoLabel,
  numeroALetras,
} from './comprobante-template';
import { Comprobante } from '@/shared/types';

describe('comprobante-template', () => {
  it('convierte montos numéricos a letras formato SUNAT Perú', () => {
    expect(numeroALetras(0)).toBe('CERO CON 00/100 SOLES');
    expect(numeroALetras(100)).toBe('CIEN CON 00/100 SOLES');
    expect(numeroALetras(1780.2)).toBe('MIL SETECIENTOS OCHENTA CON 20/100 SOLES');
    expect(numeroALetras(15420.55)).toBe(
      'QUINCE MIL CUATROCIENTOS VEINTE CON 55/100 SOLES'
    );
  });

  it('genera plantilla HTML A4 con rojo del sistema, logo DataComp, ítems reales y sin placeholders', () => {
    const comp: Comprobante = {
      id: '10',
      pedido_id: '55',
      pedido_numero: 'PED-2026-0055',
      serie_id: '1',
      serie_codigo: 'F001',
      serie_tipo: 'FACTURA',
      numero: 42,
      emisor_nombre: 'DATACOMP PERU S.A.C.',
      emisor_ruc: '20601248911',
      emisor_direccion: 'Av. Garcilaso de la Vega 1348, CyberPlaza Int. 2B-108, Cercado de Lima',
      emisor_telefono: '+51 1 424-8900',
      emisor_email: 'contacto@datacomp.pe',
      cliente_nombre: 'TECH SOLUTIONS PERU S.A.C.',
      cliente_tipo_documento: 'RUC',
      cliente_documento: '20554433221',
      cliente_direccion: 'Av. Javier Prado Este 1234, San Isidro, Lima',
      metodo_pago: 'Tarjeta VISA •••• 4242',
      moneda: 'PEN',
      subtotal: 1508.64,
      descuento: 0,
      impuesto: 271.56,
      total: 1780.2,
      estado: 'EMITIDO',
      fecha_emision: '2026-12-03T15:30:00.000Z',
      hash_cpe: 'AbCdEf1234567890GhIjKlMnOpQr=',
      detalles: [
        {
          id: '1',
          producto_sku: 'LAP-ASUS-001',
          descripcion: 'Laptop ASUS ROG Strix G16 RTX 4070',
          unidad_medida: 'UND',
          cantidad: 1,
          precio_unitario: 1780.2,
          descuento: 0,
          subtotal: 1508.64,
          igv: 271.56,
          total: 1780.2,
        },
      ],
    };

    expect(getComprobanteFullCode(comp)).toBe('F001-00000042');
    expect(getComprobanteTipoLabel(comp)).toBe('FACTURA ELECTRÓNICA');

    const html = buildComprobanteHtml(comp, 'data:image/png;base64,FAKE_LOGO', {
      includeDownloadToolbar: true,
    });

    // Color rojo oficial del sistema aplicado en los banners principales
    expect(html).toContain('--red-primary: #ff2d1a');
    expect(html).toContain('--red-accent: #ff3b1e');
    // Logo oficial embebido sin borde rojo
    expect(html).toContain('class="logo-img" src="data:image/png;base64,FAKE_LOGO"');
    // Datos de la empresa DataComp (sin link Web arriba)
    expect(html).toContain('DATACOMP PERU S.A.C.');
    expect(html).toContain('20601248911');
    expect(html).toContain('contacto@datacomp.pe');
    expect(html).not.toContain('Web: www.datacomp.pe');
    // Datos del comprobante y artículos reales (sin SKU, sin N° Pedido Asociado, sin columna IGV)
    expect(html).toContain('F001 - 00000042');
    expect(html).toContain('FACTURA ELECTRÓNICA');
    expect(html).toContain('Cliente:');
    expect(html).not.toContain('Cliente / Razón:');
    expect(html).toContain('SOLES');
    expect(html).not.toContain('SOLES (PEN)');
    expect(html).toContain('Tarjeta VISA');
    expect(html).not.toContain('4242');
    expect(html).toContain('TECH SOLUTIONS PERU S.A.C.');
    expect(html).toContain('Laptop ASUS ROG Strix G16 RTX 4070');
    expect(html).not.toContain('SKU:');
    expect(html).not.toContain('N° Pedido Asociado');
    expect(html).not.toContain('<th class="col-igv">');
    expect(html).toContain('MIL SETECIENTOS OCHENTA CON 20/100 SOLES');
    expect(html).toContain('AbCdEf1234567890GhIjKlMnOpQr=');
    // Ningún placeholder {{...}} sin reemplazar
    expect(html).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);
  });

  it('cuadra exactamente Op. Gravada + IGV = Importe Total incluso con descuentos', () => {
    const compWithDiscount: Comprobante = {
      id: '14',
      pedido_id: '14',
      pedido_numero: 'PED-001046',
      serie_id: '2',
      serie_codigo: 'B001',
      serie_tipo: 'BOLETA',
      numero: 16,
      emisor_nombre: 'DATACOMP PERU S.A.C.',
      emisor_ruc: '20601248911',
      cliente_nombre: 'Gabriela Salazar Núñez',
      cliente_tipo_documento: 'DNI',
      cliente_documento: '76321984',
      moneda: 'PEN',
      subtotal: 419,
      descuento: 62.85,
      impuesto: 54.33,
      total: 356.15,
      estado: 'EMITIDO',
      fecha_emision: '2026-12-03T20:36:00.323Z',
    };

    const html = buildComprobanteHtml(compWithDiscount, 'data:image/png;base64,LOGO');
    expect(html).toContain('BOLETA DE VENTA ELECTRÓNICA');
    expect(html).toContain('301.82');
    expect(html).toContain('54.33');
    expect(html).toContain('356.15');
    expect(html).toContain('TRESCIENTOS CINCUENTA Y SEIS CON 15/100 SOLES');
  });

  it('separa abstracción y renderizador mediante el patrón Bridge', () => {
    const comp: Comprobante = {
      id: '20',
      pedido_id: '20',
      serie_id: '1',
      serie_codigo: 'F001',
      serie_tipo: 'FACTURA',
      numero: 99,
      emisor_nombre: 'DATACOMP PERU S.A.C.',
      emisor_ruc: '20601248911',
      cliente_nombre: 'EMPRESA DEMO S.A.C.',
      cliente_tipo_documento: 'RUC',
      cliente_documento: '20123456789',
      moneda: 'PEN',
      subtotal: 100,
      descuento: 0,
      impuesto: 18,
      total: 118,
      estado: 'EMITIDO',
      fecha_emision: '2026-12-04T12:00:00.000Z',
    };

    const htmlDoc = new ComprobanteDocument(comp, new HtmlA4ComprobanteRenderer('data:logo'));
    const txtDoc = new ComprobanteDocument(comp, new PlainTextComprobanteRenderer());
    const xmlDoc = new ComprobanteDocument(comp, new SunatXmlComprobanteRenderer());

    expect(htmlDoc.render()).toContain('<!DOCTYPE html>');
    const textOut = txtDoc.render();
    expect(textOut).toContain('FACTURA ELECTRÓNICA F001-00000099');
    expect(textOut).toContain('EMPRESA DEMO S.A.C.');
    expect(textOut).toContain('CIENTO DIECIOCHO CON 00/100 SOLES');

    const xmlOut = xmlDoc.render();
    expect(xmlOut).toContain('<cbc:UBLVersionID>2.1</cbc:UBLVersionID>');
    expect(xmlOut).toContain('<cbc:ID>F001-00000099</cbc:ID>');
    expect(xmlOut).toContain('<cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>');
    expect(xmlOut).toContain('<cbc:PayableAmount currencyID="PEN">118.00</cbc:PayableAmount>');
  });
});

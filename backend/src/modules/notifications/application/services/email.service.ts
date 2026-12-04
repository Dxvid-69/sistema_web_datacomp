import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  isConfigured(): boolean {
    return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  }

  private getTransporter(): nodemailer.Transporter | null {
    if (!this.isConfigured()) {
      return null;
    }

    if (!this.transporter) {
      const host = process.env.SMTP_HOST || 'smtp.gmail.com';
      const port = Number(process.env.SMTP_PORT || 465);
      const secure = String(process.env.SMTP_SECURE ?? 'true').toLowerCase() !== 'false';

      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER!.trim(),
          pass: process.env.SMTP_PASS!.trim(),
        },
      });
    }

    return this.transporter;
  }

  async sendMail(options: SendMailOptions): Promise<boolean> {
    const transporter = this.getTransporter();
    if (!transporter) {
      this.logger.debug(
        `SMTP no configurado (SMTP_USER/SMTP_PASS vacíos). Se omite envío de correo a ${options.to}`,
      );
      return false;
    }

    const from =
      process.env.SMTP_FROM || `DataComp Perú <${process.env.SMTP_USER!.trim()}>`;

    try {
      await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      this.logger.log(`Correo enviado a ${options.to}: "${options.subject}"`);
      return true;
    } catch (err: any) {
      this.logger.error(
        `Error enviando correo a ${options.to}: ${err?.message || err}`,
      );
      return false;
    }
  }

  async sendReceiptEmail(params: {
    to: string;
    customerName: string;
    orderNumber: string;
    receiptType: string;
    fullNumber: string;
    total: string;
    currency?: string;
  }): Promise<boolean> {
    const symbol = params.currency === 'USD' ? '$' : 'S/';
    const tipoLabel =
      params.receiptType === 'FACTURA' ? 'Factura Electrónica' : 'Boleta de Venta Electrónica';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #09090b; color: #ffffff; padding: 24px; text-align: center;">
          <h1 style="margin: 0; font-size: 20px; letter-spacing: 0.5px;">DATACOMP PERÚ</h1>
          <p style="margin: 6px 0 0; color: #a1a1aa; font-size: 13px;">Comprobante de Pago Electrónico</p>
        </div>
        <div style="padding: 24px; color: #18181b; font-size: 14px; line-height: 1.6;">
          <p>Hola <strong>${params.customerName}</strong>,</p>
          <p>Tu pago ha sido confirmado y se ha emitido tu comprobante electrónico correspondiente al pedido <strong>#${params.orderNumber}</strong>.</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 18px 0;">
            <p style="margin: 4px 0;"><strong>Documento:</strong> ${tipoLabel}</p>
            <p style="margin: 4px 0;"><strong>Número:</strong> ${params.fullNumber}</p>
            <p style="margin: 4px 0;"><strong>Importe Total:</strong> ${symbol} ${params.total}</p>
          </div>
          <p style="color: #475569; font-size: 12px;">Puedes consultar el detalle de tu pedido y comprobante en cualquier momento desde tu cuenta en DataComp.</p>
        </div>
      </div>
    `;

    return this.sendMail({
      to: params.to,
      subject: `${tipoLabel} ${params.fullNumber} — Pedido #${params.orderNumber} | DataComp`,
      html,
      text: `Hola ${params.customerName}, se emitió tu ${tipoLabel} ${params.fullNumber} por ${symbol} ${params.total} para el pedido #${params.orderNumber}.`,
    });
  }

  async sendPasswordResetCodeEmail(to: string, code: string): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #ff2d1a; color: #ffffff; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 18px;">Recuperación de Contraseña — DataComp</h1>
        </div>
        <div style="padding: 24px; color: #18181b; font-size: 14px; line-height: 1.6;">
          <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
          <p>Ingresa el siguiente código de verificación (válido por 15 minutos):</p>
          <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; padding: 16px; text-align: center; margin: 18px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #09090b;">${code}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">Si no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject: 'Código de recuperación de contraseña — DataComp',
      html,
      text: `Tu código de recuperación de contraseña en DataComp es: ${code} (válido por 15 minutos).`,
    });
  }
}

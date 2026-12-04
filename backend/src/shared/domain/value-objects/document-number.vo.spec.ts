import { describe, expect, it } from 'vitest';
import { DocumentNumber, DocumentType } from './document-number.vo';

describe('DocumentNumber Value Object', () => {
  it('should validate valid 8-digit DNI', () => {
    const doc = new DocumentNumber(DocumentType.DNI, '72345678');
    expect(doc.getValue()).toBe('72345678');
    expect(doc.getType()).toBe(DocumentType.DNI);
  });

  it('should reject invalid length DNI', () => {
    expect(() => new DocumentNumber(DocumentType.DNI, '12345')).toThrow();
    expect(() => new DocumentNumber(DocumentType.DNI, '123456789')).toThrow();
    expect(() => new DocumentNumber(DocumentType.DNI, 'ABC12345')).toThrow();
  });

  it('should validate 11-digit RUC starting with 10 or 20', () => {
    const ruc = new DocumentNumber(DocumentType.RUC, '20601234567');
    expect(ruc.getValue()).toBe('20601234567');
    expect(ruc.getType()).toBe(DocumentType.RUC);
  });

  it('should reject invalid RUC starting digits or length', () => {
    expect(() => new DocumentNumber(DocumentType.RUC, '206012345')).toThrow();
  });

  it('should validate Foreigner ID (CE)', () => {
    const ce = new DocumentNumber(DocumentType.CE, '001234567');
    expect(ce.getValue()).toBe('001234567');
  });
});

export enum DocumentType {
  DNI = 'DNI',
  RUC = 'RUC',
  CE = 'CE',
  PASAPORTE = 'PASAPORTE',
}

export class DocumentNumber {
  private readonly type: DocumentType;
  private readonly value: string;

  constructor(type: string, number: string) {
    const docType = type.toUpperCase() as DocumentType;
    const docNum = (number || '').trim();

    switch (docType) {
      case DocumentType.DNI:
        if (!/^[0-9]{8}$/.test(docNum)) {
          throw new Error('El DNI debe tener exactamente 8 dígitos numéricos');
        }
        break;
      case DocumentType.RUC:
        if (!/^[0-9]{11}$/.test(docNum)) {
          throw new Error('El RUC debe tener exactamente 11 dígitos numéricos');
        }
        break;
      case DocumentType.CE:
      case DocumentType.PASAPORTE:
        if (docNum.length < 4 || docNum.length > 30) {
          throw new Error(`El número de ${docType} debe tener entre 4 y 30 caracteres`);
        }
        break;
      default:
        throw new Error(`Tipo de documento inválido: ${type}`);
    }

    this.type = docType;
    this.value = docNum;
  }

  getType(): DocumentType {
    return this.type;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return `${this.type}:${this.value}`;
  }
}

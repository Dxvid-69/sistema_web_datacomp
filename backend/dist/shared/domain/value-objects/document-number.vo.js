"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentNumber = exports.DocumentType = void 0;
var DocumentType;
(function (DocumentType) {
    DocumentType["DNI"] = "DNI";
    DocumentType["RUC"] = "RUC";
    DocumentType["CE"] = "CE";
    DocumentType["PASAPORTE"] = "PASAPORTE";
})(DocumentType || (exports.DocumentType = DocumentType = {}));
class DocumentNumber {
    type;
    value;
    constructor(type, number) {
        const docType = type.toUpperCase();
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
    getType() {
        return this.type;
    }
    getValue() {
        return this.value;
    }
    toString() {
        return `${this.type}:${this.value}`;
    }
}
exports.DocumentNumber = DocumentNumber;
//# sourceMappingURL=document-number.vo.js.map
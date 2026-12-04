"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParseBigIntPipe = void 0;
const common_1 = require("@nestjs/common");
let ParseBigIntPipe = class ParseBigIntPipe {
    transform(value, metadata) {
        if (value === undefined || value === null) {
            throw new common_1.BadRequestException(`El parámetro ${metadata.data || 'id'} es requerido.`);
        }
        const trimmed = String(value).trim();
        if (!/^[1-9]\d*$/.test(trimmed)) {
            throw new common_1.BadRequestException(`El parámetro ${metadata.data || 'id'} debe ser un entero positivo válido (BigInt).`);
        }
        try {
            const parsed = BigInt(trimmed);
            const maxBigInt = 9223372036854775807n;
            if (parsed > maxBigInt) {
                throw new common_1.BadRequestException(`El parámetro excede el límite máximo permitido para BigInt.`);
            }
            return parsed;
        }
        catch {
            throw new common_1.BadRequestException(`El parámetro ${metadata.data || 'id'} no pudo ser convertido a BigInt.`);
        }
    }
};
exports.ParseBigIntPipe = ParseBigIntPipe;
exports.ParseBigIntPipe = ParseBigIntPipe = __decorate([
    (0, common_1.Injectable)()
], ParseBigIntPipe);
//# sourceMappingURL=parse-bigint.pipe.js.map
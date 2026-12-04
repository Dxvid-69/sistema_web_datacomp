"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleLoginRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class GoogleLoginRequestDto {
    credential;
    accessToken;
}
exports.GoogleLoginRequestDto = GoogleLoginRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'ID Token JWT (credential) emitido por Google Identity Services',
        example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoogleLoginRequestDto.prototype, "credential", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Access Token OAuth 2.0 emitido por Google Identity Services (popup)',
        example: 'ya29.a0AfH6SM...',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoogleLoginRequestDto.prototype, "accessToken", void 0);
//# sourceMappingURL=google-login.request.dto.js.map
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditContextInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const crypto = __importStar(require("crypto"));
const audit_context_1 = require("../../application/context/audit-context");
function tryDecodeVerifiedBearer(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer '))
        return null;
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3)
        return null;
    try {
        const secret = process.env.JWT_SECRET || 'datacomp_jwt_secret';
        const expectedSig = crypto
            .createHmac('sha256', secret)
            .update(`${parts[0]}.${parts[1]}`)
            .digest('base64url');
        if (parts[2] !== expectedSig)
            return null;
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
        if (payload?.exp && Date.now() >= Number(payload.exp) * 1000)
            return null;
        return payload;
    }
    catch {
        return null;
    }
}
let AuditContextInterceptor = class AuditContextInterceptor {
    intercept(context, next) {
        if (context.getType() !== 'http') {
            return next.handle();
        }
        const req = context.switchToHttp().getRequest();
        const user = req?.user ?? tryDecodeVerifiedBearer(req?.headers?.authorization);
        const actorContext = user?.sub
            ? {
                actorType: user.actorType === 'CUSTOMER' ? 'CUSTOMER' : 'USER',
                userId: String(user.sub),
                email: user.email,
                name: user.name || user.email || `ID ${user.sub}`,
                ip: req?.ip,
                method: req?.method,
                path: req?.originalUrl || req?.url,
            }
            : {
                actorType: 'PUBLIC',
                name: 'Visitante / Tienda',
                ip: req?.ip,
                method: req?.method,
                path: req?.originalUrl || req?.url,
            };
        return new rxjs_1.Observable((subscriber) => {
            const subscription = (0, audit_context_1.runWithAuditContext)(actorContext, () => next.handle().subscribe({
                next: (val) => subscriber.next(val),
                error: (err) => subscriber.error(err),
                complete: () => subscriber.complete(),
            }));
            return () => subscription.unsubscribe();
        });
    }
};
exports.AuditContextInterceptor = AuditContextInterceptor;
exports.AuditContextInterceptor = AuditContextInterceptor = __decorate([
    (0, common_1.Injectable)()
], AuditContextInterceptor);
//# sourceMappingURL=audit-context.interceptor.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditModule = void 0;
const common_1 = require("@nestjs/common");
const audit_service_1 = require("./application/services/audit.service");
const audited_command_bus_1 = require("./application/commands/audited-command-bus");
const domain_audit_listener_1 = require("./application/listeners/domain-audit.listener");
const audit_controller_1 = require("./presentation/controllers/audit.controller");
let AuditModule = class AuditModule {
};
exports.AuditModule = AuditModule;
exports.AuditModule = AuditModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        controllers: [audit_controller_1.AuditController],
        providers: [audit_service_1.AuditService, audited_command_bus_1.AuditedCommandBus, domain_audit_listener_1.DomainAuditListener],
        exports: [audit_service_1.AuditService, audited_command_bus_1.AuditedCommandBus],
    })
], AuditModule);
//# sourceMappingURL=audit.module.js.map
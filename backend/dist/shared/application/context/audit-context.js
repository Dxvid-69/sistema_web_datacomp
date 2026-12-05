"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runWithAuditContext = runWithAuditContext;
exports.getAuditContext = getAuditContext;
const async_hooks_1 = require("async_hooks");
const auditStorage = new async_hooks_1.AsyncLocalStorage();
function runWithAuditContext(context, fn) {
    return auditStorage.run(context, fn);
}
function getAuditContext() {
    return auditStorage.getStore();
}
//# sourceMappingURL=audit-context.js.map
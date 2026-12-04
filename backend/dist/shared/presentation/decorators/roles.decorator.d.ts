export declare enum AdminRole {
    ADMIN = "ADMIN",
    VENTAS = "VENTAS",
    ALMACEN = "ALMACEN"
}
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: (AdminRole | string)[]) => import("@nestjs/common").CustomDecorator<string>;

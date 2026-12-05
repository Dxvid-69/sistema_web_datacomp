export declare enum Environment {
    Development = "development",
    Production = "production",
    Test = "test"
}
export declare class EnvironmentVariables {
    NODE_ENV: Environment;
    PORT: number;
    DATABASE_URL: string;
    DIRECT_URL?: string;
    FRONTEND_ORIGIN?: string;
    ENABLE_SWAGGER?: string;
    SMTP_HOST?: string;
    SMTP_PORT?: number;
    SMTP_SECURE?: string;
    SMTP_USER?: string;
    SMTP_PASS?: string;
    SMTP_FROM?: string;
    RENIEC_API_TOKEN?: string;
    JWT_SECRET: string;
    JWT_EXPIRATION: string;
    JWT_REFRESH_SECRET: string;
    JWT_REFRESH_EXPIRATION: string;
    STRIPE_SECRET_KEY: string;
    STRIPE_WEBHOOK_SECRET: string;
    DATA_ENCRYPTION_KEY?: string;
    STOCK_RESERVATION_TTL_MINUTES: number;
    GOOGLE_CLIENT_ID?: string;
    GOOGLE_CLIENT_SECRET?: string;
    CORS_ORIGIN: string;
}
export declare function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables;

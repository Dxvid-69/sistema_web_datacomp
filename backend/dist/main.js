"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const helmet_1 = __importDefault(require("helmet"));
const app_module_1 = require("./app.module");
const global_exception_filter_1 = require("./shared/presentation/filters/global-exception.filter");
const logging_interceptor_1 = require("./shared/presentation/interceptors/logging.interceptor");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { rawBody: true });
    const httpAdapter = app.getHttpAdapter();
    const instance = httpAdapter?.getInstance?.();
    if (instance && typeof instance.set === 'function') {
        instance.set('trust proxy', 1);
    }
    app.use((0, helmet_1.default)({
        crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    }));
    const isProd = process.env.NODE_ENV === 'production';
    const rawCors = process.env.CORS_ORIGIN || '';
    const allowedOrigins = rawCors
        .split(',')
        .map((s) => s.trim())
        .filter((s) => Boolean(s) && s !== '*');
    app.enableCors({
        origin: allowedOrigins.length > 0 ? allowedOrigins : isProd ? false : ['http://localhost:5173', 'http://localhost'],
        credentials: true,
    });
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: false },
    }));
    app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor());
    if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
        const swaggerConfig = new swagger_1.DocumentBuilder()
            .setTitle('Datacomp E-Commerce API')
            .setDescription('API REST oficial del backend de Datacomp E-Commerce (PostgreSQL 15+, NestJS, Hexagonal)')
            .setVersion('1.0')
            .addBearerAuth()
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
        swagger_1.SwaggerModule.setup('api/docs', app, document);
    }
    app.enableShutdownHooks();
    const port = Number(process.env.PORT) || 3000;
    await app.listen(port, '0.0.0.0');
    console.log(`🚀 Datacomp Backend running on 0.0.0.0:${port} at /api/v1`);
}
bootstrap();
//# sourceMappingURL=main.js.map
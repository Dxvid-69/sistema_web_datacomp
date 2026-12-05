import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import * as path from 'path';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './shared/presentation/filters/global-exception.filter';
import { LoggingInterceptor } from './shared/presentation/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });

  // Confiar en headers de proxy inverso (Nginx / ALB / CloudFront)
  const httpAdapter = app.getHttpAdapter();
  const instance = httpAdapter?.getInstance?.();
  if (instance && typeof instance.set === 'function') {
    instance.set('trust proxy', 1);
  }

  // Security Headers (permite comunicación de popups OAuth de Google Identity Services)
  app.use(
    helmet({
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.useStaticAssets(path.resolve(process.cwd(), 'uploads'), { prefix: '/uploads' });

  // CORS estricto: en producción exige lista explícita de orígenes (no '*' con credentials)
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

  // Global Prefix
  app.setGlobalPrefix('api/v1');

  // Global Pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Global Filters & Interceptors
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Swagger Documentation (habilitado solo fuera de producción o si ENABLE_SWAGGER=true)
  if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Datacomp E-Commerce API')
      .setDescription('API REST oficial del backend de Datacomp E-Commerce (PostgreSQL 15+, NestJS, Hexagonal)')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  app.enableShutdownHooks();

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 Datacomp Backend running on 0.0.0.0:${port} at /api/v1`);
}

bootstrap();

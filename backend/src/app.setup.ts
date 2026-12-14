import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

export function konfigurasiApp(app: INestApplication) {
  const config = app.get(ConfigService);

  (app as NestExpressApplication).set('trust proxy', 1);

  app.use(helmet());

  app.use(compression());

  const origins = config
    .get<string>('CORS_ORIGINS', 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origins.includes('*') ? true : origins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
}

export function pasangSwagger(app: INestApplication) {
  const dokumen = new DocumentBuilder()
    .setTitle('Warung UMKM API')
    .setDescription(
      'REST API Tugas Besar II Perancangan & Pemrograman Web. ' +
        'Login lewat POST /auth/login, salin accessToken, lalu klik tombol "Authorize".',
    )
    .setVersion('2.0.0')
    .addBearerAuth()
    .build();

  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, dokumen), {
    swaggerOptions: { persistAuthorization: true },
  });
}

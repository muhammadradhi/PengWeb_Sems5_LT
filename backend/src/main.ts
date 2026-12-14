import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { konfigurasiApp, pasangSwagger } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  konfigurasiApp(app);
  pasangSwagger(app);
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  Logger.log(
    `Warung UMKM API berjalan di http://localhost:${port} (dokumentasi: /docs)`,
    'Bootstrap',
  );
}
void bootstrap();

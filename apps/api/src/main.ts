import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { Express, Request, Response } from 'express';
import { AppModule } from './app.module';
import { join, resolve } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'x-client-id'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const uploadsPath = process.env.UPLOADS_PATH
    ? resolve(process.env.UPLOADS_PATH)
    : join(process.cwd(), '..', '..', 'uploads');
  app.useStaticAssets(uploadsPath, { prefix: '/uploads' });

  // Swagger (OpenAPI JSON + UI classique)
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Media Service API')
    .setDescription(
      'API REST pour uploader, lister, modifier et supprimer des images et documents.\n\n' +
      'Toutes les requêtes doivent inclure le header **`x-client-id`** défini dans le `.env`.',
    )
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'x-client-id', in: 'header' }, 'x-client-id')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  // Scalar (UI moderne, CDN)
  const expressApp = app.getHttpAdapter().getInstance() as Express;
  expressApp.get('/api/scalar', (_req: Request, res: Response) => {
    res.send(`<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Media Service – API Reference</title>
    <style>body { margin: 0; }</style>
  </head>
  <body>
    <script
      id="api-reference"
      data-url="/api/docs-json"
      data-theme="purple"
      data-default-open-all-tags="true"
    ></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`);
  });

  const port = process.env.PORT || 3000;
  const baseUrl = process.env.BASE_URL || `http://localhost:${port}`;
  await app.listen(port);
  console.log(`\n🚀  API     → ${baseUrl}/api`);
  console.log(`📖  Swagger → ${baseUrl}/api/docs`);
  console.log(`✨  Scalar  → ${baseUrl}/api/scalar\n`);
}

bootstrap();

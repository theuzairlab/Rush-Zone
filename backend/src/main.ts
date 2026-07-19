import { ValidationPipe, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('HTTP');

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  // Log every request so you can see mobile/web traffic in the Nest terminal
  app.use((req: Request, res: Response, next: NextFunction) => {
    const started = Date.now();
    res.on('finish', () => {
      logger.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - started}ms)`);
    });
    next();
  });

  process.on('unhandledRejection', (reason) => {
    const msg = reason instanceof Error ? reason.message : String(reason);
    if (msg.includes('fetch failed') || msg.includes('Supabase unreachable')) {
      console.error('[API] Unhandled Supabase network error (suppressed stack). Check connectivity.');
      return;
    }
    console.error('[API] Unhandled rejection:', reason);
  });

  const rawOrigins = config.get<string[]>('corsOrigins') ?? ['*'];
  const openCors = rawOrigins.includes('*');
  app.enableCors({
    origin: openCors ? true : rawOrigins,
    credentials: true,
  });

  const port = config.get<number>('port') ?? 4000;
  // Bind all interfaces so phones on LAN can reach the API
  await app.listen(port, '0.0.0.0');
  console.log(`Rush Zone API running on http://0.0.0.0:${port}/api`);
  console.log(`Local:   http://localhost:${port}/api/health`);
  console.log(`LAN:     use your Mac IP, e.g. http://<ip>:${port}/api/health`);
}
bootstrap();

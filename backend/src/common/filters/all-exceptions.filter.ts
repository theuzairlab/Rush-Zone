import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

function isNetworkFailure(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { message?: string; cause?: { code?: string; message?: string }; code?: string; name?: string };
  const msg = `${e.message ?? ''} ${e.cause?.message ?? ''} ${e.cause?.code ?? ''} ${e.code ?? ''}`.toLowerCase();
  return (
    (e.name === 'TypeError' && msg.includes('fetch failed')) ||
    msg.includes('supabase unreachable') ||
    msg.includes('connect timeout') ||
    msg.includes('und_err_connect_timeout') ||
    msg.includes('etimedout') ||
    msg.includes('econnreset') ||
    msg.includes('enotfound') ||
    msg.includes('other side closed') ||
    (msg.includes('socket') && msg.includes('closed'))
  );
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('API');
  private lastNetworkLogAt = 0;

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      response.status(status).json(
        typeof body === 'string'
          ? { statusCode: status, message: body }
          : body,
      );
      return;
    }

    if (isNetworkFailure(exception)) {
      // Avoid flooding the terminal on every failed request
      const now = Date.now();
      if (now - this.lastNetworkLogAt > 15_000) {
        this.lastNetworkLogAt = now;
        this.logger.error(
          'Cannot reach Supabase (network timeout). Check Wi‑Fi/VPN/firewall, or that the Supabase project is not paused.',
        );
      }
      response.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message:
          'Cannot reach Supabase right now. Check your internet connection, VPN, or Supabase project status.',
        error: 'Service Unavailable',
      });
      return;
    }

    const message =
      exception instanceof Error ? exception.message : 'Internal server error';
    this.logger.error(message, exception instanceof Error ? exception.stack : undefined);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message,
      error: 'Internal Server Error',
    });
  }
}

export { isNetworkFailure };

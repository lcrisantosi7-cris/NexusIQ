/**
 * Rate Limiter Middleware
 *
 * Protege la API contra abuso y DDoS básico.
 * En producción se puede reemplazar por Redis-backed rate limiter
 * para funcionar correctamente en entornos multi-instancia.
 */

import rateLimit from 'express-rate-limit';
import { env } from '../../config/env';
import { AppError } from '../../core/errors/app-error';

export const rateLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,  // Retorna headers RateLimit-* estándar
    legacyHeaders: false,   // Deshabilita headers X-RateLimit-* legacy
    keyGenerator: (req) => {
        // Usa IP real considerando proxies
        return (
            (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ??
            req.ip ??
            'unknown'
        );
    },
    handler: (_req, _res, next) => {
        next(
            new AppError({
                message: 'Too many requests, please try again later.',
                statusCode: 429,
                code: 'RATE_LIMIT_EXCEEDED',
            }),
        );
    },
});

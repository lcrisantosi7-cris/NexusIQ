/**
 * Global Middleware Setup
 *
 * Aplica todos los middlewares de Express en el orden correcto.
 * El orden importa: security → request parsing → logging → passport
 */

import { type Application } from 'express';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { rateLimiter } from './rate-limiter';
import { requestId } from './request-id';
import { passport } from '../../config/passport';
import { morganStream } from '../../core/logger';
import { env } from '../../config/env';

export function setupMiddlewares(app: Application): void {
    // ── Security ──────────────────────────────────────────────────────────────
    app.use(helmet());

    app.use(
        cors({
            origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
            exposedHeaders: ['X-Request-ID'],
        }),
    );

    // ── Request ID (tracing) ──────────────────────────────────────────────────
    app.use(requestId);

    // ── Rate Limiting ─────────────────────────────────────────────────────────
    app.use(rateLimiter);

    // ── Body Parsing ──────────────────────────────────────────────────────────
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));

    // ── Compression ───────────────────────────────────────────────────────────
    app.use(compression());

    // ── HTTP Logging (Morgan → Winston) ───────────────────────────────────────
    const morganFormat = env.NODE_ENV === 'production'
        ? ':remote-addr :method :url :status :res[content-length] - :response-time ms'
        : 'dev';

    app.use(morgan(morganFormat, { stream: morganStream }));

    // ── Authentication ────────────────────────────────────────────────────────
    app.use(passport.initialize());
}

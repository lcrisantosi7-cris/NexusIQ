/**
 * Health Check Routes
 *
 * Endpoints usados por Docker, Kubernetes y load balancers.
 * - GET /health        → liveness probe (¿está vivo el proceso?)
 * - GET /health/ready  → readiness probe (¿está listo para recibir tráfico?)
 */

import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { getRedisClient } from '../../config/redis';
import { env } from '../../config/env';

export const healthRouter = Router();

// Liveness — el proceso está corriendo
healthRouter.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'ok',
        app: env.APP_NAME,
        version: env.API_VERSION,
        timestamp: new Date().toISOString(),
    });
});

// Readiness — todas las dependencias están disponibles
healthRouter.get('/ready', async (_req: Request, res: Response) => {
    const checks = {
        mongodb: false,
        redis: false,
    };

    // MongoDB check
    checks.mongodb = mongoose.connection.readyState === 1;

    // Redis check
    try {
        const redis = getRedisClient();
        await redis.ping();
        checks.redis = true;
    } catch {
        checks.redis = false;
    }

    const allHealthy = Object.values(checks).every(Boolean);
    const statusCode = allHealthy ? 200 : 503;

    res.status(statusCode).json({
        status: allHealthy ? 'ready' : 'degraded',
        checks,
        timestamp: new Date().toISOString(),
    });
});

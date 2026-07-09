/**
 * Route Registry
 *
 * Registro central de todas las rutas de la API.
 * Cada módulo expone su propio router y se monta aquí.
 * Patrón: API versioning via path prefix (/api/v1/...)
 */

import { type Application, Router } from 'express';
import { env } from '../../config/env';
import { healthRouter } from './health.routes';
import { authRouter } from '../../modules/auth/auth.routes';
import { userRouter } from '../../modules/users/user.routes';
import { analyticsRouter } from '../../modules/analytics/analytics.routes';

export function setupRoutes(app: Application): void {
    const apiRouter = Router();
    const prefix = `/api/${env.API_VERSION}`;

    // ── Public routes ──────────────────────────────────────────────────────
    apiRouter.use('/health', healthRouter);
    apiRouter.use('/auth', authRouter);

    // ── Protected routes ───────────────────────────────────────────────────
    apiRouter.use('/users', userRouter);
    apiRouter.use('/analytics', analyticsRouter);

    app.use(prefix, apiRouter);
}

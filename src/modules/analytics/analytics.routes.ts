/**
 * Analytics Routes — Stub
 *
 * Placeholder para el módulo de analytics.
 * Se expandirá con: event ingestion, queries, dashboards, alerts.
 */

import { Router } from 'express';
import { requireAuth } from '../../shared/middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', (_req, res) => {
    res.status(200).json({ success: true, data: { message: 'Analytics module coming soon' } });
});

export { router as analyticsRouter };

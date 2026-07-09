/**
 * BullMQ — Queue & Worker Registry
 *
 * Centraliza la inicialización de todas las queues y workers.
 * Patrón: cada dominio tiene su propia queue para aislamiento y escalabilidad.
 *
 * Queues:
 * - analytics:events   → procesamiento de eventos de analytics
 * - notifications      → envío de emails/webhooks
 * - reports            → generación de reportes asíncronos
 */

import { Queue } from 'bullmq';
import { bullMQConnection } from '../config/redis';
import { logger } from '../core/logger';
import { analyticsWorker } from './workers/analytics.worker';

// ─── Queue Registry ───────────────────────────────────────────────────────────

export const queues: Record<string, Queue> = {};

export function initQueues(): void {
    // Analytics Events Queue
    queues['analytics:events'] = new Queue('analytics:events', {
        connection: bullMQConnection,
        defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 1_000 },
            removeOnComplete: { count: 1_000 },
            removeOnFail: { count: 5_000 },
        },
    });

    // Notifications Queue
    queues['notifications'] = new Queue('notifications', {
        connection: bullMQConnection,
        defaultJobOptions: {
            attempts: 5,
            backoff: { type: 'exponential', delay: 2_000 },
            removeOnComplete: { count: 500 },
            removeOnFail: { count: 1_000 },
        },
    });

    // Reports Queue
    queues['reports'] = new Queue('reports', {
        connection: bullMQConnection,
        defaultJobOptions: {
            attempts: 2,
            backoff: { type: 'fixed', delay: 5_000 },
            removeOnComplete: { count: 100 },
            removeOnFail: { count: 200 },
        },
    });

    // Start workers
    analyticsWorker.run();

    logger.info('BullMQ queues initialized', { queues: Object.keys(queues) });
}

export async function closeQueues(): Promise<void> {
    await Promise.all(Object.values(queues).map((q) => q.close()));
    logger.info('BullMQ queues closed');
}

export function getQueue(name: string): Queue {
    const queue = queues[name];
    if (!queue) throw new Error(`Queue "${name}" not found`);
    return queue;
}

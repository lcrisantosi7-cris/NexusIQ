/**
 * Redis Configuration
 *
 * Exporta dos clientes:
 * - redisClient: cliente general para cache, sesiones, pub/sub
 * - bullRedisConnection: conexión dedicada para BullMQ (IORedis compatible)
 *
 * BullMQ requiere su propia conexión para no interferir con el cliente general.
 */

import { createClient, type RedisClientType } from 'redis';
import { env } from './env';
import { logger } from '../core/logger';

// ─── General Redis Client ────────────────────────────────────────────────────

let redisClient: RedisClientType;

export function getRedisClient(): RedisClientType {
    if (!redisClient) {
        throw new Error('Redis client not initialized. Call connectRedis() first.');
    }
    return redisClient;
}

export async function connectRedis(): Promise<void> {
    redisClient = createClient({
        socket: {
            host: env.REDIS_HOST,
            port: env.REDIS_PORT,
            ...(env.REDIS_TLS && { tls: true as const }),
            reconnectStrategy: (retries) => {
                if (retries > 10) {
                    logger.error('Redis max reconnection attempts reached');
                    return new Error('Redis max retries exceeded');
                }
                return Math.min(retries * 100, 3_000);
            },
        },
        password: env.REDIS_PASSWORD ?? undefined,
        database: env.REDIS_DB,
    }) as RedisClientType;

    redisClient.on('connect', () => logger.info('Redis connecting...'));
    redisClient.on('ready', () => logger.info('Redis ready', { host: env.REDIS_HOST, port: env.REDIS_PORT }));
    redisClient.on('error', (err) => logger.error('Redis error', { err }));
    redisClient.on('reconnecting', () => logger.warn('Redis reconnecting...'));
    redisClient.on('end', () => logger.warn('Redis connection closed'));

    await redisClient.connect();
}

export async function disconnectRedis(): Promise<void> {
    if (redisClient?.isOpen) {
        await redisClient.quit();
        logger.info('Redis disconnected gracefully');
    }
}

// ─── BullMQ Connection Options ───────────────────────────────────────────────
// BullMQ usa ioredis internamente; le pasamos las opciones de conexión directamente.

export const bullMQConnection = {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD ?? undefined,
    db: env.REDIS_DB,
    tls: env.REDIS_TLS ? {} : undefined,
    maxRetriesPerRequest: null, // Requerido por BullMQ
    enableReadyCheck: false,    // Requerido por BullMQ
};

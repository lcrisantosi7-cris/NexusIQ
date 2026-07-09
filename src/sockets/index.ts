/**
 * Socket.IO Initialization
 *
 * Configura el servidor Socket.IO con:
 * - CORS settings
 * - Auth middleware (JWT validation en handshake)
 * - Namespace setup para separar dominios (analytics, alerts, etc.)
 *
 * Patrón: un namespace por dominio → /analytics, /alerts, /dashboard
 */

import { Server as HTTPServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { env } from '../config/env';
import { logger } from '../core/logger';
import { registerAnalyticsNamespace } from './namespaces/analytics.namespace';

let io: SocketServer;

export function initSocketIO(httpServer: HTTPServer): SocketServer {
    io = new SocketServer(httpServer, {
        cors: {
            origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
            methods: ['GET', 'POST'],
            credentials: true,
        },
        // Ping timeout/interval para detectar clientes caídos
        pingTimeout: 20_000,
        pingInterval: 25_000,
        // Transports — websocket primero, long-polling como fallback
        transports: ['websocket', 'polling'],
        // Connection state recovery — reconecta sin perder estado
        connectionStateRecovery: {
            maxDisconnectionDuration: 2 * 60 * 1000,
            skipMiddlewares: true,
        },
    });

    // ── Global Auth Middleware ─────────────────────────────────────────────
    io.use((socket, next) => {
        const token = socket.handshake.auth['token'] as string | undefined;

        if (!token) {
            return next(new Error('Authentication required'));
        }

        // TODO: Validate JWT token here
        // For now just check it exists
        logger.debug('Socket auth', { socketId: socket.id });
        next();
    });

    // ── Connection Logging ────────────────────────────────────────────────
    io.on('connection', (socket) => {
        logger.info('Socket connected', { socketId: socket.id });

        socket.on('disconnect', (reason) => {
            logger.info('Socket disconnected', { socketId: socket.id, reason });
        });
    });

    // ── Register Namespaces ───────────────────────────────────────────────
    registerAnalyticsNamespace(io);

    logger.info('Socket.IO initialized');
    return io;
}

export function getIO(): SocketServer {
    if (!io) throw new Error('Socket.IO not initialized');
    return io;
}

/**
 * Analytics Socket Namespace
 *
 * Namespace: /analytics
 * Gestiona streams de métricas en tiempo real hacia los dashboards.
 *
 * Rooms: cada proyecto tiene su propio room → `project:{projectId}`
 */

import { Server as SocketServer, Namespace } from 'socket.io';
import { logger } from '../../core/logger';

export function registerAnalyticsNamespace(io: SocketServer): Namespace {
    const analytics = io.of('/analytics');

    analytics.on('connection', (socket) => {
        logger.debug('Analytics namespace connected', { socketId: socket.id });

        // Client subscribes to a project's real-time metrics
        socket.on('subscribe:project', (projectId: string) => {
            const room = `project:${projectId}`;
            void socket.join(room);
            logger.debug('Socket joined room', { socketId: socket.id, room });
            socket.emit('subscribed', { room });
        });

        socket.on('unsubscribe:project', (projectId: string) => {
            const room = `project:${projectId}`;
            void socket.leave(room);
            logger.debug('Socket left room', { socketId: socket.id, room });
        });

        socket.on('disconnect', () => {
            logger.debug('Analytics namespace disconnected', { socketId: socket.id });
        });
    });

    return analytics;
}

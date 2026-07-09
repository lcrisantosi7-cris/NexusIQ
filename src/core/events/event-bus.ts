/**
 * NexusIQ — Internal Event Bus
 *
 * Implementa un EventEmitter tipado para comunicación interna entre módulos.
 * Patrón: Domain Events — los módulos emiten eventos sin acoplarse entre sí.
 *
 * Ejemplo de uso:
 *   eventBus.emit('user.created', { userId: '123', email: 'user@example.com' });
 *   eventBus.on('user.created', handler);
 *
 * Para eventos distribuidos (multi-instancia) se usará Redis Pub/Sub en el futuro.
 */

import { EventEmitter } from 'events';
import { logger } from '../logger';

// ─── Event Map — define todos los eventos del sistema ─────────────────────────

export interface NexusIQEvents {
    // Auth events
    'auth.user.registered': { userId: string; email: string };
    'auth.user.login': { userId: string; ip: string };
    'auth.user.logout': { userId: string };
    'auth.token.refreshed': { userId: string };

    // Analytics events
    'analytics.event.ingested': { projectId: string; eventType: string; timestamp: Date };
    'analytics.alert.triggered': { alertId: string; projectId: string; severity: string };

    // System events
    'system.health.degraded': { service: string; reason: string };
}

export type EventName = keyof NexusIQEvents;
export type EventPayload<T extends EventName> = NexusIQEvents[T];

// ─── Typed Event Bus ──────────────────────────────────────────────────────────

class TypedEventBus extends EventEmitter {
    constructor() {
        super();
        // Increase max listeners for a large system
        this.setMaxListeners(50);
    }

    emit<T extends EventName>(event: T, payload: EventPayload<T>): boolean {
        logger.debug(`Event emitted: ${event}`, { payload });
        return super.emit(event, payload);
    }

    on<T extends EventName>(event: T, listener: (payload: EventPayload<T>) => void): this {
        return super.on(event, listener as (...args: unknown[]) => void);
    }

    once<T extends EventName>(event: T, listener: (payload: EventPayload<T>) => void): this {
        return super.once(event, listener as (...args: unknown[]) => void);
    }

    off<T extends EventName>(event: T, listener: (payload: EventPayload<T>) => void): this {
        return super.off(event, listener as (...args: unknown[]) => void);
    }
}

// Singleton — un único event bus por proceso
export const eventBus = new TypedEventBus();

/**
 * NexusIQ — Professional Logger
 *
 * Stack: Winston + Daily Rotate File
 *
 * Decisiones técnicas:
 * - JSON estructurado en producción → compatible con Datadog, CloudWatch, Loki
 * - Pretty print en desarrollo → DX friendly
 * - Rotación diaria de logs → no llena el disco
 * - Contexto de request (requestId, userId) via AsyncLocalStorage
 * - Niveles: error > warn > info > http > debug
 */

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';
import { env } from '../../config/env';

// ─── Custom log levels ────────────────────────────────────────────────────────

const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue',
};

winston.addColors(colors);

// ─── Formats ──────────────────────────────────────────────────────────────────

const jsonFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
);

const prettyFormat = winston.format.combine(
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.colorize({ all: true }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length ? `\n  ${JSON.stringify(meta, null, 2)}` : '';
        return `[${timestamp as string}] ${level}: ${message as string}${metaStr}`;
    }),
);

// ─── Transports ───────────────────────────────────────────────────────────────

const consoleTransport = new winston.transports.Console({
    format: env.NODE_ENV === 'production' ? jsonFormat : prettyFormat,
});

const errorFileTransport = new DailyRotateFile({
    filename: path.join(env.LOG_DIR, 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'error',
    maxSize: '20m',
    maxFiles: '30d',
    format: jsonFormat,
    zippedArchive: true,
});

const combinedFileTransport = new DailyRotateFile({
    filename: path.join(env.LOG_DIR, 'combined-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    maxSize: '20m',
    maxFiles: '14d',
    format: jsonFormat,
    zippedArchive: true,
});

// ─── Logger instance ──────────────────────────────────────────────────────────

export const logger = winston.createLogger({
    level: env.LOG_LEVEL,
    levels,
    transports: [
        consoleTransport,
        ...(env.NODE_ENV !== 'test' ? [errorFileTransport, combinedFileTransport] : []),
    ],
    // No crash the server on logger errors
    exitOnError: false,
});

// ─── HTTP stream for Morgan ───────────────────────────────────────────────────

export const morganStream = {
    write: (message: string): void => {
        logger.http(message.trim());
    },
};

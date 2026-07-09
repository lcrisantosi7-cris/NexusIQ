/**
 * Global Error Handler Middleware
 *
 * Centraliza el manejo de todos los errores de Express.
 * Distingue entre errores operacionales (AppError) y errores de programación.
 * Formatea respuestas consistentes y loguea apropiadamente.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { AppError, ValidationError, InternalError } from './app-error';
import { logger } from '../logger';
import { env } from '../../config/env';

interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
        stack?: string;
        requestId?: string;
    };
}

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction,
): void {
    let appError: AppError;

    // ─── Normalize error to AppError ──────────────────────────────────────────

    if (err instanceof AppError) {
        appError = err;
    } else if (err instanceof ZodError) {
        // Zod validation errors → 422
        appError = new ValidationError('Validation failed', err.flatten().fieldErrors);
    } else if (err instanceof mongoose.Error.ValidationError) {
        // Mongoose validation errors → 422
        const details = Object.values(err.errors).map((e) => e.message);
        appError = new ValidationError('Database validation failed', details);
    } else if ((err as { code?: number }).code === 11000) {
        // MongoDB duplicate key → 409
        appError = new AppError({
            message: 'Duplicate entry',
            statusCode: 409,
            code: 'ALREADY_EXISTS',
        });
    } else if (err.name === 'JsonWebTokenError') {
        appError = new AppError({ message: 'Invalid token', statusCode: 401, code: 'TOKEN_INVALID' });
    } else if (err.name === 'TokenExpiredError') {
        appError = new AppError({ message: 'Token expired', statusCode: 401, code: 'TOKEN_EXPIRED' });
    } else {
        // Unknown error — treat as internal
        appError = new InternalError();
    }

    // ─── Logging ──────────────────────────────────────────────────────────────

    const logContext = {
        requestId: req.headers['x-request-id'] as string,
        method: req.method,
        url: req.originalUrl,
        statusCode: appError.statusCode,
        code: appError.code,
        stack: err.stack,
    };

    if (appError.statusCode >= 500) {
        logger.error(appError.message, logContext);
    } else if (appError.statusCode >= 400) {
        logger.warn(appError.message, logContext);
    }

    // ─── Response ─────────────────────────────────────────────────────────────

    const response: ErrorResponse = {
        success: false,
        error: {
            code: appError.code,
            message: appError.message,
            ...(appError.details !== undefined && { details: appError.details }),
            ...(req.headers['x-request-id'] && { requestId: req.headers['x-request-id'] as string }),
            // Stack trace solo en desarrollo
            ...(env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    };

    res.status(appError.statusCode).json(response);
}

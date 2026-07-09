/**
 * AppError — Base Error Class
 *
 * Todos los errores operacionales de NexusIQ extienden esta clase.
 * Permite distinguir errores esperados (operacionales) de errores
 * inesperados (bugs) en el error handler global.
 *
 * Patrón: Operational Error vs Programming Error
 */

export type ErrorCode =
    // Auth
    | 'UNAUTHORIZED'
    | 'FORBIDDEN'
    | 'TOKEN_EXPIRED'
    | 'TOKEN_INVALID'
    | 'INVALID_CREDENTIALS'
    // Resources
    | 'NOT_FOUND'
    | 'ALREADY_EXISTS'
    | 'CONFLICT'
    // Validation
    | 'VALIDATION_ERROR'
    | 'BAD_REQUEST'
    // Rate limiting
    | 'RATE_LIMIT_EXCEEDED'
    // Server
    | 'INTERNAL_ERROR'
    | 'SERVICE_UNAVAILABLE'
    | 'EXTERNAL_SERVICE_ERROR';

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: ErrorCode;
    public readonly isOperational: boolean;
    public readonly details?: unknown;

    constructor({
        message,
        statusCode,
        code,
        details,
        isOperational = true,
    }: {
        message: string;
        statusCode: number;
        code: ErrorCode;
        details?: unknown;
        isOperational?: boolean;
    }) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = isOperational;
        this.details = details;

        // Restore prototype chain
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

// ─── Concrete Error Classes ───────────────────────────────────────────────────

export class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized') {
        super({ message, statusCode: 401, code: 'UNAUTHORIZED' });
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'Forbidden') {
        super({ message, statusCode: 403, code: 'FORBIDDEN' });
    }
}

export class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super({ message: `${resource} not found`, statusCode: 404, code: 'NOT_FOUND' });
    }
}

export class ConflictError extends AppError {
    constructor(message = 'Conflict') {
        super({ message, statusCode: 409, code: 'CONFLICT' });
    }
}

export class ValidationError extends AppError {
    constructor(message = 'Validation failed', details?: unknown) {
        super({ message, statusCode: 422, code: 'VALIDATION_ERROR', details });
    }
}

export class BadRequestError extends AppError {
    constructor(message = 'Bad Request') {
        super({ message, statusCode: 400, code: 'BAD_REQUEST' });
    }
}

export class InternalError extends AppError {
    constructor(message = 'Internal server error') {
        super({ message, statusCode: 500, code: 'INTERNAL_ERROR', isOperational: false });
    }
}

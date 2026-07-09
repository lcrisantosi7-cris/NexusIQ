/**
 * Express Type Augmentation
 *
 * Extiende los tipos de Express para incluir propiedades
 * que se añaden en middlewares (user, requestId, etc.)
 */

declare namespace Express {
    interface User {
        id: string;
        email?: string;
        role?: string;
    }

    interface Request {
        requestId?: string;
    }
}

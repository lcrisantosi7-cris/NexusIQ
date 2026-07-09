/**
 * Auth Middleware
 *
 * Wrappers sobre Passport para usar en rutas protegidas.
 * Convierte el callback de Passport en middleware Express estándar.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { passport } from '../../config/passport';
import { UnauthorizedError } from '../../core/errors/app-error';

/**
 * Protege rutas con JWT Bearer token.
 * Uso: router.get('/protected', requireAuth, handler)
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    passport.authenticate(
        'jwt',
        { session: false },
        (err: Error | null, user: Express.User | false) => {
            if (err) return next(err);
            if (!user) return next(new UnauthorizedError('Invalid or missing token'));
            req.user = user;
            next();
        },
    )(req, res, next);
}

/**
 * Middleware de autorización por roles.
 * Uso: router.delete('/admin', requireAuth, requireRole('admin'), handler)
 */
export function requireRole(...roles: string[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const user = req.user as { role?: string } | undefined;
        if (!user?.role || !roles.includes(user.role)) {
            return next(new UnauthorizedError('Insufficient permissions'));
        }
        next();
    };
}

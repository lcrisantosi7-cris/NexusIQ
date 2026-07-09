/**
 * 404 Not Found Handler
 *
 * Captura todas las rutas no definidas y las convierte en un AppError
 * para que el error handler global las procese uniformemente.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { NotFoundError } from './app-error';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
    next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
}

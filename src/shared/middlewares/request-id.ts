/**
 * Request ID Middleware
 *
 * Asigna un UUID único a cada request para trazabilidad distribuida.
 * Compatible con headers de proxies (X-Request-ID, X-Correlation-ID).
 */

import { type Request, type Response, type NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export function requestId(req: Request, res: Response, next: NextFunction): void {
    const id =
        (req.headers['x-request-id'] as string) ??
        (req.headers['x-correlation-id'] as string) ??
        uuidv4();

    req.headers['x-request-id'] = id;
    res.setHeader('X-Request-ID', id);
    next();
}

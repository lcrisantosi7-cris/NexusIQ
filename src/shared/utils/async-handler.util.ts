/**
 * Async Handler Utility
 *
 * Wrapper para rutas async de Express que evita try/catch repetitivo.
 * Cualquier error lanzado en el handler se pasa automáticamente a next().
 *
 * Uso:
 *   router.get('/users', asyncHandler(async (req, res) => {
 *     const users = await userService.findAll();
 *     res.json(ok(users));
 *   }));
 */

import { type Request, type Response, type NextFunction, type RequestHandler } from 'express';

export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

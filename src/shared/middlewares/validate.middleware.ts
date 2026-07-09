/**
 * Zod Validation Middleware
 *
 * Factory que genera middlewares de validación a partir de schemas Zod.
 * Valida body, query params y route params de forma unificada.
 *
 * Uso:
 *   router.post('/users', validate({ body: CreateUserSchema }), handler)
 */

import { type Request, type Response, type NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { ValidationError } from '../../core/errors/app-error';

interface ValidationSchemas {
    body?: ZodSchema;
    query?: ZodSchema;
    params?: ZodSchema;
}

export function validate(schemas: ValidationSchemas) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            if (schemas.body) {
                req.body = schemas.body.parse(req.body) as unknown;
            }
            if (schemas.query) {
                req.query = schemas.query.parse(req.query) as qs.ParsedQs;
            }
            if (schemas.params) {
                req.params = schemas.params.parse(req.params) as Record<string, string>;
            }
            next();
        } catch (err) {
            if (err instanceof z.ZodError) {
                next(new ValidationError('Validation failed', err.flatten().fieldErrors));
            } else {
                next(err);
            }
        }
    };
}

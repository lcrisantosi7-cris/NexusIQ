/**
 * User Controller — Stub
 */

import { type Request, type Response, type NextFunction } from 'express';

export class UserController {
    getMe = (_req: Request, res: Response, _next: NextFunction): void => {
        res.status(200).json({ success: true, data: { message: 'User module coming soon' } });
    };

    updateMe = (_req: Request, res: Response, _next: NextFunction): void => {
        res.status(200).json({ success: true, data: { message: 'Update user coming soon' } });
    };

    deleteMe = (_req: Request, res: Response, _next: NextFunction): void => {
        res.status(204).send();
    };
}

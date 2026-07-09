/**
 * Auth Controller
 *
 * Responsabilidad: recibir requests HTTP, delegar al service, responder.
 * NO contiene lógica de negocio — eso vive en AuthService.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
    private readonly service: AuthService;

    constructor() {
        this.service = new AuthService();
    }

    register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.register(req.body as { name: string; email: string; password: string });
            res.status(201).json({ success: true, data: result });
        } catch (err) {
            next(err);
        }
    };

    login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.login(req.body as { email: string; password: string });
            res.status(200).json({ success: true, data: result });
        } catch (err) {
            next(err);
        }
    };

    refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { refreshToken } = req.body as { refreshToken: string };
            const result = await this.service.refreshToken(refreshToken);
            res.status(200).json({ success: true, data: result });
        } catch (err) {
            next(err);
        }
    };

    logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { refreshToken } = req.body as { refreshToken?: string };
            await this.service.logout(refreshToken);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    };

    oauthCallback = (req: Request, res: Response, next: NextFunction): void => {
        try {
            // req.user is populated by Passport after OAuth flow
            const tokens = this.service.generateTokensForOAuthUser(req.user as { id: string });
            res.status(200).json({ success: true, data: tokens });
        } catch (err) {
            next(err);
        }
    };
}

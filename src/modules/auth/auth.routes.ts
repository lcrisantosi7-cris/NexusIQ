/**
 * Auth Routes
 *
 * Define los endpoints de autenticación.
 * La lógica vive en el controller, la validación en schemas.
 */

import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../shared/middlewares/validate.middleware';
import { RegisterSchema, LoginSchema } from './auth.schemas';
import { passport } from '../../config/passport';

const router = Router();
const controller = new AuthController();

// ── Local Auth ────────────────────────────────────────────────────────────────
router.post('/register', validate({ body: RegisterSchema }), controller.register);
router.post('/login', validate({ body: LoginSchema }), controller.login);
router.post('/refresh', controller.refreshToken);
router.post('/logout', controller.logout);

// ── OAuth — Google ─────────────────────────────────────────────────────────
router.get('/google', passport.authenticate('google', { session: false }));
router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/auth/failed' }),
    controller.oauthCallback,
);

// ── OAuth — GitHub ─────────────────────────────────────────────────────────
router.get('/github', passport.authenticate('github', { session: false }));
router.get(
    '/github/callback',
    passport.authenticate('github', { session: false, failureRedirect: '/auth/failed' }),
    controller.oauthCallback,
);

export { router as authRouter };

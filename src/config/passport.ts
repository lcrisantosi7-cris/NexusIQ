/**
 * Passport.js Configuration
 *
 * Registra todas las estrategias de autenticación:
 * - JWT (API auth)
 * - Local (email/password)
 * - Google OAuth2
 * - GitHub OAuth2
 *
 * Las estrategias se inicializan aquí pero la lógica de usuario
 * vive en el módulo auth para mantener separación de responsabilidades.
 */

import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt, type StrategyOptions } from 'passport-jwt';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { env } from './env';
import { logger } from '../core/logger';

// ─── JWT Strategy ─────────────────────────────────────────────────────────────

const jwtOptions: StrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: env.JWT_SECRET,
    algorithms: ['HS256'],
};

passport.use(
    'jwt',
    new JwtStrategy(jwtOptions, (payload: { sub: string; iat: number; exp: number }, done) => {
        // Payload validation — la verificación real del usuario se hace en el módulo auth
        if (!payload.sub) {
            return done(null, false);
        }
        return done(null, { id: payload.sub });
    }),
);

// ─── Local Strategy ───────────────────────────────────────────────────────────

passport.use(
    'local',
    new LocalStrategy(
        { usernameField: 'email', passwordField: 'password', session: false },
        (_email, _password, done) => {
            // Placeholder — implementación real en auth module
            done(null, false, { message: 'Local strategy not yet implemented' });
        },
    ),
);

// ─── Google OAuth2 Strategy ───────────────────────────────────────────────────

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_CALLBACK_URL) {
    passport.use(
        'google',
        new GoogleStrategy(
            {
                clientID: env.GOOGLE_CLIENT_ID,
                clientSecret: env.GOOGLE_CLIENT_SECRET,
                callbackURL: env.GOOGLE_CALLBACK_URL,
                scope: ['profile', 'email'],
            },
            (_accessToken, _refreshToken, profile, done) => {
                // Placeholder — implementación real en auth module
                done(null, profile);
            },
        ),
    );
    logger.info('Google OAuth strategy registered');
} else {
    logger.warn('Google OAuth not configured — skipping strategy');
}

// ─── GitHub OAuth2 Strategy ───────────────────────────────────────────────────

if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.GITHUB_CALLBACK_URL) {
    passport.use(
        'github',
        new GitHubStrategy(
            {
                clientID: env.GITHUB_CLIENT_ID,
                clientSecret: env.GITHUB_CLIENT_SECRET,
                callbackURL: env.GITHUB_CALLBACK_URL,
                scope: ['user:email'],
            },
            (_accessToken: string, _refreshToken: string, profile: object, done: (err: null, profile: object) => void) => {
                // Placeholder — implementación real en auth module
                done(null, profile);
            },
        ),
    );
    logger.info('GitHub OAuth strategy registered');
} else {
    logger.warn('GitHub OAuth not configured — skipping strategy');
}

export { passport };

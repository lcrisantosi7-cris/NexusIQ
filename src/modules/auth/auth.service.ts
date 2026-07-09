/**
 * Auth Service
 * * Implementación completa: Registro y Login con MongoDB y JWT.
 */

import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { env } from '../../config/env';
import { InternalError } from '../../core/errors/app-error';
import { logger } from '../../core/logger';
import { User } from '../users/user.model'; // Asegúrate de que esta ruta sea correcta
import { RegisterDto, LoginDto } from './auth.schemas';

interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}

export class AuthService {
    
    register = async (data: RegisterDto): Promise<TokenPair> => {
        // 1. Verificar si el usuario ya existe
        const existingUser = await User.findOne({ email: data.email });
        if (existingUser) {
            throw new InternalError('User already exists');
        }

        // 2. Hashear la contraseña
        const hashedPassword = await bcrypt.hash(data.password, env.BCRYPT_ROUNDS);

        // 3. Crear el usuario en MongoDB
        const newUser = await User.create({
            name: data.name,
            email: data.email,
            password: hashedPassword,
        });

        logger.info(`User registered: ${newUser.id}`);

        // 4. Generar y devolver tokens
        return this.generateTokensForOAuthUser({ id: newUser.id as string });
    };

    login = async (data: LoginDto): Promise<TokenPair> => {
        // 1. Buscar usuario
        const user = await User.findOne({ email: data.email });
        if (!user) {
            throw new InternalError('Invalid credentials');
        }

        // 2. Verificar contraseña
        const isMatch = await bcrypt.compare(data.password, user.password as string);
        if (!isMatch) {
            throw new InternalError('Invalid credentials');
        }

        return this.generateTokensForOAuthUser({ id: user.id as string });
    };

    refreshToken = async (_token: string): Promise<TokenPair> => {
        // TODO: Implementar lógica de validación de JWT Refresh Token
        throw new InternalError('Method not implemented');
    };

    logout = async (_refreshToken?: string): Promise<void> => {
        logger.debug('AuthService.logout called');
    };

    generateTokensForOAuthUser = (user: { id: string }): TokenPair => {
        const accessToken = jwt.sign({ sub: user.id }, env.JWT_SECRET, {
            expiresIn: env.JWT_EXPIRES_IN as `${number}${'s' | 'm' | 'h' | 'd'}`,
            algorithm: 'HS256',
        });

        const refreshToken = jwt.sign({ sub: user.id }, env.JWT_REFRESH_SECRET, {
            expiresIn: env.JWT_REFRESH_EXPIRES_IN as `${number}${'s' | 'm' | 'h' | 'd'}`,
            algorithm: 'HS256',
        });

        return { accessToken, refreshToken, expiresIn: env.JWT_EXPIRES_IN };
    };
}
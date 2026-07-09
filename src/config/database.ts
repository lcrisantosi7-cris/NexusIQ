/**
 * MongoDB Configuration
 *
 * Gestiona la conexión a MongoDB con Mongoose.
 * Incluye retry logic, event listeners y opciones de producción.
 */

import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../core/logger';

const MONGOOSE_OPTIONS: mongoose.ConnectOptions = {
    // Connection pool — ajustar según carga esperada
    maxPoolSize: 10,
    minPoolSize: 2,
    // Timeouts
    serverSelectionTimeoutMS: 5_000,
    socketTimeoutMS: 45_000,
    connectTimeoutMS: 10_000,
    // Heartbeat
    heartbeatFrequencyMS: 10_000,
};

export async function connectMongoDB(): Promise<void> {
    const uri = env.NODE_ENV === 'test' ? (env.MONGODB_URI_TEST ?? env.MONGODB_URI) : env.MONGODB_URI;

    mongoose.connection.on('connected', () => {
        logger.info('MongoDB connected', { host: mongoose.connection.host });
    });

    mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error', { err });
    });

    mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
    });

    await mongoose.connect(uri, MONGOOSE_OPTIONS);
}

export async function disconnectMongoDB(): Promise<void> {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected gracefully');
}

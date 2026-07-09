
import 'dotenv/config';
import http from 'http';
import { App } from './app';
import { env } from './config/env';
import { logger } from './core/logger';
import { connectMongoDB, disconnectMongoDB } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { initSocketIO } from './sockets';
import { initQueues, closeQueues } from './jobs';

async function bootstrap(): Promise<void> {
    try {
        // 1. Connect infrastructure
        await connectMongoDB();
        //await connectRedis();

        // 2. Build Express app
        const appInstance = new App();
        const expressApp = appInstance.build();

        // 3. Create HTTP server (needed for Socket.IO)
        const httpServer = http.createServer(expressApp);

        // 4. Attach Socket.IO
        initSocketIO(httpServer);

        // 5. Init BullMQ queues & workers
        //initQueues();

        // 6. Start listening
        httpServer.listen(env.PORT, () => {
            logger.info(`🚀 NexusIQ API running`, {
                port: env.PORT,
                env: env.NODE_ENV,
                version: env.API_VERSION,
            });
        });

        // 7. Graceful shutdown
        setupGracefulShutdown(httpServer);
    } catch (error) {
console.error('DETALLE DEL ERROR:', error); 
    logger.error('Fatal error during bootstrap', { error });
    process.exit(1);        process.exit(1);
    }
}

function setupGracefulShutdown(server: http.Server): void {
    const shutdown = async (signal: string): Promise<void> => {
        logger.info(`Received ${signal}. Starting graceful shutdown...`);

        server.close(async () => {
            try {
                await closeQueues();
                await disconnectMongoDB();
                await disconnectRedis();
                logger.info('Graceful shutdown complete.');
                process.exit(0);
            } catch (err) {
                logger.error('Error during shutdown', { err });
                process.exit(1);
            }
        });

        // Force exit after 15s if graceful shutdown hangs
        setTimeout(() => {
            logger.error('Forced shutdown after timeout.');
            process.exit(1);
        }, 15_000);
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('uncaughtException', (err) => {
        logger.error('Uncaught Exception', { err });
        process.exit(1);
    });
    process.on('unhandledRejection', (reason) => {
        logger.error('Unhandled Rejection', { reason });
        process.exit(1);
    });
}

void bootstrap();

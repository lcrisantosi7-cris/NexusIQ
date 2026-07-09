/**
 * NexusIQ — Express Application Factory
 *
 * Patrón: Application class que encapsula la configuración de Express.
 * Separa la creación de la app del arranque del servidor para facilitar
 * testing y reutilización.
 */

import express, { Application } from 'express';
import { setupMiddlewares } from './shared/middlewares';
import { setupRoutes } from './shared/routes';
import { errorHandler } from './core/errors/error-handler';
import { notFoundHandler } from './core/errors/not-found-handler';

export class App {
    private readonly app: Application;

    constructor() {
        this.app = express();
    }

    public build(): Application {
        // Order matters: middlewares → routes → 404 → error handler
        setupMiddlewares(this.app);
        setupRoutes(this.app);
        this.app.use(notFoundHandler);
        this.app.use(errorHandler);
        return this.app;
    }
}

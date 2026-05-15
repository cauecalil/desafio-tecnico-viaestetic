import type { FastifyInstance } from 'fastify';
import fastify from 'fastify';
import { inventoryRoutes } from '@/modules/inventory/http/inventory-routes';
import { InMemoryReceiptRepository } from '@/modules/inventory/infrastructure/in-memory-receipt-repository';
import { registerErrorHandler } from '@/shared/errors/error-handler';

export interface BuildAppOptions {
    logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
    const app = fastify({ logger: options.logger ?? false });
    const receiptRepository = new InMemoryReceiptRepository();

    registerErrorHandler(app);
    await app.register(inventoryRoutes, { receiptRepository });

    return app;
}

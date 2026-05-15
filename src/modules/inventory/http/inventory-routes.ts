import type { FastifyPluginAsync } from 'fastify';
import { BadRequestError, NotFoundError } from '@/shared/errors/http-error';
import { StockService } from '@/modules/inventory/application/stock-service';
import type { ReceiptRepository } from '@/modules/inventory/application/receipt-repository';
import { ReceiptService } from '@/modules/inventory/application/receipt-service';
import { toReceiptResponse, toStockResponse } from '@/modules/inventory/http/inventory-response-mapper';
import { registerReceiptSchema } from '@/modules/inventory/http/register-receipt-schema';

export interface InventoryRoutesOptions {
    receiptRepository: ReceiptRepository;
}

export const inventoryRoutes: FastifyPluginAsync<InventoryRoutesOptions> = async (app, options) => {
    const receiptService = new ReceiptService(options.receiptRepository);
    const stockService = new StockService(options.receiptRepository);

    app.post('/recebimentos', async (request, reply) => {
        const parsedBody = registerReceiptSchema.safeParse(request.body);

        if (!parsedBody.success) {
            throw new BadRequestError(parsedBody.error.issues[0]?.message ?? 'requisição inválida');
        }

        const receipt = await receiptService.register({
            product: parsedBody.data.produto,
            quantity: parsedBody.data.quantidade,
            batch: parsedBody.data.lote,
            expiresAt: parsedBody.data.validade
        });

        return reply.status(201).send(toReceiptResponse(receipt));
    });

    app.get('/estoque', async () => {
        const stock = await stockService.listAll();
        return stock.map(toStockResponse);
    });

    app.get<{ Params: { produto: string } }>('/estoque/:produto', async (request) => {
        const stock = await stockService.findByProduct(request.params.produto);

        if (!stock) {
            throw new NotFoundError('produto não encontrado');
        }

        return toStockResponse(stock);
    });
};

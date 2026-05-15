import { getBatchStatus } from '@/shared/time/date-only';
import type { ProductStock, StockBatch } from '@/modules/inventory/domain/stock';
import type { ReceiptRepository } from '@/modules/inventory/application/receipt-repository';

interface MutableProductStock {
    product: string;
    totalQuantity: number;
    batches: Map<string, StockBatch>;
}

export class StockService {
    constructor(private readonly receiptRepository: ReceiptRepository) {}

    async listAll(): Promise<ProductStock[]> {
        const receipts = await this.receiptRepository.findAll();
        return this.buildStock(receipts);
    }

    async findByProduct(product: string): Promise<ProductStock | null> {
        const receipts = await this.receiptRepository.findByProduct(product.trim());
        const stock = this.buildStock(receipts);
        return stock[0] ?? null;
    }

    private buildStock(receipts: Awaited<ReturnType<ReceiptRepository['findAll']>>): ProductStock[] {
        const stockByProduct = new Map<string, MutableProductStock>();

        for (const receipt of receipts) {
            let productStock = stockByProduct.get(receipt.product);

            if (!productStock) {
                productStock = {
                    product: receipt.product,
                    totalQuantity: 0,
                    batches: new Map<string, StockBatch>()
                };
                stockByProduct.set(receipt.product, productStock);
            }

            productStock.totalQuantity += receipt.quantity;

            const batchKey = `${receipt.batch}:${receipt.expiresAt}`;
            const existingBatch = productStock.batches.get(batchKey);

            if (existingBatch) {
                existingBatch.quantity += receipt.quantity;
                continue;
            }

            productStock.batches.set(batchKey, {
                batch: receipt.batch,
                quantity: receipt.quantity,
                expiresAt: receipt.expiresAt,
                status: getBatchStatus(receipt.expiresAt)
            });
        }

        return Array.from(stockByProduct.values())
            .map((stock) => ({
                product: stock.product,
                totalQuantity: stock.totalQuantity,
                batches: Array.from(stock.batches.values()).sort((left, right) =>
                    left.expiresAt.localeCompare(right.expiresAt)
                )
            }))
            .sort((left, right) => left.product.localeCompare(right.product));
    }
}

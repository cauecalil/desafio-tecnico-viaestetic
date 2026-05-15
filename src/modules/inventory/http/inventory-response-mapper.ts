import type { Receipt } from '@/modules/inventory/domain/receipt';
import type { BatchStatus, ProductStock } from '@/modules/inventory/domain/stock';

interface ReceiptResponse {
    id: string;
    produto: string;
    quantidade: number;
    lote: string;
    validade: string;
}

interface StockBatchResponse {
    lote: string;
    quantidade: number;
    validade: string;
    status: BatchStatus;
}

export interface StockResponse {
    produto: string;
    quantidadeTotal: number;
    lotes: StockBatchResponse[];
}

export function toReceiptResponse(receipt: Receipt): ReceiptResponse {
    return {
        id: receipt.id,
        produto: receipt.product,
        quantidade: receipt.quantity,
        lote: receipt.batch,
        validade: receipt.expiresAt
    };
}

export function toStockResponse(stock: ProductStock): StockResponse {
    return {
        produto: stock.product,
        quantidadeTotal: stock.totalQuantity,
        lotes: stock.batches.map((batch) => ({
            lote: batch.batch,
            quantidade: batch.quantity,
            validade: batch.expiresAt,
            status: batch.status
        }))
    };
}

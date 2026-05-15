export type BatchStatus = 'VALIDO' | 'VENCIDO';

export interface StockBatch {
    batch: string;
    quantity: number;
    expiresAt: string;
    status: BatchStatus;
}

export interface ProductStock {
    product: string;
    totalQuantity: number;
    batches: StockBatch[];
}

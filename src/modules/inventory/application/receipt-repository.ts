import type { Receipt } from '@/modules/inventory/domain/receipt';

export interface ReceiptRepository {
    save(receipt: Receipt): Promise<Receipt>;
    findAll(): Promise<Receipt[]>;
    findByProduct(product: string): Promise<Receipt[]>;
}

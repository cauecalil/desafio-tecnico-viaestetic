import type { ReceiptRepository } from '@/modules/inventory/application/receipt-repository';
import type { Receipt } from '@/modules/inventory/domain/receipt';

export class InMemoryReceiptRepository implements ReceiptRepository {
    private readonly receipts = new Map<string, Receipt>();

    async save(receipt: Receipt): Promise<Receipt> {
        this.receipts.set(receipt.id, receipt);
        return receipt;
    }

    async findAll(): Promise<Receipt[]> {
        return Array.from(this.receipts.values());
    }

    async findByProduct(product: string): Promise<Receipt[]> {
        return Array.from(this.receipts.values()).filter((receipt) => receipt.product === product);
    }
}

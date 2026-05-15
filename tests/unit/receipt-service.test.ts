import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReceiptService } from '@/modules/inventory/application/receipt-service';
import { InMemoryReceiptRepository } from '@/modules/inventory/infrastructure/in-memory-receipt-repository';

describe('ReceiptService', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-05-15T12:00:00.000Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should register a receipt with a future expiration date', async () => {
        const repository = new InMemoryReceiptRepository();
        const service = new ReceiptService(repository);

        const receipt = await service.register({
            product: 'Ácido Hialurônico 100ml',
            quantity: 50,
            batch: 'L2026-0042',
            expiresAt: '2026-06-01'
        });

        expect(receipt).toMatchObject({
            product: 'Ácido Hialurônico 100ml',
            quantity: 50,
            batch: 'L2026-0042',
            expiresAt: '2026-06-01',
            createdAt: '2026-05-15T12:00:00.000Z'
        });
        expect(receipt.id).toEqual(expect.any(String));
        await expect(repository.findAll()).resolves.toHaveLength(1);
    });

    it('should not register a receipt with a non-future expiration date', async () => {
        const service = new ReceiptService(new InMemoryReceiptRepository());

        await expect(
            service.register({
                product: 'Ácido Hialurônico 100ml',
                quantity: 50,
                batch: 'L2026-0042',
                expiresAt: '2026-05-15'
            })
        ).rejects.toThrow('validade deve ser uma data futura');
    });
});

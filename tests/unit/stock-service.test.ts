import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StockService } from '@/modules/inventory/application/stock-service';
import { TestReceiptRepository } from '../helpers/test-receipt-repository';

describe('StockService', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-05-15T12:00:00.000Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should group receipts by product and calculate batch status', async () => {
        const repository = new TestReceiptRepository();
        await repository.save({
            id: 'receipt-1',
            product: 'Ácido Hialurônico 100ml',
            quantity: 10,
            batch: 'L2026-0001',
            expiresAt: '2026-05-14',
            createdAt: '2026-05-01T10:00:00.000Z'
        });
        await repository.save({
            id: 'receipt-2',
            product: 'Ácido Hialurônico 100ml',
            quantity: 50,
            batch: 'L2026-0002',
            expiresAt: '2026-06-01',
            createdAt: '2026-05-01T10:00:00.000Z'
        });
        await repository.save({
            id: 'receipt-3',
            product: 'Toxina Botulínica 50U',
            quantity: 5,
            batch: 'L2026-0003',
            expiresAt: '2026-06-10',
            createdAt: '2026-05-01T10:00:00.000Z'
        });

        const service = new StockService(repository);

        await expect(service.listAll()).resolves.toEqual([
            {
                product: 'Ácido Hialurônico 100ml',
                totalQuantity: 60,
                batches: [
                    {
                        batch: 'L2026-0001',
                        quantity: 10,
                        expiresAt: '2026-05-14',
                        status: 'VENCIDO'
                    },
                    {
                        batch: 'L2026-0002',
                        quantity: 50,
                        expiresAt: '2026-06-01',
                        status: 'VALIDO'
                    }
                ]
            },
            {
                product: 'Toxina Botulínica 50U',
                totalQuantity: 5,
                batches: [
                    {
                        batch: 'L2026-0003',
                        quantity: 5,
                        expiresAt: '2026-06-10',
                        status: 'VALIDO'
                    }
                ]
            }
        ]);
    });

    it('should sum receipts from the same product batch and expiration date', async () => {
        const repository = new TestReceiptRepository();
        await repository.save({
            id: 'receipt-1',
            product: 'Ácido Hialurônico 100ml',
            quantity: 10,
            batch: 'L2026-0001',
            expiresAt: '2026-06-01',
            createdAt: '2026-05-01T10:00:00.000Z'
        });
        await repository.save({
            id: 'receipt-2',
            product: 'Ácido Hialurônico 100ml',
            quantity: 15,
            batch: 'L2026-0001',
            expiresAt: '2026-06-01',
            createdAt: '2026-05-01T10:00:00.000Z'
        });

        const service = new StockService(repository);

        await expect(service.listAll()).resolves.toEqual([
            {
                product: 'Ácido Hialurônico 100ml',
                totalQuantity: 25,
                batches: [
                    {
                        batch: 'L2026-0001',
                        quantity: 25,
                        expiresAt: '2026-06-01',
                        status: 'VALIDO'
                    }
                ]
            }
        ]);
    });
});

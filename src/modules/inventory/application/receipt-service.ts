import { randomUUID } from 'node:crypto';
import { BadRequestError } from '@/shared/errors/http-error';
import { isFutureIsoDate } from '@/shared/time/date-only';
import type { Receipt, RegisterReceiptInput } from '@/modules/inventory/domain/receipt';
import type { ReceiptRepository } from '@/modules/inventory/application/receipt-repository';

export class ReceiptService {
    constructor(private readonly receiptRepository: ReceiptRepository) {}

    async register(input: RegisterReceiptInput): Promise<Receipt> {
        const product = input.product.trim();
        const batch = input.batch.trim();

        if (!product) {
            throw new BadRequestError('produto é obrigatório');
        }

        if (!batch) {
            throw new BadRequestError('lote é obrigatório');
        }

        if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
            throw new BadRequestError('quantidade deve ser maior que 0');
        }

        if (!isFutureIsoDate(input.expiresAt)) {
            throw new BadRequestError('validade deve ser uma data futura');
        }

        const receipt: Receipt = {
            id: randomUUID(),
            product,
            quantity: input.quantity,
            batch,
            expiresAt: input.expiresAt,
            createdAt: new Date().toISOString()
        };

        return this.receiptRepository.save(receipt);
    }
}

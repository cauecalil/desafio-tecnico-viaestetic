import { z } from 'zod';
import { isFutureIsoDate, isIsoDateOnly } from '@/shared/time/date-only';

const requiredText = (field: string) =>
    z.string({ error: `${field} é obrigatório` }).trim().min(1, `${field} é obrigatório`);

export const registerReceiptSchema = z
    .object({
        produto: requiredText('produto'),
        quantidade: z
            .number({ error: 'quantidade é obrigatória' })
            .int('quantidade deve ser um número inteiro')
            .positive('quantidade deve ser maior que 0'),
        lote: requiredText('lote'),
        validade: requiredText('validade')
            .refine(isIsoDateOnly, 'validade deve estar no formato YYYY-MM-DD')
            .refine(isFutureIsoDate, 'validade deve ser uma data futura')
    })
    .strict();

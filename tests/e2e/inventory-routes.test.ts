import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '@/app';

describe('inventory routes', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-05-15T12:00:00.000Z'));
        app = await buildApp();
    });

    afterEach(async () => {
        await app.close();
        vi.useRealTimers();
    });

    it('should register a receipt and list grouped stock', async () => {
        const createResponse = await app.inject({
            method: 'POST',
            url: '/recebimentos',
            payload: {
                produto: 'Ácido Hialurônico 100ml',
                quantidade: 50,
                lote: 'L2026-0042',
                validade: '2026-06-01'
            }
        });

        expect(createResponse.statusCode).toBe(201);

        const stockResponse = await app.inject({
            method: 'GET',
            url: '/estoque'
        });

        expect(stockResponse.statusCode).toBe(200);
        expect(JSON.parse(stockResponse.body) as unknown).toEqual([
            {
                produto: 'Ácido Hialurônico 100ml',
                quantidadeTotal: 50,
                lotes: [
                    {
                        lote: 'L2026-0042',
                        quantidade: 50,
                        validade: '2026-06-01',
                        status: 'VALIDO'
                    }
                ]
            }
        ]);
    });

    it('should not accept an invalid quantity', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/recebimentos',
            payload: {
                produto: 'Ácido Hialurônico 100ml',
                quantidade: 0,
                lote: 'L2026-0042',
                validade: '2026-06-01'
            }
        });

        expect(response.statusCode).toBe(400);
        expect(JSON.parse(response.body) as unknown).toEqual({
            message: 'quantidade deve ser maior que 0'
        });
    });

    it('should return bad request for malformed JSON', async () => {
        const response = await app.inject({
            method: 'POST',
            url: '/recebimentos',
            headers: {
                'content-type': 'application/json'
            },
            payload: '{"produto":'
        });

        expect(response.statusCode).toBe(400);
        expect(JSON.parse(response.body) as unknown).toEqual({
            message: 'Body is not valid JSON but content-type is set to \'application/json\''
        });
    });

    it('should find stock for a registered product', async () => {
        await app.inject({
            method: 'POST',
            url: '/recebimentos',
            payload: {
                produto: 'Toxina Botulínica 50U',
                quantidade: 5,
                lote: 'L2026-0099',
                validade: '2026-06-10'
            }
        });

        const response = await app.inject({
            method: 'GET',
            url: `/estoque/${encodeURIComponent('Toxina Botulínica 50U')}`
        });

        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.body) as unknown).toEqual({
            produto: 'Toxina Botulínica 50U',
            quantidadeTotal: 5,
            lotes: [
                {
                    lote: 'L2026-0099',
                    quantidade: 5,
                    validade: '2026-06-10',
                    status: 'VALIDO'
                }
            ]
        });
    });

    it('should not find a product that does not exist', async () => {
        const response = await app.inject({
            method: 'GET',
            url: `/estoque/${encodeURIComponent('Produto Inexistente')}`
        });

        expect(response.statusCode).toBe(404);
        expect(JSON.parse(response.body) as unknown).toEqual({
            message: 'produto não encontrado'
        });
    });
});

import type { FastifyInstance } from 'fastify';
import { HttpError } from '@/shared/errors/http-error';

export function registerErrorHandler(app: FastifyInstance): void {
    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof HttpError) {
            return reply.status(error.statusCode).send({ message: error.message });
        }

        app.log.error(error);
        return reply.status(500).send({ message: 'erro interno do servidor' });
    });
}

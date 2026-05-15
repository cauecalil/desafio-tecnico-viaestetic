import type { FastifyInstance } from 'fastify';
import { HttpError } from '@/shared/errors/http-error';

interface StatusCodeError extends Error {
    statusCode?: number;
}

export function registerErrorHandler(app: FastifyInstance): void {
    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof HttpError) {
            return reply.status(error.statusCode).send({ message: error.message });
        }

        const statusError = error as StatusCodeError;
        const statusCode = statusError.statusCode;
        if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
            return reply.status(statusCode).send({ message: statusError.message });
        }

        app.log.error(error);
        return reply.status(500).send({ message: 'erro interno do servidor' });
    });
}

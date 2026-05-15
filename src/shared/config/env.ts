import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce
        .number({ error: 'PORT must be a number' })
        .int('PORT must be an integer')
        .min(1, 'PORT must be greater than 0')
        .max(65535, 'PORT must be lower than or equal to 65535')
        .default(3000),
    HOST: z.string().trim().min(1, 'HOST is required').default('0.0.0.0')
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(input: NodeJS.ProcessEnv): Env {
    const result = envSchema.safeParse(input);

    if (!result.success) {
        const message = result.error.issues
            .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
            .join('; ');

        throw new Error(`Invalid environment variables: ${message}`);
    }

    return result.data;
}

export const env = parseEnv(process.env);

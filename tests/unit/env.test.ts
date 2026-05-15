import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/shared/config/env';

describe('parseEnv', () => {
    it('uses defaults when environment variables are missing', () => {
        expect(parseEnv({})).toEqual({
            NODE_ENV: 'development',
            PORT: 3000,
            HOST: '0.0.0.0'
        });
    });

    it('coerces valid environment variables', () => {
        expect(
            parseEnv({
                NODE_ENV: 'production',
                PORT: '3333',
                HOST: '127.0.0.1'
            })
        ).toEqual({
            NODE_ENV: 'production',
            PORT: 3333,
            HOST: '127.0.0.1'
        });
    });

    it('throws a clear error when environment variables are invalid', () => {
        expect(() => parseEnv({ PORT: '70000' })).toThrow('Invalid environment variables');
    });
});

import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/shared/config/env';

describe('parseEnv', () => {
    it('should use defaults when environment variables are missing', () => {
        expect(parseEnv({})).toEqual({
            NODE_ENV: 'development',
            PORT: 3000,
            HOST: '0.0.0.0'
        });
    });

    it('should coerce valid environment variables', () => {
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

    it('should not accept invalid environment variables', () => {
        expect(() => parseEnv({ PORT: '70000' })).toThrow('Invalid environment variables');
    });
});

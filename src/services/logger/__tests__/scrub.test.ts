import { scrub } from '@/services/logger/utils/scrub';
import { BLOCKED_KEYS } from '@/services/logger/consts';
import { REGEX_MAP } from '@/services/logger/utils/regex';
import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';

const TYPE = TestType.Service;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: scrub`, () => {
    it('should return null and undefined unchanged', () => {
        expect(scrub(null)).toBeNull();
        expect(scrub(undefined)).toBeUndefined();
    });

    it('should return primitive values unchanged', () => {
        expect(scrub(123)).toBe(123);
        expect(scrub(true)).toBe(true);
        expect(scrub(false)).toBe(false);
        expect(scrub(0)).toBe(0);
        expect(scrub('')).toBe('');
    });

    it('should return safe strings unchanged', () => {
        const value = 'This is a safe message';

        expect(scrub(value)).toBe(value);
    });

    it('should redact strings matching sensitive patterns', () => {
        const regex = Object.values(REGEX_MAP)[0];

        const value = 'sensitive-value';

        jest.spyOn(regex, 'test').mockReturnValueOnce(true);

        expect(scrub(value)).toBe('[REDACTED]');

        jest.restoreAllMocks();
    });

    it('should redact properties containing blocked keys', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = {
            [blockedKey]: 'sensitive-value',
            safe: 'visible-value',
        };

        expect(scrub(value)).toEqual({
            [blockedKey]: '[REDACTED]',
            safe: 'visible-value',
        });
    });

    it('should match blocked keys case-insensitively', () => {
        const blockedKey = BLOCKED_KEYS[0].toUpperCase();

        const value = {
            [blockedKey]: 'sensitive-value',
        };

        expect(scrub(value)).toEqual({
            [blockedKey]: '[REDACTED]',
        });
    });

    it('should redact properties containing blocked key substrings', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const key = `user_${blockedKey}_value`;

        const value = {
            [key]: 'sensitive-value',
        };

        expect(scrub(value)).toEqual({
            [key]: '[REDACTED]',
        });
    });

    it('should preserve safe object properties', () => {
        const value = {
            name: 'foo',
            count: 5,
            enabled: true,
            active: false,
        };

        expect(scrub(value)).toEqual(value);
    });

    it('should recursively scrub nested objects', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = {
            user: {
                profile: {
                    [blockedKey]: 'sensitive-value',
                    name: 'foo',
                },
            },
        };

        expect(scrub(value)).toEqual({
            user: {
                profile: {
                    [blockedKey]: '[REDACTED]',
                    name: 'foo',
                },
            },
        });
    });

    it('should recursively scrub arrays', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = [
            {
                [blockedKey]: 'sensitive-value',
            },
            {
                safe: 'visible-value',
            },
        ];

        expect(scrub(value)).toEqual([
            {
                [blockedKey]: '[REDACTED]',
            },
            {
                safe: 'visible-value',
            },
        ]);
    });

    it('should scrub nested arrays and objects', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = {
            events: [
                {
                    metadata: {
                        [blockedKey]: 'sensitive-value',
                    },
                },
                {
                    metadata: {
                        safe: 'visible-value',
                    },
                },
            ],
        };

        expect(scrub(value)).toEqual({
            events: [
                {
                    metadata: {
                        [blockedKey]: '[REDACTED]',
                    },
                },
                {
                    metadata: {
                        safe: 'visible-value',
                    },
                },
            ],
        });
    });

    it('should preserve null values inside objects', () => {
        const value = {
            name: null,
            nested: {
                value: null,
            },
        };

        expect(scrub(value)).toEqual(value);
    });

    it('should preserve empty objects and arrays', () => {
        expect(scrub({})).toEqual({});
        expect(scrub([])).toEqual([]);
        expect(scrub({ items: [] })).toEqual({ items: [] });
    });

    it('should not mutate the original object', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = {
            nested: {
                [blockedKey]: 'sensitive-value',
                safe: 'visible-value',
            },
        };

        const result = scrub(value);

        expect(result).toEqual({
            nested: {
                [blockedKey]: '[REDACTED]',
                safe: 'visible-value',
            },
        });

        expect(value).toEqual({
            nested: {
                [blockedKey]: 'sensitive-value',
                safe: 'visible-value',
            },
        });

        expect(result).not.toBe(value);
        expect(result.nested).not.toBe(value.nested);
    });

    it('should not mutate the original array', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = [
            {
                [blockedKey]: 'sensitive-value',
            },
        ];

        const result = scrub(value);

        expect(result).toEqual([
            {
                [blockedKey]: '[REDACTED]',
            },
        ]);

        expect(value[0][blockedKey]).toBe('sensitive-value');
        expect(result).not.toBe(value);
    });

    it('should redact blocked properties regardless of their value type', () => {
        const blockedKey = BLOCKED_KEYS[0];

        const value = {
            [`${blockedKey}_string`]: 'secret',
            [`${blockedKey}_number`]: 123,
            [`${blockedKey}_object`]: {
                nested: 'secret',
            },
            [`${blockedKey}_array`]: [1, 2, 3],
            [`${blockedKey}_null`]: null,
        };

        expect(scrub(value)).toEqual({
            [`${blockedKey}_string`]: '[REDACTED]',
            [`${blockedKey}_number`]: '[REDACTED]',
            [`${blockedKey}_object`]: '[REDACTED]',
            [`${blockedKey}_array`]: '[REDACTED]',
            [`${blockedKey}_null`]: '[REDACTED]',
        });
    });
});

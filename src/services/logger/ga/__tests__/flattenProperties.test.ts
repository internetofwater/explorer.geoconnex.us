import { flattenProperties } from '@/services/logger/ga/utils/flattenProperties';
import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';

const TYPE = TestType.Service;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: flattenProperties`, () => {
    it('should preserve string properties', () => {
        const properties = {
            name: 'John',
            action: 'click',
        };

        expect(flattenProperties(properties)).toEqual(properties);
    });

    it('should preserve number properties', () => {
        const properties = {
            count: 10,
            price: 19.99,
            zero: 0,
            negative: -5,
        };

        expect(flattenProperties(properties)).toEqual(properties);
    });

    it('should preserve boolean properties', () => {
        const properties = {
            enabled: true,
            disabled: false,
        };

        expect(flattenProperties(properties)).toEqual(properties);
    });

    it('should stringify nested objects', () => {
        const properties = {
            user: {
                id: 123,
                role: 'admin',
            },
        };

        expect(flattenProperties(properties)).toEqual({
            user: '{"id":123,"role":"admin"}',
        });
    });

    it('should stringify arrays', () => {
        const properties = {
            tags: ['one', 'two', 'three'],
            counts: [1, 2, 3],
        };

        expect(flattenProperties(properties)).toEqual({
            tags: '["one","two","three"]',
            counts: '[1,2,3]',
        });
    });

    it('should stringify null values', () => {
        const properties = {
            value: null,
        };

        expect(flattenProperties(properties)).toEqual({
            value: 'null',
        });
    });

    it('should handle undefined values', () => {
        const properties = {
            value: undefined,
        };

        expect(flattenProperties(properties)).toEqual({
            value: 'undefined',
        });
    });

    it('should handle mixed property types', () => {
        const properties = {
            name: 'John',
            count: 5,
            enabled: true,
            metadata: {
                source: 'dashboard',
            },
            tags: ['analytics', 'event'],
            optional: null,
        };

        expect(flattenProperties(properties)).toEqual({
            name: 'John',
            count: 5,
            enabled: true,
            metadata: '{"source":"dashboard"}',
            tags: '["analytics","event"]',
            optional: 'null',
        });
    });

    it('should stringify deeply nested objects', () => {
        const properties = {
            metadata: {
                user: {
                    profile: {
                        role: 'admin',
                    },
                },
            },
        };

        expect(flattenProperties(properties)).toEqual({
            metadata: '{"user":{"profile":{"role":"admin"}}}',
        });
    });

    it('should stringify empty objects and arrays', () => {
        const properties = {
            object: {},
            array: [],
        };

        expect(flattenProperties(properties)).toEqual({
            object: '{}',
            array: '[]',
        });
    });

    it('should preserve empty strings', () => {
        const properties = {
            name: '',
        };

        expect(flattenProperties(properties)).toEqual({
            name: '',
        });
    });

    it('should handle an empty properties object', () => {
        expect(flattenProperties({})).toEqual({});
    });

    it('should not mutate the original properties', () => {
        const properties = {
            name: 'John',
            metadata: {
                role: 'admin',
            },
        };

        const result = flattenProperties(properties);

        expect(result).toEqual({
            name: 'John',
            metadata: '{"role":"admin"}',
        });

        expect(properties).toEqual({
            name: 'John',
            metadata: {
                role: 'admin',
            },
        });

        expect(result).not.toBe(properties);
    });

    it('should preserve property names', () => {
        const properties = {
            user_id: 123,
            'event-name': 'click',
            'custom.property': true,
        };

        expect(flattenProperties(properties)).toEqual(properties);
    });

    it('should preserve special numeric values', () => {
        const properties = {
            infinity: Infinity,
            negativeInfinity: -Infinity,
            notANumber: NaN,
        };

        const result = flattenProperties(properties);

        expect(result.infinity).toBe(Infinity);
        expect(result.negativeInfinity).toBe(-Infinity);
        expect(result.notANumber).toBeNaN();
    });

    it('should throw when serializing circular references', () => {
        const circular: Record<string, unknown> = {};

        circular.self = circular;

        expect(() =>
            flattenProperties({
                circular,
            })
        ).toThrow();
    });

    it('should throw when serializing BigInt values', () => {
        expect(() =>
            flattenProperties({
                value: BigInt(123),
            })
        ).toThrow(TypeError);
    });
});

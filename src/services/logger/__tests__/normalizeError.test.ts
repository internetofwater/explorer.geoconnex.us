import { HttpError } from '@/services/logger/utils/normalizeError/HttpError.class';
import { scrub } from '@/services/logger/utils/scrub';
import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { normalizeError } from '@/services/logger/utils/normalizeError/normalizeError';

jest.mock('@/services/logger/utils/scrub', () => ({
    scrub: jest.fn((value) => value),
}));

const TYPE = TestType.Service;

const LABEL = getTestTypeLabel(TYPE);

const mockScrub = jest.mocked(scrub);

describe(`${LABEL}: normalizeError`, () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should normalize a standard Error', () => {
        const error = new Error('Something went wrong');

        const result = normalizeError(error);

        expect(result).toEqual({
            name: 'Error',
            message: 'Something went wrong',
            stack: error.stack,
        });
    });

    it('should preserve the name of an Error', () => {
        const error = new TypeError('Invalid type');

        const result = normalizeError(error);

        expect(result).toEqual({
            name: 'TypeError',
            message: 'Invalid type',
            stack: error.stack,
        });
    });

    it('should preserve the stack trace of an Error', () => {
        const error = new Error('Something went wrong');

        error.stack = 'Error: Something went wrong\n    at test';

        const result = normalizeError(error);

        expect(result).toEqual({
            name: 'Error',
            message: 'Something went wrong',
            stack: error.stack,
        });
    });

    it('should handle an Error without a stack trace', () => {
        const error = new Error('Something went wrong');

        error.stack = undefined;

        expect(normalizeError(error)).toEqual({
            name: 'Error',
            message: 'Something went wrong',
            stack: undefined,
        });
    });

    it('should scrub the message of a standard Error', () => {
        const error = new Error('Sensitive information');

        mockScrub.mockReturnValueOnce('[REDACTED]');

        const result = normalizeError(error);

        expect(mockScrub).toHaveBeenCalledWith('Sensitive information');

        expect(result).toEqual({
            name: 'Error',
            message: '[REDACTED]',
            stack: error.stack,
        });
    });

    it('should only scrub the message of a standard Error', () => {
        const error = new Error('Sensitive information');

        error.stack = 'Sensitive stack trace';

        normalizeError(error);

        expect(mockScrub).toHaveBeenCalledTimes(1);
        expect(mockScrub).toHaveBeenCalledWith(error.message);
    });

    it('should normalize a string', () => {
        expect(normalizeError('Something went wrong')).toEqual({
            message: 'Something went wrong',
        });
    });

    it('should normalize a number', () => {
        expect(normalizeError(404)).toEqual({
            message: '404',
        });
    });

    it('should normalize a boolean', () => {
        expect(normalizeError(true)).toEqual({
            message: 'true',
        });

        expect(normalizeError(false)).toEqual({
            message: 'false',
        });
    });

    it('should normalize null and undefined', () => {
        expect(normalizeError(null)).toEqual({
            message: 'null',
        });

        expect(normalizeError(undefined)).toEqual({
            message: 'undefined',
        });
    });

    it('should normalize an object', () => {
        const error = {
            code: 500,
            message: 'Something went wrong',
        };

        expect(normalizeError(error)).toEqual({
            message: '[object Object]',
        });
    });

    it('should normalize an array', () => {
        expect(normalizeError(['error', 'failure'])).toEqual({
            message: 'error,failure',
        });
    });

    it('should normalize an empty string', () => {
        expect(normalizeError('')).toEqual({
            message: '',
        });
    });

    it('should not scrub non-Error values', () => {
        normalizeError('Sensitive information');

        expect(mockScrub).not.toHaveBeenCalled();
    });

    it('should not mutate the original Error', () => {
        const error = new Error('Sensitive information');

        const originalMessage = error.message;
        const originalStack = error.stack;

        mockScrub.mockReturnValueOnce('[REDACTED]');

        normalizeError(error);

        expect(error.message).toBe(originalMessage);
        expect(error.stack).toBe(originalStack);
    });

    it('should preserve custom Error names', () => {
        const error = new Error('Custom error');

        error.name = 'CustomServiceError';

        expect(normalizeError(error)).toEqual({
            name: 'CustomServiceError',
            message: 'Custom error',
            stack: error.stack,
        });
    });
});

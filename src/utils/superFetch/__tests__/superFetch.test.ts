import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { superFetch } from '@/utils/superFetch';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

global.fetch = jest.fn();
const mockFetch = fetch as jest.Mock;

describe(`${LABEL}: superFetch`, () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns parsed data', async () => {
        const response = {
            status: 200,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        const parse = jest.fn().mockResolvedValue({ value: 123 });

        const result = await superFetch({
            url: '/api',
            parse,
        });

        expect(fetch).toHaveBeenCalledWith('/api', undefined);
        expect(parse).toHaveBeenCalledWith(response);
        expect(result).toEqual({ value: 123 });
    });

    it('calls onSuccess before parsing', async () => {
        const response = {
            status: 200,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        const onSuccess = jest.fn();
        const parse = jest.fn().mockResolvedValue('data');

        await superFetch({
            url: '/api',
            parse,
            onSuccess,
        });

        expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    it('returns cached values without fetching', async () => {
        const cache = new Map();

        cache.set('test', 'cached');

        const result = await superFetch({
            url: '/api',
            cache,
            getKey: () => 'test',
            parse: jest.fn(),
        });

        expect(fetch).not.toHaveBeenCalled();
        expect(result).toBe('cached');
    });

    it('caches parsed values', async () => {
        const cache = new Map();

        const response = {
            status: 200,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        await superFetch({
            url: '/api',
            cache,
            getKey: () => 'key',
            parse: async () => 'value',
        });

        expect(cache.get('key')).toBe('value');
    });

    it('executes matching status handler', async () => {
        const response = {
            status: 404,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        const action = jest.fn();

        await superFetch({
            url: '/api',
            parse: jest.fn(),
            statusHandlers: {
                404: {
                    shouldTerminate: false,
                    action,
                },
            },
        });

        expect(action).toHaveBeenCalledWith(response);
    });

    it('terminates when status handler requests termination', async () => {
        const response = {
            status: 404,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        const parse = jest.fn();

        const result = await superFetch({
            url: '/api',
            parse,
            statusHandlers: {
                404: {
                    shouldTerminate: true,
                    action: jest.fn(),
                },
            },
        });

        expect(result).toBeUndefined();
        expect(parse).not.toHaveBeenCalled();
    });

    it('calls onCatch when fetch fails', async () => {
        const error = new Error('boom');

        mockFetch.mockRejectedValue(error);

        const onCatch = jest.fn();

        await expect(
            superFetch({
                url: '/api',
                parse: jest.fn(),
                onCatch,
            })
        ).rejects.toThrow('boom');

        expect(onCatch).toHaveBeenCalledWith(error);
    });

    it('returns undefined when rethrow is false', async () => {
        mockFetch.mockRejectedValue(new Error('boom'));

        const result = await superFetch({
            url: '/api',
            parse: jest.fn(),
            rethrow: false,
        });

        expect(result).toBeUndefined();
    });

    it('calls onFinally after success', async () => {
        const response = {
            status: 200,
            json: jest.fn(),
        } as unknown as Response;

        mockFetch.mockResolvedValue(response);

        const onFinally = jest.fn();

        await superFetch({
            url: '/api',
            parse: async () => 'ok',
            onFinally,
        });

        expect(onFinally).toHaveBeenCalledTimes(1);
    });

    it('calls onFinally after failure', async () => {
        mockFetch.mockRejectedValue(new Error('boom'));

        const onFinally = jest.fn();

        await expect(
            superFetch({
                url: '/api',
                parse: jest.fn(),
                onFinally,
            })
        ).rejects.toThrow();

        expect(onFinally).toHaveBeenCalledTimes(1);
    });
});

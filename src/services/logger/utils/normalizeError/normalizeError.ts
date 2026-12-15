import { scrub } from '@/services/logger/utils/scrub';
import { HttpError } from '@/services/logger/utils/normalizeError/HttpError.class';

export const normalizeError = (error: unknown) => {
    if (!(error instanceof Error)) {
        return {
            message: String(error),
        };
    }

    if (error instanceof HttpError) {
        return {
            type: 'HttpError',
            message: error.message,
            metadata: {
                status: error.status,
                path: error.path,
                requestId: error.requestId,
            },
        };
    }

    return {
        name: error.name,
        message: scrub(error.message),
        stack: error.stack,
    };
};

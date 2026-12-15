import { BLOCKED_KEYS } from '@/services/logger/consts';
import { REGEX_MAP } from '@/services/logger/utils/regex';

export function scrub<T>(value: T): T {
    if (!value) {
        return value;
    }

    if (Array.isArray(value)) {
        return value.map((item) => scrub(item) as T) as T;
    }

    if (typeof value === 'object') {
        const clone: Record<string, unknown> = {};

        for (const [key, val] of Object.entries(value)) {
            if (
                BLOCKED_KEYS.some((blocked) =>
                    key.toLowerCase().includes(blocked.toLowerCase())
                )
            ) {
                clone[key] = '[REDACTED]';
                continue;
            }

            clone[key] = scrub(val);
        }

        return clone as T;
    }

    if (typeof value === 'function') {
        return 'function' as T;
    }

    // Primitives
    if (typeof value === 'string') {
        for (const regex of Object.values(REGEX_MAP)) {
            if (regex.test(value)) {
                return '[REDACTED]' as T;
            }
        }

        return value;
    }

    return value as T;
}

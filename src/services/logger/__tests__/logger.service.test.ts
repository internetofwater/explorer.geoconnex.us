import { Logger } from '@/services/logger/logger.service';
import {
    IAnalyticsLogService,
    IErrorLogService,
    ILogService,
    TTelemetryContext,
} from '@/services/logger/types';
import { scrub } from '@/services/logger/utils/scrub';
import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';

jest.mock('@/services/logger/utils/scrub', () => ({
    scrub: jest.fn((value) => value),
}));

const TYPE = TestType.Service;

const LABEL = getTestTypeLabel(TYPE);

const mockScrub = jest.mocked(scrub);

describe(`${LABEL}: Logger`, () => {
    const createProvider = (): jest.Mocked<ILogService> =>
        ({
            consent: jest.fn(),
            identify: jest.fn(),
            setContext: jest.fn(),
            clearContext: jest.fn(),
            clearUser: jest.fn(),
        }) as jest.Mocked<ILogService>;

    const createErrorProvider = (): jest.Mocked<IErrorLogService> =>
        ({
            ...createProvider(),
            error: jest.fn(),
        }) as jest.Mocked<IErrorLogService>;

    const createAnalyticsProvider = (): jest.Mocked<IAnalyticsLogService> =>
        ({
            ...createProvider(),
            event: jest.fn(),
            pageView: jest.fn(),
        }) as jest.Mocked<IAnalyticsLogService>;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('consent', () => {
        it('should forward consent options to all providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            const options = {
                analytics: true,
                errors: false,
            };

            logger.consent(options);

            expect(errorProvider.consent).toHaveBeenCalledWith(options);
            expect(analyticsProvider.consent).toHaveBeenCalledWith(options);
        });

        it('should forward undefined when no consent options are provided', () => {
            const provider = createProvider();

            const logger = new Logger([provider]);

            logger.consent();

            expect(provider.consent).toHaveBeenCalledWith(undefined);
        });
    });

    describe('error', () => {
        it('should forward errors to error providers', () => {
            const provider = createErrorProvider();

            const logger = new Logger([provider]);

            const error = new Error('Something went wrong');

            logger.error(error);

            expect(provider.error).toHaveBeenCalledWith(error, undefined);
        });

        it('should forward error context', () => {
            const provider = createErrorProvider();

            const logger = new Logger([provider]);

            const error = new Error('Something went wrong');

            const context = {
                source: 'test',
            } as TTelemetryContext;

            logger.error(error, context);

            expect(provider.error).toHaveBeenCalledWith(error, context);
        });

        it('should forward errors to multiple error providers', () => {
            const first = createErrorProvider();
            const second = createErrorProvider();

            const logger = new Logger([first, second]);

            const error = new Error('Something went wrong');

            logger.error(error);

            expect(first.error).toHaveBeenCalledTimes(1);
            expect(second.error).toHaveBeenCalledTimes(1);

            expect(first.error).toHaveBeenCalledWith(error, undefined);
            expect(second.error).toHaveBeenCalledWith(error, undefined);
        });

        it('should not forward errors to analytics-only providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            const error = new Error('Something went wrong');

            logger.error(error);

            expect(errorProvider.error).toHaveBeenCalledTimes(1);
            expect(analyticsProvider.event).not.toHaveBeenCalled();
            expect(analyticsProvider.pageView).not.toHaveBeenCalled();
        });

        it('should accept unknown error values', () => {
            const provider = createErrorProvider();

            const logger = new Logger([provider]);

            logger.error('Something went wrong');

            expect(provider.error).toHaveBeenCalledWith(
                'Something went wrong',
                undefined
            );
        });
    });

    describe('event', () => {
        it('should forward events to analytics providers', () => {
            const provider = createAnalyticsProvider();

            const logger = new Logger([provider]);

            logger.event('button_click');

            expect(provider.event).toHaveBeenCalledWith(
                'button_click',
                undefined
            );
        });

        it('should scrub event properties before forwarding', () => {
            const provider = createAnalyticsProvider();

            const logger = new Logger([provider]);

            const properties = {
                button: 'submit',
                page: '/dashboard',
            };

            const scrubbed = {
                button: '[REDACTED]',
                page: '/dashboard',
            };

            mockScrub.mockReturnValueOnce(scrubbed);

            logger.event('button_click', properties);

            expect(mockScrub).toHaveBeenCalledWith(properties);

            expect(provider.event).toHaveBeenCalledWith(
                'button_click',
                scrubbed
            );
        });

        it('should forward events to multiple analytics providers', () => {
            const first = createAnalyticsProvider();
            const second = createAnalyticsProvider();

            const logger = new Logger([first, second]);

            const properties = {
                action: 'click',
            };

            logger.event('button_click', properties);

            expect(first.event).toHaveBeenCalledWith(
                'button_click',
                properties
            );

            expect(second.event).toHaveBeenCalledWith(
                'button_click',
                properties
            );

            expect(first.event).toHaveBeenCalledTimes(1);
            expect(second.event).toHaveBeenCalledTimes(1);
        });

        it('should not forward events to error-only providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            logger.event('button_click');

            expect(analyticsProvider.event).toHaveBeenCalledTimes(1);
            expect(errorProvider.error).not.toHaveBeenCalled();
        });

        it('should scrub properties separately for each analytics provider', () => {
            const first = createAnalyticsProvider();
            const second = createAnalyticsProvider();

            const logger = new Logger([first, second]);

            const properties = {
                action: 'click',
            };

            logger.event('button_click', properties);

            expect(mockScrub).toHaveBeenCalledTimes(2);
            expect(mockScrub).toHaveBeenNthCalledWith(1, properties);
            expect(mockScrub).toHaveBeenNthCalledWith(2, properties);
        });

        it('should scrub undefined properties', () => {
            const provider = createAnalyticsProvider();

            const logger = new Logger([provider]);

            logger.event('button_click');

            expect(mockScrub).toHaveBeenCalledWith(undefined);
        });
    });

    describe('pageView', () => {
        it('should forward page views to analytics providers', () => {
            const provider = createAnalyticsProvider();

            const logger = new Logger([provider]);

            logger.pageView('/dashboard', 'Dashboard');

            expect(provider.pageView).toHaveBeenCalledWith(
                '/dashboard',
                'Dashboard'
            );
        });

        it('should support page views without a title', () => {
            const provider = createAnalyticsProvider();

            const logger = new Logger([provider]);

            logger.pageView('/dashboard');

            expect(provider.pageView).toHaveBeenCalledWith(
                '/dashboard',
                undefined
            );
        });

        it('should forward page views to multiple analytics providers', () => {
            const first = createAnalyticsProvider();
            const second = createAnalyticsProvider();

            const logger = new Logger([first, second]);

            logger.pageView('/dashboard', 'Dashboard');

            expect(first.pageView).toHaveBeenCalledWith(
                '/dashboard',
                'Dashboard'
            );

            expect(second.pageView).toHaveBeenCalledWith(
                '/dashboard',
                'Dashboard'
            );
        });

        it('should not forward page views to error-only providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            logger.pageView('/dashboard');

            expect(analyticsProvider.pageView).toHaveBeenCalledTimes(1);
            expect(errorProvider.error).not.toHaveBeenCalled();
        });
    });

    describe('identify', () => {
        it('should identify users across all providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            logger.identify('user-123');

            expect(errorProvider.identify).toHaveBeenCalledWith('user-123');
            expect(analyticsProvider.identify).toHaveBeenCalledWith('user-123');
        });
    });

    describe('setContext', () => {
        it('should set context across all providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            const context = {
                source: 'dashboard',
            } as TTelemetryContext;

            logger.setContext(context);

            expect(errorProvider.setContext).toHaveBeenCalledWith(context);
            expect(analyticsProvider.setContext).toHaveBeenCalledWith(context);
        });
    });

    describe('clearContext', () => {
        it('should clear context across all providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            logger.clearContext();

            expect(errorProvider.clearContext).toHaveBeenCalledTimes(1);
            expect(analyticsProvider.clearContext).toHaveBeenCalledTimes(1);
        });
    });

    describe('clearUser', () => {
        it('should clear users across all providers', () => {
            const errorProvider = createErrorProvider();
            const analyticsProvider = createAnalyticsProvider();

            const logger = new Logger([errorProvider, analyticsProvider]);

            logger.clearUser();

            expect(errorProvider.clearUser).toHaveBeenCalledTimes(1);
            expect(analyticsProvider.clearUser).toHaveBeenCalledTimes(1);
        });
    });

    describe('provider routing', () => {
        it('should support providers implementing both interfaces', () => {
            const provider = {
                ...createProvider(),
                error: jest.fn(),
                event: jest.fn(),
                pageView: jest.fn(),
            };

            const logger = new Logger([provider]);

            const error = new Error('Something went wrong');

            logger.error(error);
            logger.event('button_click');
            logger.pageView('/dashboard');

            expect(provider.error).toHaveBeenCalledWith(error, undefined);
            expect(provider.event).toHaveBeenCalledWith(
                'button_click',
                undefined
            );
            expect(provider.pageView).toHaveBeenCalledWith(
                '/dashboard',
                undefined
            );
        });

        it('should not route errors or analytics events to base providers', () => {
            const provider = createProvider();

            const logger = new Logger([provider]);

            expect(() => logger.error(new Error('Test'))).not.toThrow();
            expect(() => logger.event('test')).not.toThrow();
            expect(() => logger.pageView('/test')).not.toThrow();
        });

        it('should handle an empty provider array', () => {
            const logger = new Logger([]);

            const context = {
                source: 'test',
            } as TTelemetryContext;

            expect(() => {
                logger.consent();
                logger.error(new Error('Test'));
                logger.event('test');
                logger.pageView('/test');
                logger.identify('user-123');
                logger.setContext(context);
                logger.clearContext();
                logger.clearUser();
            }).not.toThrow();

            expect(mockScrub).not.toHaveBeenCalled();
        });
    });
});

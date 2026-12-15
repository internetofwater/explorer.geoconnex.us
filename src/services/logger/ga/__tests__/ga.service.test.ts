import ReactGA from 'react-ga4';
import { TTelemetryContext } from '@/services/logger/types';
import { flattenProperties } from '@/services/logger/ga/utils/flattenProperties';
import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { GoogleAnalyticsProvider } from '@/services/logger/ga/ga.service';

jest.mock('react-ga4', () => ({
    __esModule: true,
    default: {
        initialize: jest.fn(),
        gtag: jest.fn(),
        event: jest.fn(),
        set: jest.fn(),
        send: jest.fn(),
    },
}));

jest.mock('@/services/logger/ga/utils/flattenProperties', () => ({
    flattenProperties: jest.fn(
        (value) => value as Record<string, string | number | boolean>
    ),
}));

const TYPE = TestType.Service;

const LABEL = getTestTypeLabel(TYPE);

const mockFlattenProperties = jest.mocked(flattenProperties);

describe(`${LABEL}: GoogleAnalyticsProvider`, () => {
    const originalGaId = process.env.NEXT_PUBLIC_GA_ID;

    const DEBUG = process.env.NEXT_PUBLIC_APP_ENV === 'production';

    beforeEach(() => {
        jest.clearAllMocks();

        process.env.NEXT_PUBLIC_GA_ID = 'G-TEST123456';

        mockFlattenProperties.mockImplementation(
            (value) => value as Record<string, string | number | boolean>
        );
    });

    afterAll(() => {
        if (originalGaId === undefined) {
            delete process.env.NEXT_PUBLIC_GA_ID;
        } else {
            process.env.NEXT_PUBLIC_GA_ID = originalGaId;
        }
    });

    describe('constructor', () => {
        it('should initialize Google Analytics with the measurement ID', () => {
            new GoogleAnalyticsProvider();

            expect(ReactGA.initialize).toHaveBeenCalledWith('G-TEST123456', {
                gaOptions: {
                    debug_mode: DEBUG,
                },
                gtagOptions: {
                    debug_mode: DEBUG,
                },
            });
        });

        it('should deny consent by default', () => {
            new GoogleAnalyticsProvider();

            expect(ReactGA.gtag).toHaveBeenCalledWith('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
            });
        });

        it('should warn when no measurement ID is provided', () => {
            delete process.env.NEXT_PUBLIC_GA_ID;

            const warn = jest.spyOn(console, 'warn').mockImplementation();

            new GoogleAnalyticsProvider();

            expect(warn).toHaveBeenCalledWith(
                'No Google Analytics Measurement Id Provided.'
            );

            expect(ReactGA.initialize).not.toHaveBeenCalled();
            expect(ReactGA.gtag).not.toHaveBeenCalled();

            warn.mockRestore();
        });
    });

    describe('consent', () => {
        it('should grant analytics consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            expect(ReactGA.gtag).toHaveBeenCalledWith('consent', 'default', {
                analytics_storage: 'granted',
                wait_for_update: 500,
            });
        });

        it('should only grant consent once', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();
            provider.consent();
            provider.consent();

            expect(ReactGA.gtag).toHaveBeenCalledTimes(2);
        });
    });

    describe('event', () => {
        it('should not send events before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.event('button_click', {
                button: 'submit',
            });

            expect(ReactGA.event).not.toHaveBeenCalled();
            expect(mockFlattenProperties).not.toHaveBeenCalled();
        });

        it('should send events after consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                debug_mode: DEBUG,
            });
        });

        it('should flatten event properties', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            const properties = {
                user: {
                    role: 'admin',
                },
            };

            const flattened = {
                user_role: 'admin',
            };

            mockFlattenProperties.mockReturnValueOnce(flattened);

            provider.event('button_click', properties);

            expect(mockFlattenProperties).toHaveBeenCalledWith(properties);

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                user_role: 'admin',
                debug_mode: DEBUG,
            });
        });

        it('should not flatten undefined properties', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.event('button_click');

            expect(mockFlattenProperties).not.toHaveBeenCalled();
        });

        it('should include stored context in events', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            const context = {
                tenantId: 'tenant-123',
            } as TTelemetryContext;

            provider.setContext(context);

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                tenantId: 'tenant-123',
                debug_mode: DEBUG,
            });
        });

        it('should include event-specific context', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            const context = {
                source: 'dashboard',
            } as TTelemetryContext;

            provider.event('button_click', undefined, context);

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                source: 'dashboard',
                debug_mode: DEBUG,
            });
        });

        it('should allow event context to override stored context', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                source: 'application',
            } as TTelemetryContext);

            provider.event('button_click', undefined, {
                source: 'dashboard',
            } as TTelemetryContext);

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                source: 'dashboard',
                debug_mode: DEBUG,
            });
        });

        it('should allow event properties to override context', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                source: 'application',
            } as TTelemetryContext);

            provider.event('button_click', {
                source: 'button',
            });

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                source: 'button',
                debug_mode: DEBUG,
            });
        });
    });

    describe('identify', () => {
        it('should not identify users before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.identify('user-123');

            expect(ReactGA.set).not.toHaveBeenCalled();
        });

        it('should identify users after consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.identify('user-123');

            expect(ReactGA.set).toHaveBeenCalledWith({
                user_id: 'user-123',
            });
        });
    });

    describe('setContext', () => {
        it('should not set context before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.setContext({
                source: 'dashboard',
            } as TTelemetryContext);

            expect(ReactGA.set).not.toHaveBeenCalled();
        });

        it('should forward context to Google Analytics', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            const context = {
                source: 'dashboard',
            } as TTelemetryContext;

            provider.setContext(context);

            expect(ReactGA.set).toHaveBeenCalledWith(context);
        });

        it('should merge context across multiple calls', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                tenantId: 'tenant-123',
            } as TTelemetryContext);

            provider.setContext({
                source: 'dashboard',
            } as TTelemetryContext);

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                tenantId: 'tenant-123',
                source: 'dashboard',
                debug_mode: DEBUG,
            });
        });

        it('should overwrite existing context properties', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                source: 'application',
            } as TTelemetryContext);

            provider.setContext({
                source: 'dashboard',
            } as TTelemetryContext);

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                source: 'dashboard',
                debug_mode: DEBUG,
            });
        });
    });

    describe('pageView', () => {
        it('should not send page views before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.pageView('/dashboard', 'Dashboard');

            expect(ReactGA.send).not.toHaveBeenCalled();
        });

        it('should send page views after consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.pageView('/dashboard', 'Dashboard');

            expect(ReactGA.send).toHaveBeenCalledWith({
                hitType: 'pageview',
                page: '/dashboard',
                title: 'Dashboard',
            });
        });

        it('should support page views without a title', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.pageView('/dashboard');

            expect(ReactGA.send).toHaveBeenCalledWith({
                hitType: 'pageview',
                page: '/dashboard',
                title: undefined,
            });
        });
    });

    describe('clearContext', () => {
        it('should not clear context before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.clearContext();

            expect(ReactGA.set).not.toHaveBeenCalled();
        });

        it('should clear stored context', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                tenantId: 'tenant-123',
            } as TTelemetryContext);

            provider.clearContext();

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                debug_mode: DEBUG,
            });
        });

        it('should allow setting context after clearing it', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.setContext({
                source: 'application',
            } as TTelemetryContext);

            provider.clearContext();

            provider.setContext({
                source: 'dashboard',
            } as TTelemetryContext);

            provider.event('button_click');

            expect(ReactGA.event).toHaveBeenCalledWith('button_click', {
                source: 'dashboard',
                debug_mode: DEBUG,
            });
        });
    });

    describe('clearUser', () => {
        it('should not clear users before consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.clearUser();

            expect(ReactGA.set).not.toHaveBeenCalled();
        });

        it('should clear user identification after consent', () => {
            const provider = new GoogleAnalyticsProvider();

            provider.consent();

            provider.clearUser();

            expect(ReactGA.set).toHaveBeenCalledWith({
                user_id: '',
                sessionId: '',
            });
        });
    });
});

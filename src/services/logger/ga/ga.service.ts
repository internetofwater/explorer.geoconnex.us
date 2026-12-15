import ReactGA from 'react-ga4';
import { ILogProvider, TTelemetryContext } from '@/services/logger/types';
import { flattenProperties } from '@/services/logger/ga/utils/flattenProperties';

const DEBUG = process?.env?.NEXT_PUBLIC_APP_ENV === 'production';

export class GoogleAnalyticsProvider implements ILogProvider {
    private context: Partial<TTelemetryContext> = {};

    private initialized = false;

    constructor() {
        if (!process?.env?.NEXT_PUBLIC_GA_ID) {
            console.warn('No Google Analytics Measurement Id Provided.');
            return;
        }

        ReactGA.initialize(process.env.NEXT_PUBLIC_GA_ID, {
            gaOptions: {
                debug_mode: DEBUG,
            },
            gtagOptions: {
                debug_mode: DEBUG,
            },
        });

        ReactGA.gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied', // As of right now, this is all we use
        });
    }

    consent() {
        if (this.initialized) {
            return;
        }

        ReactGA.gtag('consent', 'default', {
            analytics_storage: 'granted',
            wait_for_update: 500,
        });

        this.initialized = true;
    }

    event(
        name: string,
        properties?: Record<string, unknown>,
        context?: TTelemetryContext
    ): void {
        if (!this.initialized) {
            return;
        }

        const flat = properties ? flattenProperties(properties) : properties;
        ReactGA.event(name, {
            ...this.context,
            ...context,
            ...flat,
            debug_mode: DEBUG,
        });
    }

    identify(userId: string): void {
        if (!this.initialized) {
            return;
        }

        ReactGA.set({
            user_id: userId,
        });
    }

    setContext(context: Partial<TTelemetryContext>): void {
        if (!this.initialized) {
            return;
        }

        this.context = {
            ...this.context,
            ...context,
        };

        ReactGA.set(context);
    }

    pageView(path: string, title?: string): void {
        if (!this.initialized) {
            return;
        }

        ReactGA.send({
            hitType: 'pageview',
            page: path,
            title,
        });
    }

    clearContext(): void {
        if (!this.initialized) {
            return;
        }

        this.context = {};
    }

    clearUser(): void {
        if (!this.initialized) {
            return;
        }

        ReactGA.set({
            user_id: '',
            sessionId: '',
        });
    }
}

import {
    IAnalyticsLogService,
    IErrorLogService,
    ILogService,
    TTelemetryContext,
} from '@/services/logger/types';
import { scrub } from '@/services/logger/utils/scrub';

export class Logger {
    constructor(private readonly providers: ILogService[]) {}

    consent(options?: unknown) {
        for (const provider of this.providers) {
            provider.consent(options);
        }
    }

    private get errorProviders(): IErrorLogService[] {
        return this.providers.filter(
            (provider: ILogService): provider is IErrorLogService =>
                Boolean(
                    provider &&
                    typeof provider === 'object' &&
                    'error' in provider
                )
        );
    }

    private get analyticsProviders(): IAnalyticsLogService[] {
        return this.providers.filter(
            (provider: ILogService): provider is IAnalyticsLogService =>
                Boolean(
                    provider &&
                    typeof provider === 'object' &&
                    'event' in provider
                )
        );
    }

    error(error: unknown, context?: TTelemetryContext): void {
        for (const provider of this.errorProviders) {
            provider.error(error, context);
        }
    }

    event(name: string, properties?: Record<string, unknown>): void {
        for (const provider of this.analyticsProviders) {
            provider.event(name, scrub(properties));
        }
    }

    pageView(path: string, title?: string): void {
        for (const provider of this.analyticsProviders) {
            provider.pageView(path, title);
        }
    }

    identify(userId: string): void {
        for (const provider of this.providers) {
            provider.identify(userId);
        }
    }

    setContext(context: TTelemetryContext): void {
        for (const provider of this.providers) {
            provider.setContext(context);
        }
    }

    clearContext(): void {
        for (const provider of this.providers) {
            provider.clearContext();
        }
    }

    clearUser(): void {
        for (const provider of this.providers) {
            provider.clearUser();
        }
    }
}

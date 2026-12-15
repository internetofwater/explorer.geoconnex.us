export type TTelemetryContext = {
    tenantId?: string;
    userId?: string;
    sessionId?: string;
    route?: string;
    module?: string;

    [key: string]: unknown;
};

export interface ILogService {
    consent(options: unknown): void;

    setContext(context: TTelemetryContext): void;

    identify(userId: string): void;

    clearContext(): void;

    clearUser(): void;
}

export interface IErrorLogService extends ILogService {
    error(error: unknown, context?: TTelemetryContext): void;
}

export interface IAnalyticsLogService extends ILogService {
    event(name: string, properties?: Record<string, unknown>): void;

    pageView(path: string, title?: string): void;
}

export type TTelemetryEnvelope = {
    timestamp: string;

    tenantId?: string;

    userId?: string;

    level: 'debug' | 'info' | 'warn' | 'error';

    type: string;

    message: string;

    metadata?: Record<string, unknown>;

    stack?: string;
};

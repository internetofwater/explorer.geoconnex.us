// import * as Sentry from '@sentry/nextjs';
// import { ILogProvider } from '../types';

// export class SentryProvider implements ILogProvider {
//     private context: Record<string, unknown> = {};

//     error(error: unknown, context?: Record<string, unknown>): void {
//         Sentry.withScope((scope) => {
//             const mergedContext = {
//                 ...this.context,
//                 ...context,
//             };

//             scope.setContext('telemetry', mergedContext);

//             if (error instanceof Error) {
//                 Sentry.captureException(error);
//             } else {
//                 Sentry.captureException(new Error(String(error)));
//             }
//         });
//     }

//     event(name: string, properties?: Record<string, unknown>): void {
//         Sentry.addBreadcrumb({
//             category: 'telemetry.event',
//             level: 'info',
//             message: name,
//             data: {
//                 ...this.context,
//                 ...properties,
//             },
//         });
//     }

//     identify(userId: string, traits?: Record<string, unknown>): void {
//         Sentry.setUser({
//             id: userId,
//             ...traits,
//         });
//     }

//     setContext(context: Record<string, unknown>): void {
//         this.context = {
//             ...this.context,
//             ...context,
//         };

//         Object.entries(context).forEach(([key, value]) => {
//             Sentry.setTag(key, String(value));
//         });
//     }

//     async span<T>(name: string, callback: () => Promise<T>): Promise<T> {
//         return Sentry.startSpan(
//             {
//                 name,
//                 op: 'telemetry',
//             },
//             callback
//         );
//     }
// }

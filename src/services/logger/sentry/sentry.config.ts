// import * as Sentry from '@sentry/nextjs';
// import { scrub } from '../utils/scrub';

// Sentry.init({
//     dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

//     tracesSampleRate: 1,

//     replaysSessionSampleRate: 0.1,
//     replaysOnErrorSampleRate: 1,

//     beforeSend(event) {
//         // scrub PII here
//         const scubbed = scrub(event);

//         return scubbed;
//     },
// });

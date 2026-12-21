import * as Sentry from '@sentry/nextjs';

import { sentryOptions } from '@/lib/sentry-options';

// Server-side SDK, for both the Node and the edge runtime.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' || process.env.NEXT_RUNTIME === 'edge') {
    Sentry.init(sentryOptions);
  }
}

// Errors thrown while rendering server components, route handlers and server actions.
export const onRequestError = Sentry.captureRequestError;

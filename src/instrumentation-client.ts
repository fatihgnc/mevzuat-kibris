import * as Sentry from '@sentry/nextjs';

import { sentryOptions } from '@/lib/sentry-options';

// Browser SDK. Loaded by Next before the app hydrates.
Sentry.init({
  ...sentryOptions,
  // Noise from browser extensions and third-party scripts, not from our code.
  denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-(web-)?extension:\/\//],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

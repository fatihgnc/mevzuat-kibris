/**
 * Options shared by the browser, Node and edge Sentry SDKs.
 *
 * With no DSN set (forks, CI) Sentry.init is a no-op, so nothing is sent and
 * nothing breaks. `next dev` never sends either, even with a DSN in .env.local:
 * local errors, such as a missing test database, only bury the live ones.
 *
 * The DSN is public by design — it only allows sending events — so a NEXT_PUBLIC_
 * variable serves all three runtimes. It is inlined at build time for the browser
 * bundle: in Coolify it must be a build variable, not only a runtime one.
 *
 * Errors only: no performance tracing and no session replay. The site is a text
 * product that cares about bundle size, and the free plan's quota is for errors.
 * sendDefaultPii stays false so visitor IPs and cookies are not attached.
 */
export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: process.env.NODE_ENV === 'production',
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  sendDefaultPii: false,
  tracesSampleRate: 0,
} as const;

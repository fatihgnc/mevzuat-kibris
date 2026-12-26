import 'server-only';

const GRAPHQL_URL = 'https://api.cloudflare.com/client/v4/graphql';

/** Web Analytics is per account and may hold other sites, so the host is always filtered. */
const HOST = 'mevzuatkibris.com';

const QUERY = `query TopPaths($account: String!, $host: String!, $path: String!, $since: Time!, $until: Time!, $limit: Int!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      pages: rumPageloadEventsAdaptiveGroups(
        limit: $limit
        filter: { datetime_geq: $since, datetime_leq: $until, requestHost: $host, requestPath_like: $path }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestPath }
      }
    }
  }
}`;

export interface PageViewsRow {
  path: string;
  views: number;
}

interface GraphqlBody {
  data?: {
    viewer?: {
      accounts?: Array<{ pages: Array<{ count: number; dimensions: { requestPath: string } }> }>;
    };
  } | null;
  errors?: Array<{ message: string }> | null;
}

/** Pages under `pathPrefix`, most-viewed first, over the last `windowDays` days. */
export async function topPaths(
  pathPrefix: string,
  windowDays: number,
  limit: number,
): Promise<PageViewsRow[]> {
  const token = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) {
    throw new Error('CLOUDFLARE_ANALYTICS_TOKEN / CLOUDFLARE_ACCOUNT_ID tanımlı değil');
  }

  const until = new Date();
  const since = new Date(until.getTime() - windowDays * 24 * 60 * 60 * 1000);

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        account,
        host: HOST,
        path: pathPrefix + '%',
        since: since.toISOString(),
        until: until.toISOString(),
        limit,
      },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error('Cloudflare sorgusu reddedildi: ' + response.status + ' ' + (await response.text()));
  }

  // GraphQL reports a refused query (a token without the permission, say) with HTTP 200.
  const body = (await response.json()) as GraphqlBody;
  if (body.errors?.length) {
    throw new Error('Cloudflare sorgusu reddedildi: ' + body.errors.map((e) => e.message).join('; '));
  }

  const pages = body.data?.viewer?.accounts?.[0]?.pages;
  if (!pages) throw new Error('Cloudflare sorgusu hesap döndürmedi');

  return pages.map((row) => ({ path: row.dimensions.requestPath, views: row.count }));
}

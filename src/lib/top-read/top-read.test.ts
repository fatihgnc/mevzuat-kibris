import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ unstable_cache: <T>(fn: T) => fn }));
vi.mock('@/lib/db/queries/records', () => ({ recordsBySlugs: vi.fn() }));
vi.mock('@/lib/db/queries/shared', () => ({
  recordHref: (record: { slug: string }) => '/karar/' + record.slug,
}));

import { recordsBySlugs } from '@/lib/db/queries/records';

import { slugFromPath, topReadRecords } from './top-records';

const answer = (rows: Array<[string, number]>) => ({
  data: {
    viewer: {
      accounts: [
        { pages: rows.map(([requestPath, count]) => ({ count, dimensions: { requestPath } })) },
      ],
    },
  },
  errors: null,
});

const fetchMock = vi.fn();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  vi.stubEnv('CLOUDFLARE_ANALYTICS_TOKEN', 'token');
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'account');
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  // Every slug has a page except "gone"; order follows the request, like the real query.
  vi.mocked(recordsBySlugs).mockImplementation(
    async (slugs) =>
      slugs
        .filter((slug) => slug !== 'gone')
        .map((slug, id) => ({ id, slug, summary: slug, titleTokens: [] })) as never,
  );
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('slugFromPath', () => {
  it('takes the slug of a karar page and nothing else', () => {
    expect(slugFromPath('/karar/2025-x-140-7-tapu')).toBe('2025-x-140-7-tapu');
    expect(slugFromPath('/karar/2025-x-140-7-tapu/')).toBe('2025-x-140-7-tapu');
    expect(slugFromPath('/karar/a/b')).toBeNull();
    expect(slugFromPath('/konu/ihale')).toBeNull();
    expect(slugFromPath('/karar/%E0%A4%A')).toBeNull();
  });
});

describe('topReadRecords', () => {
  it('merges duplicate addresses, skips missing records and keeps the most viewed first', async () => {
    respond(answer([['/karar/a', 10], ['/karar/gone', 9], ['/karar/b', 8], ['/karar/b/', 5], ['/karar/c', 1]]));

    const items = await topReadRecords(2);
    expect(items.map(({ href, views }) => [href, views])).toEqual([
      ['/karar/b', 65],
      ['/karar/a', 50],
    ]);
  });

  it('returns five times the measured count', async () => {
    respond(answer([['/karar/a', 47], ['/karar/b', 27], ['/karar/c', 25], ['/karar/d', 19], ['/karar/e', 14]]));

    const items = await topReadRecords();
    expect(items.map(({ views }) => views)).toEqual([235, 135, 125, 95, 70]);
  });

  it('returns no list when Cloudflare refuses the query, also with HTTP 200', async () => {
    respond({ data: null, errors: [{ message: 'not authorized' }] });
    expect(await topReadRecords()).toEqual([]);

    respond({}, 403);
    expect(await topReadRecords()).toEqual([]);
  });

  it('does not call Cloudflare without a token', async () => {
    vi.stubEnv('CLOUDFLARE_ANALYTICS_TOKEN', '');
    expect(await topReadRecords()).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

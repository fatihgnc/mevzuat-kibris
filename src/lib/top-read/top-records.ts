import 'server-only';

import { unstable_cache } from 'next/cache';

import { recordsBySlugs } from '@/lib/db/queries/records';
import { recordHref } from '@/lib/db/queries/shared';

import { topPaths } from './client';
import { TOP_WINDOW_DAYS, type TopReadItem } from './shared';

const TTL_SECONDS = 60 * 60;

/** The returned `views` is the measured count times this, not the count itself. */
const VIEWS_MULTIPLIER = 5;

export function slugFromPath(path: string): string | null {
  try {
    return /^\/karar\/([^/]+)\/?$/.exec(decodeURIComponent(path))?.[1] ?? null;
  } catch {
    return null;
  }
}

/*
 * The cached function THROWS on any failure. unstable_cache never stores a
 * thrown error, so a missing env var at build time or a Cloudflare outage is
 * retried on the next render instead of pinning an empty card for an hour.
 * The public wrapper below turns the throw into "no card".
 */
const cachedTopRecords = unstable_cache(
  async (limit: number): Promise<TopReadItem[]> => {
    // Extra rows: a visited address may no longer have a page of its own.
    const rows = await topPaths('/karar/', TOP_WINDOW_DAYS, limit * 4);

    const viewsBySlug = new Map<string, number>();
    for (const { path, views } of rows) {
      const slug = slugFromPath(path);
      if (slug) viewsBySlug.set(slug, (viewsBySlug.get(slug) ?? 0) + views);
    }

    // Merging "/x" with "/x/" can change the order, so sort again.
    const slugs = [...viewsBySlug].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
    const records = await recordsBySlugs(slugs);
    return records.slice(0, limit).map((record) => ({
      id: record.id,
      href: recordHref(record),
      summary: record.summary,
      titleTokens: record.titleTokens,
      views: (viewsBySlug.get(record.slug) ?? 0) * VIEWS_MULTIPLIER,
    }));
  },
  ['top-read-records'],
  { revalidate: TTL_SECONDS },
);

/**
 * Most-viewed karar pages of the last week, from Cloudflare Web Analytics;
 * empty when Cloudflare is unreachable or the token is missing.
 *
 * The home page is prerendered, so a list missing at build time would stay
 * missing in the HTML until the next ISR regeneration. The card therefore
 * refetches from /api/top-records when it starts empty.
 */
export async function topReadRecords(limit = 5): Promise<TopReadItem[]> {
  try {
    return await cachedTopRecords(limit);
  } catch (error) {
    console.error('En çok okunanlar alınamadı', { message: String(error) });
    return [];
  }
}

import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const execute = vi.hoisted(() => vi.fn());
vi.mock('server-only', () => ({}));
vi.mock('@/lib/db/client', () => ({ db: { execute } }));

import { INDEXABLE_DOC_TYPES, INDEXABLE_TOPICS } from './indexable';
import {
  SITEMAP_ARCHIVE_CHUNKS,
  SITEMAP_CHUNK_COUNT,
  SITEMAP_LEGISLATION_CHUNK,
  archiveRecordEntries,
  entityEntries,
  issueEntries,
  recentRecordEntries,
} from './sitemap-chunks';

const paths = (entries: Array<{ url: string }>) => entries.map((e) => new URL(e.url).pathname);

beforeEach(() => execute.mockReset());

describe('sitemap chunks', () => {
  it('gives legislation id 4 and keeps the archive at id 5', () => {
    expect(SITEMAP_LEGISLATION_CHUNK).toBe(4);
    expect(SITEMAP_CHUNK_COUNT).toBe(5 + SITEMAP_ARCHIVE_CHUNKS);
  });

  it.each([
    ['recent', () => recentRecordEntries()],
    ['archive', () => archiveRecordEntries(0)],
  ])('asks only for indexable records in the %s chunk', async (_name, run) => {
    execute.mockResolvedValue([]);
    await run();
    const query = new PgDialect().sqlToQuery(execute.mock.calls[0]![0] as SQL);
    expect(query.sql).toMatch(/doc_type in \(/);
    expect(query.sql).toMatch(/rt\.topic in \(/);
    expect(query.params).toEqual(expect.arrayContaining([...INDEXABLE_DOC_TYPES, ...INDEXABLE_TOPICS]));
    expect(query.params).not.toContain('bakanlar_kurulu_karari');
  });

  it('leaves company pages out', async () => {
    execute.mockResolvedValue([
      { kind: 'company', slug: 'x-ltd', record_count: 9 },
      { kind: 'institution', slug: 'maliye', record_count: 9 },
      { kind: 'place', slug: 'alaykoy', record_count: 9 },
    ]);
    expect(paths(await entityEntries())).toEqual(['/kurum/maliye', '/yer/alaykoy']);
  });

  it('drops old issues but keeps every year page', async () => {
    const year = new Date().getFullYear();
    execute.mockResolvedValue(
      [year, year - 1, year - 2].map((y) => ({ year: y, number: 7, published_at: y + '-02-01' })),
    );
    expect(paths(await issueEntries())).toEqual([
      '/sayilar/' + year + '/7',
      '/sayilar/' + (year - 1) + '/7',
      '/sayilar/' + year,
      '/sayilar/' + (year - 1),
      '/sayilar/' + (year - 2),
    ]);
  });
});

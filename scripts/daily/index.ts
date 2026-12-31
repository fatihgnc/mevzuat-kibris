import type { DocType } from '../../src/lib/constants/doc-types';
import type { TopicSlug } from '../../src/lib/constants/topics';
import { isIssueIndexable, isRecordIndexable } from '../../src/lib/seo/indexable';
import { crawlYear } from '../crawl-archive';
import { processIssue } from '../parse-records';
import { submitIndexNow } from '../indexnow';
import { triggerRevalidate } from '../revalidate';
import { closeDb, finishRun, sql, startRun } from '../shared/db';
import { log, toErrorEntry } from '../shared/logger';
import { syncAuto as syncKhk } from '../khk-sync/sync';
import { flagForReview } from './flag-review';
import { notifyNewIssues } from './notify-new-issues';

/**
 * Daily ingest — runs the nine stages of spec 7.1 in order.
 *
 * The stages can also be run individually; this file ties them into a single
 * job for GitHub Actions. All of it is idempotent, so re-running does no harm.
 */

interface PendingIssue {
  id: string;
  year: number;
  number: number;
  published_at: string | Date;
  pdf_url: string;
  raw_index_html: string | null;
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

async function main() {
  const year = Number(process.argv[2]) || new Date().getFullYear();
  const runId = await startRun('daily', year);
  const errors: unknown[] = [];

  let issuesSeen = 0;
  let issuesNew = 0;
  let recordsNew = 0;
  let newIssueNumbers: number[] = [];

  const topics = new Set<string>();
  const entities = new Set<string>();
  const touchedRecordSlugs = new Set<string>();
  const issues: Array<{ year: number; number: number }> = [];
  const processedIssueIds: number[] = [];

  try {
    const crawl = await crawlYear(year);
    issuesSeen = crawl.seen;
    issuesNew = crawl.inserted;
    newIssueNumbers = crawl.insertedNumbers;
    for (const issue of crawl.unresolved) {
      const message = 'Sayının tarihi okunamadı, sayı eklenmedi: ' + issue.rawDate;
      errors.push(toErrorEntry('crawl-date', message, { year, number: issue.number }));
    }

    /*
     * Unprocessed issues and the retry queue (spec 7.2) together. Retrying stops
     * after 3 attempts; trying to download the same broken PDF forever costs
     * both runner minutes and load on the source site.
     */
    const pending = await sql<PendingIssue[]>`
      select id, year, number, published_at, pdf_url, raw_index_html
        from issues
       where year = ${year}
         and (
           text_status = 'pending'
           or (text_status in ('failed','needs_review') and retry_count < 3
               and updated_at < now() - interval '30 days')
         )
       order by published_at desc
       limit 40
    `;

    log.info('işlenecek sayı', { count: pending.length, year });

    for (const issue of pending) {
      try {
        const result = await processIssue({
          id: Number(issue.id),
          year: issue.year,
          number: issue.number,
          publishedAt: toIso(issue.published_at),
          pdfUrl: issue.pdf_url,
          rawIndexHtml: issue.raw_index_html,
        });

        recordsNew += result.recordsWritten;
        for (const topic of result.topics) topics.add(topic);
        for (const entity of result.entities) entities.add(entity);
        for (const slug of result.correctedSlugs) touchedRecordSlugs.add(slug);
        for (const slug of result.writtenSlugs) touchedRecordSlugs.add(slug);
        issues.push({ year: issue.year, number: issue.number });
        processedIssueIds.push(Number(issue.id));
      } catch (error) {
        log.error('sayı işlenemedi', {
          year: issue.year,
          number: issue.number,
          message: String(error),
        });
        errors.push(toErrorEntry('process-issue', error, { year: issue.year, number: issue.number }));
      }
    }

    /*
     * Automated half of the verify-issue skill's Step 1 (see SKILL.md) — flags
     * records matching a known ingest gap class for a later human pass. Never
     * writes body content, so it's safe to run unattended on every issue this
     * run touched.
     */
    const flagged = await flagForReview(processedIssueIds);
    if (flagged > 0) log.info('gözden geçirme için işaretlenen kayıt sayısı', { flagged });

    /*
     * Vacancy circulars straight from khk.gov.ct.tr (migration 0026). A separate
     * stage with its own failure handling: the gazette ingest above must not be
     * lost because the commission's site is down or changed its markup. Set
     * KHK_SYNC=off to skip it.
     */
    if (process.env.KHK_SYNC !== 'off') {
      try {
        const khk = await syncKhk([year - 1, year]);
        recordsNew += khk.written.length;
        for (const slug of khk.written) touchedRecordSlugs.add(slug);
        if (khk.written.length) topics.add('munhal');
        log.info('khk senkronizasyonu', { written: khk.written.length, skipped: khk.skipped.length });
      } catch (error) {
        log.error('khk senkronizasyonu başarısız', { message: String(error) });
        errors.push(toErrorEntry('khk-sync', error));
      }
    }

    /*
     * Revalidation — spec 11.2. EVERY affected tag is refreshed, not just the
     * home page. The home page saying "3 new records" while the topic page says
     * "no records" destroys the product's credibility in one go.
     *
     * `records` also carries every slug WRITTEN this run, not just corrected
     * ones. Without this, a brand-new /karar/ page's first generation gets
     * cached at Cloudflare with `s-maxage=1yr` and nothing ever purges it — if
     * that first render is ever wrong (e.g. an anchor collision between two
     * near-identical template records in the same issue), the bad copy sticks
     * at the edge indefinitely, self-healing only by luck (cache eviction, or a
     * client reload that happens to bypass the edge cache).
     */
    await triggerRevalidate({
      topics: [...topics],
      entities: [...entities],
      issues,
      records: [...touchedRecordSlugs],
    });

    /*
     * IndexNow — after revalidation, so a crawler that reacts within seconds
     * fetches the fresh page rather than the cached one. Only records with a page
     * of their own: the rest redirect to their issue, which is listed anyway. And
     * only those the site lets into the index: the others answer noindex.
     */
    const ownPageSlugs = touchedRecordSlugs.size
      ? (
          await sql<Array<{ slug: string; docType: DocType; topics: TopicSlug[] }>>`
            select slug, doc_type as "docType",
                   array(select topic from record_topics where record_id = records.id) as topics
              from records
             where slug = any(${[...touchedRecordSlugs]}) and has_own_page
          `
        ).filter(isRecordIndexable)
      : [];
    if (ownPageSlugs.length || issues.length) {
      await submitIndexNow([
        '/',
        '/bugun',
        ...issues
          .filter((issue) => isIssueIndexable(issue.year))
          .map((issue) => '/sayilar/' + issue.year + '/' + issue.number),
        ...[...new Set(issues.map((issue) => issue.year))].map((y) => '/sayilar/' + y),
        ...[...topics].map((topic) => '/konu/' + topic),
        ...ownPageSlugs.map((row) => '/karar/' + row.slug),
      ]);
    }

    // After processing, so the email can report record counts and review flags.
    await notifyNewIssues(year, newIssueNumbers);

    await finishRun(runId, errors.length ? 'failed' : 'ok', { issuesSeen, issuesNew, recordsNew }, errors);
    log.info('günlük ingest bitti', { issuesSeen, issuesNew, recordsNew, errors: errors.length });
  } catch (error) {
    errors.push(toErrorEntry('daily', error));
    await finishRun(runId, 'failed', { issuesSeen, issuesNew, recordsNew }, errors);
    throw error;
  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  log.error('daily ingest başarısız', { message: String(error) });
  process.exit(1);
});

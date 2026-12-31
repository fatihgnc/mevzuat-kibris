import { log } from '../shared/logger';

import { parseCoverDate, type CrawledIssue, type UndatedIssue } from './parse';

/**
 * Dates the issues whose TARİH cell is a typo, using the PDF cover.
 *
 * A date already stored is reused: the source may keep the typo for months, and
 * the crawl runs every three hours. Whatever stays undated is returned so the
 * caller can record an error — an issue must never go missing silently.
 */
export async function resolveUndated(
  undated: UndatedIssue[],
  knownDates: ReadonlyMap<number, string>,
  readCover: (pdfUrl: string) => Promise<string>,
): Promise<{ issues: CrawledIssue[]; unresolved: UndatedIssue[] }> {
  const issues: CrawledIssue[] = [];
  const unresolved: UndatedIssue[] = [];

  for (const issue of undated) {
    const { rawDate, ...row } = issue;
    const context = { year: issue.year, number: issue.number, rawDate };

    let publishedAt = knownDates.get(issue.number) ?? null;
    if (!publishedAt) {
      try {
        publishedAt = parseCoverDate(await readCover(issue.pdfUrl), issue.number);
      } catch (error) {
        log.warn('PDF kapağı okunamadı', { ...context, message: String(error) });
      }
      if (publishedAt && !publishedAt.startsWith(issue.year + '-')) publishedAt = null;
      if (publishedAt) log.warn('kaynaktaki tarih okunamadı, PDF kapağından alındı', { ...context, publishedAt });
    }

    if (publishedAt) {
      issues.push({ ...row, publishedAt });
    } else {
      log.error('sayının tarihi bulunamadı, sayı atlandı', context);
      unresolved.push(issue);
    }
  }

  return { issues, unresolved };
}

import { ARCHIVE_START_YEAR } from '@/lib/seo/config';

/**
 * Parsers for the `[yil]` and `[sayi]` segments of /sayilar.
 *
 * The segments are whatever the visitor typed, and the columns they are compared
 * against are Postgres integers: "NaN", 1.5 and 99999999999 are all errors there,
 * not empty results. So a segment is checked before it reaches a query, in
 * generateMetadata as well as in the page — the two run separately, and a check in
 * only one of them still sends the bad value to the database from the other.
 *
 * The shape is matched as text rather than through Number(), which would also
 * accept "0200" and "2e2" and publish one issue at several addresses.
 */

/** A year outside the archive's range is not a page, it is a typo in the URL. */
export function parseYearSegment(value: string): number | null {
  if (!/^[0-9]{4}$/.test(value)) return null;

  const year = Number(value);
  if (year < ARCHIVE_START_YEAR || year > new Date().getFullYear() + 1) return null;

  return year;
}

/** Issue numbers restart every year and stay in the low hundreds. */
export function parseIssueNumberSegment(value: string): number | null {
  return /^[1-9][0-9]{0,3}$/.test(value) ? Number(value) : null;
}

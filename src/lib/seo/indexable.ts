import type { DocType } from '@/lib/constants/doc-types';
import type { TopicSlug } from '@/lib/constants/topics';
import type { EntityKind } from '@/types/record';

/**
 * Which pages search engines may index — the ONE place that decides it.
 *
 * Page metadata, the sitemap and IndexNow all read this file, so a URL can never be
 * announced in one and refused in another. Pages left out are not removed: they
 * answer `noindex, follow` and stay in the lists and in the site search.
 *
 * WHY: impressions fell about 90% in one day on 7 October 2026, in step with
 * Google's September 2026 spam update. The site offered some 30.000 URLs, most of
 * them near-identical records generated from a PDF (citizenship, appointments, exam
 * results). That those caused the drop is our inference, not something Google said.
 *
 * To bring a group back, flip its value here, deploy, and purge the CDN: record
 * pages are cached at the edge for up to a year.
 *
 * No `server-only` import: scripts/daily uses this file too.
 */

/** A Record rather than a list, so a new document type does not compile until someone decides. */
const DOC_TYPE_INDEXABLE: Record<DocType, boolean> = {
  yasa: true,
  yasa_gucunde_kararname: true,
  yasa_tasarisi: true,
  yasa_onerisi: true,
  tuzuk: true,
  emirname: true,
  bakanlar_kurulu_karari: false,
  meclis_karari: false,
  atama_kararnamesi: false,
  gorevden_alma: false,
  munhal_ilani: true,
  sinav_sonucu: false,
  rekabet_kurulu_karari: true,
  eski_eserler_karari: true,
  secim_kurulu_karari: true,
  anayasa_mahkemesi_karari: true,
  sirket_duyurusu: false,
  marka_ilani: false,
  kamulastirma: true,
  merkez_bankasi_duyurusu: true,
  mahkeme_duyurusu: false,
  genelge: true,
  duzeltme: false,
  diger: false,
};

export const INDEXABLE_DOC_TYPES: readonly DocType[] = (
  Object.keys(DOC_TYPE_INDEXABLE) as DocType[]
).filter((type) => DOC_TYPE_INDEXABLE[type]);

/** Vacancies and tenders are published under many document types, so the topic also qualifies a record. */
export const INDEXABLE_TOPICS: readonly TopicSlug[] = ['munhal', 'ihale'];

/** The SQL twin of this rule is INDEXABLE_RECORD in sitemap-chunks.ts, built from the same two lists. */
export function isRecordIndexable(record: {
  docType: DocType;
  topics: readonly TopicSlug[];
}): boolean {
  return (
    DOC_TYPE_INDEXABLE[record.docType] ||
    record.topics.some((topic) => INDEXABLE_TOPICS.includes(topic))
  );
}

export function isEntityKindIndexable(kind: EntityKind): boolean {
  return kind !== 'company';
}

/** Issue contents pages: the current year and the one before it. */
export function isIssueIndexable(year: number, currentYear = new Date().getFullYear()): boolean {
  return year >= currentYear - 1;
}

import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { RecordDetail } from '@/components/record-detail';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { formatRef } from '@/lib/constants/doc-types';
import { TOPICS } from '@/lib/constants/topics';
import { getRecordBySlug, recentRecordSlugs } from '@/lib/db/queries/records';
import { recordHref } from '@/lib/db/queries/shared';
import { RECENT_MONTHS } from '@/lib/seo/config';
import { isRecordIndexable } from '@/lib/seo/indexable';
import { breadcrumbJsonLd, recordJsonLd } from '@/lib/seo/json-ld';
import { bodyForDescription, buildMetadata, recordTitle } from '@/lib/seo/metadata';
import { formatDateLong } from '@/lib/text/dates';
import { titleCaseTr } from '@/lib/text/title-case';
import { truncateAtSentence } from '@/lib/text/truncate';

/**
 * ISR, ONE YEAR. A gazette record does not change once published (spec 11.1).
 *
 * It was 30 days, which was not a claim about the data — nothing here changes
 * after publication — but a number nobody had a reason for. It costs money: the
 * archive holds 13.168 record pages that are NOT prerendered, they are written to
 * the ISR cache the first time a crawler asks for one, and a 30-day window means
 * every one of them is written again a month later to produce identical HTML.
 * Crawled inside a week, they would have expired inside a week too — a second
 * wave of ~2.000 pointless writes a day.
 *
 * Measured on the free plan in September 2026: 231K ISR writes against a 200K
 * allowance, `/karar/[slug]` carrying 86% of them.
 *
 * A YEAR IS NOT A PROMISE THAT THE PAGE IS FRESH FOR A YEAR. Ingest calls
 * `/api/revalidate` after every run, which invalidates by tag and path; this
 * window is the belt to that pair of braces, for the case where the call is
 * missed. If a record ever does need to change, the fix is to revalidate it, not
 * to wait.
 */
export const revalidate = 31536000;
export const dynamicParams = true;

/**
 * generateStaticParams prerenders the recent window only (spec 11.1); the rest are
 * generated on first request and cached by the ISR line above.
 *
 * RECENT_MONTHS is the same constant the sitemap prioritises by, so the pages we
 * tell crawlers to revisit monthly are the pages that ship warm. It was 12 here
 * and 24 there, which left 3,549 records advertised as recent while their first
 * visitor paid for the render.
 *
 * Building all 17,359 records is still not the plan. Measured back to back on one
 * machine, whose 108ms round trip to the database makes it the pessimistic case:
 *
 *   12 months   3,069 record pages   3,781 prerendered   3m21s
 *   24 months   6,618 record pages   7,330 prerendered   6m08s
 *
 * The connection budget does not move either way. The build is pinned at 3 workers
 * x max 4 clients (next.config.ts and db/client.ts), so doubling the page count
 * costs time and never connections — both runs finished with zero errors. Going
 * further trades minutes of every deploy against a second saved for the first
 * visitor to a page nobody has asked for yet.
 */
export async function generateStaticParams() {
  const slugs = await recentRecordSlugs(RECENT_MONTHS);
  return slugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const record = await getRecordBySlug(slug);
  if (!record) return { title: 'Kayıt bulunamadı' };

  const heading = record.summary ?? record.title;

  /*
   * A LAW IS SEARCHED FOR BY ITS OFFICIAL NAME. Search Console's top queries for
   * these pages are the law's title, parentheses and all ("tapu ve kadastro dairesi
   * (kuruluş, görev ve çalışma esasları) yasası"), while the generated summary is a
   * sentence that clips at "çalışma…" and says neither "yasası" nor the parentheses.
   * So a law's title element is its own title, cased for reading, with no reference
   * prefix or RG suffix competing for the 70 characters.
   */
  const isLaw = record.docType === 'yasa' || record.docType === 'yasa_gucunde_kararname';
  const lawTitle = isLaw ? titleCaseTr(record.title) : null;

  return buildMetadata({
    title:
      lawTitle ??
      recordTitle(
        heading,
        record.issue.number,
        record.issue.year,
        formatRef(record.refType, record.refNumber),
      ),
    description: lawTitle
      ? lawTitle +
        ' — tam metin. KKTC Resmî Gazete ' +
        record.issue.number +
        '. sayı, ' +
        formatDateLong(record.issue.publishedAt) +
        '.'
      : truncateAtSentence(
          record.subject ||
            bodyForDescription(record.bodyMarkdown ?? record.bodyText ?? '') ||
            record.title,
          155,
        ),
    path: '/karar/' + record.slug,
    type: 'article',
    publishedTime: record.publishedAt,
    noindex: !isRecordIndexable(record),
  });
}

export default async function RecordPage({ params }: Props) {
  const { slug } = await params;
  const record = await getRecordBySlug(slug);

  if (!record) notFound();

  /*
   * The record exists but is too thin for a page of its own (spec 8.2 rule 2) —
   * send the reader to where it IS published rather than to a 404.
   *
   * This used to call notFound(), and the result read as a broken link: the tab
   * title showed the record's own heading (generateMetadata finds it) while the
   * body said "this page does not exist". The content was never missing; it sits
   * in full on the issue page, which is exactly where `recordHref` sends every
   * other link to a thin record.
   *
   * 307, NOT 308. `has_own_page` is derived from the body, and the body can
   * arrive later: the retry queue extracts text on a second pass (spec 7.2), and
   * a parser fix can do it in bulk — one landed this week and gave 1,123 records
   * a page they did not have. A permanent redirect would be cached by browsers
   * and search engines long after the page came into existence.
   */
  if (!record.hasOwnPage) {
    redirect(
      recordHref({
        slug: record.slug,
        hasOwnPage: false,
        issueYear: record.fromGazette ? record.issue.year : null,
        issueNumber: record.fromGazette ? record.issue.number : null,
        refLabel: formatRef(record.refType, record.refNumber),
      }),
    );
  }

  const topic = record.topics[0] ? TOPICS[record.topics[0]] : null;

  const crumbs = [
    { name: 'Ana sayfa', href: '/' },
    ...(topic ? [{ name: topic.name, href: '/konu/' + topic.slug }] : []),
    {
      name: String(record.issue.year),
      href: topic
        ? '/konu/' + topic.slug + '/' + record.issue.year
        : record.fromGazette
          ? '/sayilar/' + record.issue.year
          : '/',
    },
    { name: record.refNumber ?? 'Kayıt' },
  ];

  return (
    <>
      <SiteHeader />

      <main id="icerik" className="mx-auto max-w-6xl px-4 pb-10 pt-9 sm:px-8 lg:px-10">
        <Breadcrumbs items={crumbs} />
        <RecordDetail record={record} />
      </main>

      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recordJsonLd(record)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }}
      />
    </>
  );
}

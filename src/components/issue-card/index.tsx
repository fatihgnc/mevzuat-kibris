import Link from 'next/link';

import { formatDateLong } from '@/lib/text/dates';
import { cn } from '@/lib/utils';

interface IssueCardProps {
  year: number;
  number: number;
  publishedAt: string;
  recordCount: number;
  pdfUrl: string;
  className?: string;
}

/**
 * The nameplate's serif. A system stack on purpose: two words and a number do
 * not justify a second webfont, and the site downloads exactly one family.
 */
const SERIF = "font-[Georgia,'Times_New_Roman',serif]";

/**
 * The "latest published issue" card in the home page side column, set like a
 * newspaper's nameplate: the title between a heavy and a hairline rule, a
 * dateline under it, then the issue number as the headline.
 */
export function IssueCard({
  year,
  number,
  publishedAt,
  recordCount,
  pdfUrl,
  className,
}: IssueCardProps) {
  return (
    <section
      aria-label="Son yayımlanan sayı"
      className={cn(
        'rounded-md border border-line bg-surface px-[18px] pb-3.5 pt-4 text-center',
        className,
      )}
    >
      <div
        className={cn(
          SERIF,
          'border-b border-t-[3px] border-ink pb-1.5 pt-[7px] text-[1.3125rem] font-bold leading-[1.3] text-ink',
        )}
      >
        Resmî Gazete
      </div>
      <div className="flex justify-between gap-3 border-b border-ink px-px py-[5px] text-sm text-ink-body">
        <span>Son sayı</span>
        <time dateTime={publishedAt}>{formatDateLong(publishedAt)}</time>
      </div>

      <div className={cn(SERIF, 'mt-[18px] text-[3.25rem] leading-none text-ink')}>{number}</div>
      <div className="mt-1.5 text-base text-ink-muted">Bu sayıda {recordCount} kayıt var</div>

      <div className="mt-4 flex justify-between gap-3 border-t border-line pt-[11px] text-base">
        <Link href={'/sayilar/' + year + '/' + number} className="font-semibold">
          Kayıtları gör
        </Link>
        {/*
         * The PDF points at the original source, not at us — we do not store PDFs
         * (spec 3.6). rel="noopener" because it is an external link.
         */}
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
          Resmî PDF
        </a>
      </div>
    </section>
  );
}

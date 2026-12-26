import { PromoCard } from '@/components/promo-card';
import { RecordCard } from '@/components/record-card';
import type { PromoContext } from '@/lib/promos';
import type { RecordListItem } from '@/types/record';

interface RecordListProps {
  records: RecordListItem[];
  hideTopic?: boolean;
  showDeadline?: boolean;
  variant?: 'full' | 'compact';
  highlightQuery?: string;
  /**
   * The in-feed ad goes after the 5th result, one per page (spec 14.4). If the list
   * has five records or fewer, no ad is emitted at all: among three results it
   * would crowd out the results. Left out, the list carries no ad.
   */
  promo?: PromoContext;
  emptyMessage?: string;
}

export function RecordList({
  records,
  hideTopic,
  showDeadline,
  variant,
  highlightQuery,
  promo,
  emptyMessage,
}: RecordListProps) {
  if (!records.length) {
    return emptyMessage ? (
      <p className="py-8 text-md text-ink-muted">{emptyMessage}</p>
    ) : null;
  }

  const showPromo = Boolean(promo) && records.length > 5;
  const head = showPromo ? records.slice(0, 5) : records;
  const tail = showPromo ? records.slice(5) : [];

  return (
    <div className="flex flex-col">
      {head.map((record) => (
        <RecordCard
          key={record.id}
          record={record}
          hideTopic={hideTopic}
          showDeadline={showDeadline}
          variant={variant}
          highlightQuery={highlightQuery}
        />
      ))}

      {showPromo && promo ? <PromoCard placement="feed" context={promo} className="my-4" /> : null}

      {tail.map((record) => (
        <RecordCard
          key={record.id}
          record={record}
          hideTopic={hideTopic}
          showDeadline={showDeadline}
          variant={variant}
          highlightQuery={highlightQuery}
        />
      ))}
    </div>
  );
}

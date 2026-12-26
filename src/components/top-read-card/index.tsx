'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { MaskedText } from '@/components/masked-text';
import { TOP_WINDOW_DAYS, type TopReadItem } from '@/lib/top-read/shared';
import { cn } from '@/lib/utils';

/**
 * "En çok okunanlar" — the most-viewed karar pages of the last week, counted
 * by Cloudflare Web Analytics. Renders nothing when the list is empty (no
 * analytics token, or nothing to show).
 *
 * The list comes with the prerendered page, but when Cloudflare is out of reach
 * during the build, an empty list stays in the static HTML
 * until the page regenerates. So when it starts empty the card asks
 * /api/top-records once after mount — the same correction StatusBar makes.
 */
export function TopReadCard({
  items: initialItems,
  className,
}: {
  items: TopReadItem[];
  className?: string;
}) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    if (initialItems.length) return;
    let cancelled = false;

    fetch('/api/top-records')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: TopReadItem[] | null) => {
        if (!cancelled && Array.isArray(data) && data.length) setItems(data);
      })
      .catch(() => {
        // No list, no card — the same as before the refetch.
      });

    return () => {
      cancelled = true;
    };
  }, [initialItems.length]);

  if (!items.length) return null;

  return (
    <div className={cn('rounded-md border border-line bg-surface-muted p-[18px]', className)}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <span className="text-base font-semibold uppercase tracking-wide text-ink">
          En çok okunanlar
        </span>
        <span className="text-sm text-ink-fainter">son {TOP_WINDOW_DAYS} gün</span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {items.map(({ id, href, summary, titleTokens, views }) => (
          <li key={id} className="flex flex-col gap-0.5">
            <Link href={href} className="text-base leading-[1.4] text-ink [overflow-wrap:anywhere]">
              {summary ? summary : <MaskedText tokens={titleTokens} />}
            </Link>
            <span className="text-sm text-ink-fainter">{views.toLocaleString('tr-TR')} görüntülenme</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

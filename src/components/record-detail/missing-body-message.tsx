'use client';

import { useSyncExternalStore } from 'react';

import { isRecentlyPublished } from '@/lib/text/dates';

interface MissingBodyMessageProps {
  publishedAt: string;
  /** The answer at render time on the server; the browser starts from it. */
  recentAtRender: boolean;
}

const subscribe = () => () => {};

/**
 * What a record without a body says: a new issue's text is on its way, an
 * archive record's is not promised a date.
 *
 * Record pages stay cached for up to a year, so the server's answer can be long
 * out of date. The browser checks the date again, otherwise a page cached on
 * publication day would keep saying "gün içinde" for months.
 */
export function MissingBodyMessage({ publishedAt, recentAtRender }: MissingBodyMessageProps) {
  const recent = useSyncExternalStore(
    subscribe,
    () => isRecentlyPublished(publishedAt),
    () => recentAtRender,
  );

  return (
    <>
      <h2 className="text-3xl font-semibold text-ink">
        {recent ? 'Kararın metni hazırlanıyor' : 'Bu kararın metni henüz sitede yok'}
      </h2>
      <p className="mt-2 text-lg leading-[1.6] text-ink-body">
        {recent
          ? "Metni gün içinde bu sayfaya ekleyeceğiz. O zamana kadar kararı orijinal PDF'ten okuyabilirsiniz."
          : "Arşivdeki bazı eski kararların metnini henüz ekleyemedik. Bu kararı orijinal PDF'ten okuyabilirsiniz."}
      </p>
    </>
  );
}

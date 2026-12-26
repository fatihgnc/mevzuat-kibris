'use client';

import { usePathname } from 'next/navigation';

import {
  PROMO_FRAME,
  PROMO_HEADLINE,
  PromoButton,
  PromoLabel,
  PromoPicture,
} from '@/components/promo-card/parts';
import { promoContextFromPath, promoDomain, promoHref, selectPromo } from '@/lib/promos';
import { cn } from '@/lib/utils';

/**
 * A vertical ad in the empty margin left of the page, wide screens only.
 *
 * Every page is a centred 72rem column (max-w-6xl) with 40px of inner padding.
 * The card starts right at the column's edge, so it stays 40px clear of the text.
 * At 1536px the margin is 184px, just enough for the 160px minimum width; it
 * grows with the window up to 220px. The height is the classic skyscraper's
 * 600px, less on a short window. On narrower or very short windows it is not shown.
 *
 * Client component only for `usePathname`: the root layout does not know which
 * page it is wrapping. It still renders into the static HTML.
 *
 * The card is sticky and stops above the footer. The aside shares main's grid
 * row for that (globals.css, `data-promo-rail`), which also means it lies under
 * the whole page, hence `pointer-events-none` on everything but the card.
 */
export function PromoRail() {
  const pathname = usePathname();
  const promo = selectPromo(promoContextFromPath(pathname));
  if (!promo) return null;

  return (
    <aside
      aria-label="Yan reklam"
      data-promo-rail
      className="pointer-events-none hidden grid-cols-[1fr_72rem_1fr] items-start pt-12 print:hidden [@media(min-width:1536px)_and_(min-height:600px)]:grid"
    >
      <a
        href={promoHref(promo, 'rail')}
        target="_blank"
        rel="sponsored noopener"
        className={cn(
          PROMO_FRAME,
          // `sticky` comes after the frame's `relative` and replaces it (cn merges conflicts).
          'pointer-events-auto sticky top-[calc(var(--header-h)+3rem)] flex h-[min(600px,calc(100dvh-var(--header-h)-6.5rem))] w-[clamp(160px,calc(100%-40px),220px)] flex-col justify-self-end',
        )}
      >
        <PromoLabel />
        <PromoPicture
          promo={promo}
          className="min-h-0 flex-1"
          iconClassName="h-auto max-h-[80%] w-3/5 object-contain"
        />
        <span className="flex flex-col gap-2 px-3.5 pb-3.5 pt-4">
          <span className={cn(PROMO_HEADLINE, 'text-3xl')}>{promo.headline}</span>
          <span className="text-base leading-[1.45] text-ink-body">{promo.description}</span>
          <span className="text-xs text-ink-muted [overflow-wrap:anywhere]">{promoDomain(promo)}</span>
          <PromoButton className="mt-1.5 px-2">{promo.cta}</PromoButton>
        </span>
      </a>
    </aside>
  );
}

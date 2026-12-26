import { promoDomain, promoHref, selectPromo, type PromoContext, type PromoPlacement } from '@/lib/promos';
import { cn } from '@/lib/utils';

import { PROMO_FRAME, PROMO_HEADLINE, PromoButton, PromoLabel, PromoPicture } from './parts';

interface PromoCardProps {
  placement: PromoPlacement;
  context: PromoContext;
  className?: string;
}

/**
 * One of our own products in an ad position. Always labelled "Reklam", at most
 * one per page, and never above the page's own content (spec 14.4). Wide screens
 * also get the vertical card in the margin, see PromoRail.
 *
 * `rel="sponsored"`: the card repeats on thousands of pages, and unmarked links
 * at that scale read as a link scheme. No `noreferrer`, so the product's own
 * analytics can see where the visit came from.
 */
export function PromoCard({ placement, context, className }: PromoCardProps) {
  const promo = selectPromo(context);
  if (!promo) return null;

  return (
    <aside aria-label="Reklam" className={cn('print:hidden', className)}>
      <a
        href={promoHref(promo, placement)}
        target="_blank"
        rel="sponsored noopener"
        className={cn(PROMO_FRAME, 'flex')}
      >
        <PromoLabel />
        <PromoPicture
          promo={promo}
          className="w-24 shrink-0 sm:w-36"
          iconClassName="h-16 w-16 sm:h-24 sm:w-24"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-3 px-4 pb-4 pt-5 sm:flex-row sm:items-center sm:gap-6 sm:px-5 sm:py-5">
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className={cn(PROMO_HEADLINE, 'text-xl sm:text-3xl')}>{promo.headline}</span>
            <span className="text-base leading-[1.45] text-ink-body sm:text-md">
              {promo.description}
            </span>
            <span className="text-sm text-ink-muted">{promoDomain(promo)}</span>
          </span>
          <PromoButton className="shrink-0 whitespace-nowrap">{promo.cta}</PromoButton>
        </span>
      </a>
    </aside>
  );
}

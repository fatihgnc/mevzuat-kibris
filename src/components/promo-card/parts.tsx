import type { Promo } from '@/lib/promos';
import { cn } from '@/lib/utils';

/**
 * The pieces shared by the in-page card and the side rail. The look is that of
 * a familiar display ad: a square-cornered tinted box, a picture area in the
 * product's colour, a blue headline, a blue button and a small label in the
 * corner. The blue is deliberately not the site's teal, so an ad never passes
 * for one of the site's own controls.
 */
export const PROMO_FRAME =
  'group relative overflow-hidden border border-line-strong bg-promo no-underline transition-shadow hover:no-underline hover:shadow-md';

export const PROMO_HEADLINE = 'font-semibold leading-[1.25] tracking-tight text-[#1967D2] dark:text-[#8AB4F8]';

export function PromoLabel() {
  return (
    <span className="absolute right-0 top-0 z-10 bg-promo px-1.5 text-2xs leading-[1.6] text-ink-muted">
      Reklam
    </span>
  );
}

export function PromoPicture({
  promo,
  className,
  iconClassName,
}: {
  promo: Promo;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      className={cn('flex items-center justify-center', className)}
      style={{ backgroundColor: promo.color }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small local icon; the optimizer is off anyway */}
      <img
        src={promo.icon}
        alt=""
        width={128}
        height={128}
        loading="lazy"
        decoding="async"
        className={iconClassName}
      />
    </span>
  );
}

export function PromoButton({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        'flex items-center justify-center gap-1.5 rounded bg-[#1A73E8] px-5 py-2.5 text-base font-semibold text-white transition-colors group-hover:bg-[#1765CC]',
        className,
      )}
    >
      {children}
      <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </span>
  );
}

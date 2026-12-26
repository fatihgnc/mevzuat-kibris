import { isTopicSlug, type TopicSlug } from '@/lib/constants/topics';

/**
 * House ads: our own products, shown in the site's ad positions.
 *
 * To add a product, append an entry to PROMOS and put its icon (square, 128px,
 * webp) in public/promos/. Nothing else needs to change.
 *
 * There is no ad network and no third-party script. The choice is part of the
 * page's HTML, so nothing loads late and nothing shifts.
 */

export type PromoPlacement = 'home' | 'record' | 'feed' | 'tool' | 'rail';

export interface Promo {
  id: string;
  headline: string;
  description: string;
  /** The button label. */
  cta: string;
  url: string;
  /** Path under public/. */
  icon: string;
  /** The icon's own background colour; it fills the picture area of the ad. */
  color: string;
  /**
   * Pages this product is a specific match for. A promo with neither list is
   * general: it fills every page that no targeted promo claims.
   */
  topics?: readonly TopicSlug[];
  /** Calculator slugs, see lib/tools/registry.ts. */
  tools?: readonly string[];
}

export interface PromoContext {
  /**
   * Identifies the page (a slug, a topic). The same key always gets the same
   * promo, so a regenerated static page does not change its ad.
   */
  key: string;
  topics?: readonly TopicSlug[];
  tool?: string;
}

export const PROMOS: readonly Promo[] = [
  {
    id: 'acik-eczane',
    headline: 'Bu gece hangi eczane nöbetçi?',
    description:
      'KKTC’deki nöbetçi eczaneleri haritada görün, size en yakın olanı arayın ya da yol tarifi alın.',
    cta: 'Haritayı aç',
    url: 'https://acikeczanevarmi.com/',
    icon: '/promos/acik-eczane.webp',
    color: '#C71D17',
  },
];

/** Targeted promos win over general ones; ties are split evenly across pages by key. */
export function selectPromo(
  context: PromoContext,
  promos: readonly Promo[] = PROMOS,
): Promo | null {
  const targeted = promos.filter((promo) => matches(promo, context));
  const pool = targeted.length
    ? targeted
    : promos.filter((promo) => !promo.topics?.length && !promo.tools?.length);
  return pool[hash(context.key) % pool.length] ?? null;
}

/** The side rail sits in the root layout, which only knows the address of the page. */
export function promoContextFromPath(pathname: string): PromoContext {
  const [section, slug = ''] = pathname.split('/').filter(Boolean);
  return {
    key: 'rail:' + pathname,
    topics: section === 'konu' && isTopicSlug(slug) ? [slug] : undefined,
    tool: section === 'arac' && slug ? slug : undefined,
  };
}

/** The promo's address with UTM tags, so clicks show up in the product's own analytics. */
export function promoHref(promo: Promo, placement: PromoPlacement): string {
  const url = new URL(promo.url);
  url.searchParams.set('utm_source', 'mevzuatkibris');
  url.searchParams.set('utm_medium', 'banner');
  url.searchParams.set('utm_campaign', placement);
  return url.toString();
}

/** The domain shown on the card, so the reader knows where the click leads. */
export function promoDomain(promo: Promo): string {
  return new URL(promo.url).hostname.replace(/^www\./, '');
}

function matches(promo: Promo, { topics, tool }: PromoContext): boolean {
  if (tool && promo.tools?.includes(tool)) return true;
  return Boolean(topics?.some((topic) => promo.topics?.includes(topic)));
}

/** FNV-1a, 32 bit. */
function hash(value: string): number {
  let result = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    result = Math.imul(result ^ value.charCodeAt(i), 0x01000193);
  }
  return result >>> 0;
}

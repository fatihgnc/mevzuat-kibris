import type { Token } from '@/types/record';

/*
 * What the top-read card needs, and nothing server-only: the card is a client
 * component that can refetch this list from /api/top-records.
 */

/**
 * A week, not a month: Cloudflare returned exact counts for 7 days, but only
 * 1-in-10 sampled estimates for 28 (measured December 2026).
 */
export const TOP_WINDOW_DAYS = 7;

export interface TopReadItem {
  id: number;
  href: string;
  summary: string | null;
  titleTokens: Token[];
  views: number;
}

import { NextResponse } from 'next/server';

import { topReadRecords } from '@/lib/top-read/top-records';

/**
 * The home page's "En çok okunanlar" list, for the card to refetch when the
 * prerendered page came out without it (see topReadRecords).
 *
 * An empty answer is cached only briefly, so a Cloudflare outage does not
 * pin an empty card at the edge; a real list is cached like the data behind it.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await topReadRecords(5);

  return NextResponse.json(items, {
    headers: {
      'Cache-Control': items.length
        ? 'public, max-age=300, s-maxage=3600'
        : 'public, max-age=0, s-maxage=60',
    },
  });
}

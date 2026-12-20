import Link from 'next/link';

import { TOPIC_LIST } from '@/lib/constants/topics';
import { NewBadge } from '@/components/new-badge';
import { isNewTool, TOOLS, TOOLS_PATH, toolPath } from '@/lib/tools/registry';
import { FACEBOOK_URL, INSTAGRAM_URL, SITE_NAME } from '@/lib/seo/config';
import type { EntityRow } from '@/types/entity';

/**
 * Footer — spec 8.5: every topic plus the 20 most active institutions.
 *
 * This is the site's internal linking backbone. On a 100k-page site, the cheapest
 * way for Google to reach deep pages is this block sitting on every page.
 */
export function SiteFooter({
  institutions = [],
  coverage,
}: {
  institutions?: EntityRow[];
  /** If not given, no coverage claim is emitted at all — better than an unfounded one. */
  coverage?: string;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:px-10">
        {/*
          * The footer opened straight onto four columns of links with nothing
          * saying whose site they belong to. The name is a heading, not a second
          * logo: it closes the page the way the header opens it.
          */}
        <Link
          href="/"
          className="mb-8 inline-block text-xl font-bold tracking-tighter text-ink no-underline hover:no-underline"
        >
          {SITE_NAME}
        </Link>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <nav aria-labelledby="footer-konular">
            <h2 id="footer-konular" className="mb-3 text-lg font-semibold text-ink">
              Konular
            </h2>
            {/*
              * Two columns, not one. Nine topics and ten site links stacked
              * single-file made the footer twice as tall as the content above it
              * on short pages. The labels are one or two words, so a column split
              * costs nothing in readability and halves the height.
              */}
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-base">
              {TOPIC_LIST.map((topic) => (
                <li key={topic.slug}>
                  <Link
                    href={'/konu/' + topic.slug}
                    className="text-ink-body no-underline hover:text-accent hover:no-underline"
                  >
                    {topic.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {institutions.length ? (
            <nav aria-labelledby="footer-kurumlar" className="lg:col-span-2">
              <h2 id="footer-kurumlar" className="mb-3 text-lg font-semibold text-ink">
                En çok kayıt yayımlayan kurumlar
              </h2>
              <ul className="grid gap-x-6 gap-y-2 text-base sm:grid-cols-2">
                {institutions.map((entity) => (
                  <li key={entity.slug}>
                    <Link
                      href={'/kurum/' + entity.slug}
                      className="text-ink-body no-underline hover:text-accent hover:no-underline"
                    >
                      {entity.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {/*
            * The calculators, listed one by one rather than behind a single
            * "Araçlar" link. In the header they live in a hover menu, which a
            * crawler follows but a reader only opens on purpose; here each page
            * is a link on every page of the site, which is how the topic and
            * institution blocks above already work.
            */}
          <nav aria-labelledby="footer-araclar">
            <h2 id="footer-araclar" className="mb-3 text-lg font-semibold text-ink">
              Araçlar
            </h2>
            <ul className="flex flex-col gap-2 text-base">
              {TOOLS.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={toolPath(tool.slug)}
                    className="text-ink-body no-underline hover:text-accent hover:no-underline"
                  >
                    {tool.name}
                    {isNewTool(tool) ? <NewBadge className="ml-2" /> : null}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={TOOLS_PATH}>Tüm araçlar</Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-site">
            <h2 id="footer-site" className="mb-3 text-lg font-semibold text-ink">
              Sayfalar
            </h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-base">
              <li>
                <Link href="/bugun">Bugünkü Resmî Gazete</Link>
              </li>
              <li>
                <Link href="/sayilar">Sayılar</Link>
              </li>
              {/*
                The entity hubs belong in THIS column, not next to the twenty
                institutions above: that block is only rendered when the page passes
                institutions in, which is the home page alone. Everywhere else
                <SiteFooter /> is called bare, and these three links are the only
                navigable path to the company and place pages.
              */}
              <li>
                <Link href="/kurum">Kurumlar</Link>
              </li>
              <li>
                <Link href="/sirket">Şirketler</Link>
              </li>
              <li>
                <Link href="/yer">Yerler</Link>
              </li>
              <li>
                <Link href="/rehber">Rehber</Link>
              </li>
              <li>
                <Link href="/hakkinda">Hakkında</Link>
              </li>
              <li>
                <Link href="/iletisim">İletişim</Link>
              </li>
              <li>
                <Link href="/gizlilik">Gizlilik</Link>
              </li>
              <li>
                <Link href="/kullanim-kosullari">Kullanım koşulları</Link>
              </li>
              <li>
                <Link href="/rss.xml">RSS</Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-diger-hizmetler">
            <h2 id="footer-diger-hizmetler" className="mb-3 text-lg font-semibold text-ink">
              Diğer hizmetlerimiz
            </h2>
            <ul className="flex flex-col gap-2 text-base">
              <li>
                {/* Leaves the site — new tab, noopener (see the Fatih Genç link below). */}
                <a
                  href="https://acikeczanevarmi.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-body no-underline hover:text-accent hover:no-underline"
                >
                  KKTC Nöbetçi Eczaneler
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-sosyal">
            <h2 id="footer-sosyal" className="mb-3 text-lg font-semibold text-ink">
              Sosyal medya
            </h2>
            <ul className="flex flex-row items-center gap-3 text-base">
              <li>
                {/* Leaves the site — new tab, noopener (see the Fatih Genç link below). */}
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="inline-flex text-ink-body no-underline hover:text-accent hover:no-underline"
                >
                  <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden="true">
                    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="inline-flex text-ink-body no-underline hover:text-accent hover:no-underline"
                >
                  <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.413.56.218.96.477 1.38.896.42.42.678.82.896 1.38.164.422.36 1.057.413 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.413 2.227-.218.56-.477.96-.896 1.38-.42.42-.82.678-1.38.896-.422.164-1.057.36-2.227.413-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.413a3.71 3.71 0 0 1-1.38-.896 3.71 3.71 0 0 1-.896-1.38c-.164-.422-.36-1.057-.413-2.227C2.175 15.584 2.163 15.204 2.163 12s.012-3.584.07-4.85c.054-1.17.249-1.805.413-2.227.218-.56.477-.96.896-1.38.42-.42.82-.678 1.38-.896.422-.164 1.057-.36 2.227-.413C8.416 2.175 8.796 2.163 12 2.163ZM12 0C8.741 0 8.333.014 7.053.072 5.775.13 4.902.333 4.14.63a5.876 5.876 0 0 0-2.126 1.384A5.876 5.876 0 0 0 .63 4.14C.333 4.902.131 5.775.072 7.053.014 8.333 0 8.741 0 12s.014 3.667.072 4.947c.059 1.278.261 2.15.558 2.913a5.876 5.876 0 0 0 1.384 2.126A5.876 5.876 0 0 0 4.14 23.37c.763.297 1.635.5 2.913.558C8.333 23.986 8.741 24 12 24s3.667-.014 4.947-.072c1.278-.059 2.15-.261 2.913-.558a5.876 5.876 0 0 0 2.126-1.384 5.876 5.876 0 0 0 1.384-2.126c.297-.763.5-1.635.558-2.913.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.059-1.278-.261-2.15-.558-2.913a5.876 5.876 0 0 0-1.384-2.126A5.876 5.876 0 0 0 19.86.63C19.098.333 18.225.131 16.947.072 15.667.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                  </svg>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm leading-[1.55] text-ink-muted">
          <p>
            {SITE_NAME} resmî bir kurum değildir. Kayıtlar KKTC Resmî Gazete PDF&apos;lerinden
            otomatik çıkarılır; bağlayıcı olan, gazetede yayımlanan resmî metindir.
          </p>
          <p>
            {coverage ? coverage + '. ' : null}Tamamen ücretsiz. © {year}
          </p>
          <p>
            {/*
              * Opens in a new tab: it leaves the site, and a reader who followed
              * it from the footer was in the middle of something here.
              * `rel="noopener"` is not optional with `target="_blank"` — without it
              * the opened page gets a handle on this one through `window.opener`.
              */}
            <a
              href="https://fatihgenc.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-body"
            >
              Fatih Genç
            </a>{' '}
            tarafından geliştirildi
          </p>
        </div>
      </div>
    </footer>
  );
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Hanken Grotesk for the share cards — the site's own face, so a card reads like
 * the page it links to. Without it ImageResponse falls back to a face that has
 * no bold, and every heading came out regular.
 *
 * The files are Google Fonts' static instances, one per weight with every Latin
 * glyph inside (ş, ğ and İ included): Satori reads neither woff2 nor variable
 * fonts. The ss3-*.woff files beside them belong to the social post kit
 * (scripts/social), which still uses Source Sans 3.
 *
 * Read from process.cwd(): the app runs from the repository root (`next start`),
 * the same way the build does. Loaded once per server process.
 */
export const OG_FONT_FAMILY = '"Hanken Grotesk"';

const WEIGHTS = [400, 600, 700] as const;

let cache: ReturnType<typeof load> | undefined;

function load() {
  const dir = join(process.cwd(), 'src', 'assets', 'fonts');
  return WEIGHTS.map((weight) => ({
    name: 'Hanken Grotesk',
    weight,
    style: 'normal' as const,
    data: readFileSync(join(dir, `hanken-grotesk-${weight}.ttf`)),
  }));
}

export function ogFonts() {
  cache ??= load();
  return cache;
}

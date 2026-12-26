import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  PROMOS,
  promoContextFromPath,
  promoDomain,
  promoHref,
  selectPromo,
  type Promo,
} from './promos';

const promo = (id: string, extra: Partial<Promo> = {}): Promo => ({
  id,
  headline: id,
  description: id,
  cta: id,
  url: 'https://www.example.com/',
  icon: '/x.webp',
  color: '#000000',
  ...extra,
});

describe('selectPromo', () => {
  const general = [promo('a'), promo('b')];

  it('returns null when there is nothing to show', () => {
    expect(selectPromo({ key: 'x' }, [])).toBeNull();
    expect(selectPromo({ key: 'x' }, [promo('t', { topics: ['ihale'] })])).toBeNull();
  });

  it('prefers a promo targeted at the topic or tool over general ones', () => {
    const promos = [...general, promo('t', { topics: ['ihale'] }), promo('m', { tools: ['maas'] })];
    expect(selectPromo({ key: 'x', topics: ['marka', 'ihale'] }, promos)?.id).toBe('t');
    expect(selectPromo({ key: 'x', tool: 'maas' }, promos)?.id).toBe('m');
  });

  it('never shows a targeted promo on an unrelated page', () => {
    const promos = [promo('a'), promo('t', { topics: ['ihale'] })];
    for (let i = 0; i < 50; i += 1) {
      expect(selectPromo({ key: 'k' + i, topics: ['marka'] }, promos)?.id).toBe('a');
    }
  });

  it('is stable for a page and shares pages between promos', () => {
    const picks = Array.from({ length: 400 }, (_, i) => selectPromo({ key: '2025-karar-' + i }, general)?.id);
    expect(selectPromo({ key: '2025-karar-7' }, general)?.id).toBe(picks[7]);
    const share = picks.filter((id) => id === 'a').length / picks.length;
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.65);
  });
});

describe('promoContextFromPath', () => {
  it('reads the topic and the tool from the address', () => {
    expect(promoContextFromPath('/konu/ihale/2026').topics).toEqual(['ihale']);
    expect(promoContextFromPath('/arac/tapu-harci-hesaplayici').tool).toBe('tapu-harci-hesaplayici');
  });

  it('leaves both empty elsewhere', () => {
    for (const path of ['/', '/konu', '/konu/yok-boyle-konu', '/arac', '/karar/ihale']) {
      const context = promoContextFromPath(path);
      expect(context.topics, path).toBeUndefined();
      expect(context.tool, path).toBeUndefined();
    }
  });
});

describe('promo links', () => {
  it('adds UTM tags and keeps the existing query', () => {
    const href = promoHref(promo('a', { url: 'https://example.com/x?dil=tr' }), 'record');
    expect(href).toBe(
      'https://example.com/x?dil=tr&utm_source=mevzuatkibris&utm_medium=banner&utm_campaign=record',
    );
  });

  it('shows the domain without www', () => {
    expect(promoDomain(promo('a'))).toBe('example.com');
  });
});

describe('PROMOS', () => {
  it('has unique ids and an icon file for every entry', () => {
    expect(new Set(PROMOS.map((entry) => entry.id)).size).toBe(PROMOS.length);
    for (const entry of PROMOS) {
      expect(existsSync(join(process.cwd(), 'public', entry.icon)), entry.icon).toBe(true);
    }
  });
});

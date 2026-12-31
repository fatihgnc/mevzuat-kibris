import { describe, expect, it } from 'vitest';

import { parseArchiveHtml, parseArchiveRows, parseCoverDate } from './parse';
import { resolveUndated } from './undated';

const row = (number: number, date: string) =>
  `<tr><td><a href="/Portals/6/2026/${number}.pdf">${number}</a></td><td>${date}</td><td>EK III</td></tr>`;
const table = (...rows: string[]) =>
  `<table><tr><td>SAYI</td><td>TARİH</td><td>İÇERİK</td></tr>${rows.join('')}</table>`;

/** The first page of 2026 issue 252, as pdfminer reads it. */
const COVER_252 =
  'KUZEY KIBRIS TÜRK CUMHURİYETİ\n\nRESMÎ GAZETE\n\nSayı : 252\n\nil \n\nÖZEL SAYI\n' +
  '30 Aralık 2026, Çarşamba\n\nil \n\nSayfa :  1263\n\nResmi Gazete’nin bu sayısı aşağıdaki Ek’leri ihtiva etmektedir.';

describe('parseArchiveRows', () => {
  it('reports a row whose date cannot be read instead of dropping it', () => {
    const { issues, undated } = parseArchiveRows(table(row(252, '30.132.2026'), row(251, '30.12.2026')), 2026);

    expect(issues.map((issue) => issue.number)).toEqual([251]);
    expect(undated).toHaveLength(1);
    expect(undated[0]).toMatchObject({ year: 2026, number: 252, rawDate: '30.132.2026' });
    expect(undated[0]!.pdfUrl).toContain('/Portals/6/2026/252.pdf');
  });

  it('does not report the header row', () => {
    expect(parseArchiveRows(table(row(251, '30.12.2026')), 2026).undated).toEqual([]);
  });

  it('leaves parseArchiveHtml returning only dated issues', () => {
    const html = table(row(252, '30.132.2026'), row(251, '30.12.2026'));
    expect(parseArchiveHtml(html, 2026).map((issue) => issue.number)).toEqual([251]);
  });
});

describe('parseCoverDate', () => {
  it('reads the date off the cover of 2026 issue 252', () => {
    expect(parseCoverDate(COVER_252, 252)).toBe('2026-12-30');
  });

  it('accepts a comma before the year', () => {
    expect(parseCoverDate('Sayı : 252\n30 Aralık, 2026', 252)).toBe('2026-12-30');
  });

  it('refuses the cover of another issue', () => {
    expect(parseCoverDate(COVER_252, 25)).toBeNull();
  });

  it('refuses a cover without an issue number', () => {
    expect(parseCoverDate('30 Aralık 2026, Çarşamba', 252)).toBeNull();
  });

  it('refuses an impossible date', () => {
    expect(parseCoverDate('Sayı : 252\n31 Kasım 2026', 252)).toBeNull();
  });

  it('refuses a date that only appears after the first page', () => {
    expect(parseCoverDate('Sayı : 252\n\f30 Aralık 2026', 252)).toBeNull();
  });
});

describe('resolveUndated', () => {
  const { undated } = parseArchiveRows(table(row(252, '30.132.2026')), 2026);

  it('dates the issue from the PDF cover', async () => {
    const result = await resolveUndated(undated, new Map(), async () => COVER_252);

    expect(result.unresolved).toEqual([]);
    expect(result.issues).toEqual([
      { year: 2026, number: 252, publishedAt: '2026-12-30', pdfUrl: undated[0]!.pdfUrl, rawIndexHtml: 'EK III' },
    ]);
  });

  it('reuses a stored date without downloading the PDF again', async () => {
    const result = await resolveUndated(undated, new Map([[252, '2026-12-30']]), async () => {
      throw new Error('must not download');
    });

    expect(result.issues[0]!.publishedAt).toBe('2026-12-30');
  });

  it('reports the issue when the cover has no usable date', async () => {
    const result = await resolveUndated(undated, new Map(), async () => '');

    expect(result.issues).toEqual([]);
    expect(result.unresolved.map((issue) => issue.number)).toEqual([252]);
  });

  it('reports the issue when the PDF cannot be read, and still resolves the others', async () => {
    const two = parseArchiveRows(table(row(253, '31.122.2026'), row(252, '30.132.2026')), 2026).undated;
    const result = await resolveUndated(two, new Map(), async (pdfUrl) => {
      if (pdfUrl.includes('253')) throw new Error('HTTP 500');
      return COVER_252;
    });

    expect(result.unresolved.map((issue) => issue.number)).toEqual([253]);
    expect(result.issues.map((issue) => issue.number)).toEqual([252]);
  });

  it('does not accept a cover from another year', async () => {
    const other = undated.map((issue) => ({ ...issue, year: 2025 }));
    const result = await resolveUndated(other, new Map(), async () => COVER_252);

    expect(result.issues).toEqual([]);
    expect(result.unresolved).toHaveLength(1);
  });
});

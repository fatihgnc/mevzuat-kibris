import { describe, expect, it } from 'vitest';

import { ARCHIVE_START_YEAR } from './config';
import { parseIssueNumberSegment, parseYearSegment } from './issue-params';

describe('parseYearSegment', () => {
  it('accepts the years the archive covers', () => {
    expect(parseYearSegment(String(ARCHIVE_START_YEAR))).toBe(ARCHIVE_START_YEAR);
    expect(parseYearSegment(String(new Date().getFullYear()))).toBe(new Date().getFullYear());
  });

  it('rejects years outside the archive', () => {
    expect(parseYearSegment(String(ARCHIVE_START_YEAR - 1))).toBeNull();
    expect(parseYearSegment('9999')).toBeNull();
  });

  it.each(['', 'abc', '99999999999', '2026.0', '02026', ' 2026', '-2026'])(
    'rejects %j',
    (value) => {
      expect(parseYearSegment(value)).toBeNull();
    },
  );
});

describe('parseIssueNumberSegment', () => {
  it('accepts issue numbers', () => {
    expect(parseIssueNumberSegment('1')).toBe(1);
    expect(parseIssueNumberSegment('200')).toBe(200);
  });

  it.each(['', '0', 'zzprobea7f3c91e2b8d4056', '1.5', '99999999999', '0200', '2e2', '-1'])(
    'rejects %j',
    (value) => {
      expect(parseIssueNumberSegment(value)).toBeNull();
    },
  );
});

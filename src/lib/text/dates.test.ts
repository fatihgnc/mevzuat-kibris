import { describe, expect, it } from 'vitest';

import { isRecentlyPublished } from './dates';

describe('isRecentlyPublished', () => {
  const noon = (day: string) => new Date(day + 'T10:00:00Z');

  it('covers the publication day and the two days after it', () => {
    expect(isRecentlyPublished('2026-12-30', noon('2026-12-30'))).toBe(true);
    expect(isRecentlyPublished('2026-12-30', noon('2027-01-01'))).toBe(true);
  });

  it('ends on the third day', () => {
    expect(isRecentlyPublished('2026-12-30', noon('2027-01-02'))).toBe(false);
    expect(isRecentlyPublished('2020-05-04', noon('2026-12-31'))).toBe(false);
  });

  it('turns over at midnight in Cyprus, not in UTC', () => {
    // 21:59Z is 23:59 in Cyprus in winter, 22:00Z is already the next day.
    expect(isRecentlyPublished('2026-12-30', new Date('2027-01-01T21:59:00Z'))).toBe(true);
    expect(isRecentlyPublished('2026-12-30', new Date('2027-01-01T22:00:00Z'))).toBe(false);
  });

  it('treats an issue dated ahead of today as recent', () => {
    expect(isRecentlyPublished('2027-01-01', noon('2026-12-31'))).toBe(true);
  });
});

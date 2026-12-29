import { expect, it, vi } from 'vitest';

// The page module pulls in the database client, which cannot load under vitest.
vi.mock('@/components/topic-year-page', () => ({ parseTopicYear: (value: string) => Number(value) }));

import { topicYearMetadata } from './metadata';

it('keeps topic-year archives out of the index but lets links be followed', () => {
  const meta = topicYearMetadata('ihale', '2025', 1);
  expect(meta.robots).toEqual({ index: false, follow: true });
  expect(meta.alternates?.canonical).toBe('/konu/ihale/2025');
});

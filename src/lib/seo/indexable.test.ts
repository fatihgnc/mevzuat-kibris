import { describe, expect, it } from 'vitest';

import { INDEXABLE_DOC_TYPES, isEntityKindIndexable, isIssueIndexable, isRecordIndexable } from './indexable';

describe('isRecordIndexable', () => {
  it('keeps exactly the legislation, vacancy, tender and expropriation types', () => {
    expect([...INDEXABLE_DOC_TYPES].sort()).toEqual(
      [
        'yasa', 'yasa_gucunde_kararname', 'yasa_tasarisi', 'yasa_onerisi', 'tuzuk', 'emirname',
        'munhal_ilani', 'genelge', 'rekabet_kurulu_karari', 'secim_kurulu_karari',
        'anayasa_mahkemesi_karari', 'eski_eserler_karari', 'merkez_bankasi_duyurusu', 'kamulastirma',
      ].sort(),
    );
  });
  it('drops a citizenship decision', () => {
    expect(isRecordIndexable({ docType: 'bakanlar_kurulu_karari', topics: ['yurttaslik'] })).toBe(false);
  });
  it('keeps a law about citizenship', () => {
    expect(isRecordIndexable({ docType: 'yasa', topics: ['mevzuat', 'yurttaslik'] })).toBe(true);
  });
  it('keeps a vacancy or tender whatever its document type', () => {
    expect(isRecordIndexable({ docType: 'diger', topics: ['munhal'] })).toBe(true);
    expect(isRecordIndexable({ docType: 'bakanlar_kurulu_karari', topics: ['ihale'] })).toBe(true);
  });
  it('drops an unclassified record with no topic', () => {
    expect(isRecordIndexable({ docType: 'diger', topics: [] })).toBe(false);
  });
});

describe('isEntityKindIndexable', () => {
  it('drops company listings, keeps institutions and places', () => {
    expect(isEntityKindIndexable('company')).toBe(false);
    expect(isEntityKindIndexable('institution')).toBe(true);
    expect(isEntityKindIndexable('place')).toBe(true);
  });
});

describe('isIssueIndexable', () => {
  it('keeps the current and the previous year, and moves with the calendar', () => {
    expect(isIssueIndexable(2025, 2026)).toBe(true);
    expect(isIssueIndexable(2024, 2026)).toBe(false);
    expect(isIssueIndexable(2025, 2027)).toBe(false);
  });
});

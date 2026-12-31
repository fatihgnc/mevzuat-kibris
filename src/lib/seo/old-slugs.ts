/**
 * Record slugs Search Console still reports that no longer exist.
 *
 * A slug is derived from the record's title, and titles are corrected when an issue
 * is parsed again (a company name spelled another way, a title clipped at a
 * different word). The record kept its year, reference type and number but got a
 * new slug, and the old address became a "Kayıt bulunamadı" page.
 *
 * Found by comparing the pages Search Console lists (Jun-Sep 2026) against the
 * database and matching the leading year-type-number tokens, which are unique per
 * record. Each pair was compared and is the same decision. They live in
 * `redirects()` because the /karar page cannot answer with a real HTTP status: its
 * skeleton is flushed before the database is asked (see karar/loading.tsx).
 */
export const OLD_RECORD_SLUGS: Record<string, string> = {
  '2023-ae-978-gumruk-ve-istihsal-harclar-ev-ucretler':
    '2023-ae-978-gumruk-ve-istihsal-yasasi-2023-gumruk-ve-istihsal-harclar-ev-ucretler',
  '2025-x-140-7-tapu-ve-kadastro-kurulus-gorev-ve-calisma-esaslari-yasasi':
    '2025-x-140-7-tapu-ve-kadastro-dairesi-kurulus-gorev-ve-calisma-esaslari-yasasi',
  '2021-eski-235-2021-kibris-turk-muhendis-ve-mimar-odalari-birligi-yetkisiz-olusumu':
    '2021-eski-235-2021-kibris-turk-muhendis-ve-mimar-odalari-birligi-yetki-kurulunun-olusumu',
  '2024-uki-2322-2024-fiyat-istikrar-fonu-yasasi-2024-fiyat-istikrar-akaryakit':
    '2024-uki-2322-2024-fiyat-istikrar-fonu-yasasi-2024-fiyat-istikrar-fonu-akaryakit',
  '2025-uki-2103-2025-kktc-istanbul-baskonslugunda-idari-atasesi-olarak-gorev-yapan':
    '2025-uki-2103-2025-kktc-istanbul-baskonsoloslugunda-idari-atasesi-olarak-gorev-yapan',
  '2026-ae-42-yollar-ve-binalar-duzenleme-yasasi-yollar-degisiklik-tuzugu':
    '2026-ae-42-yollar-ve-binalar-duzenleme-yasasi-yollar-ve-binalar-degisiklik-tuzugu',
  '2026-ae-554-fiyat-istikrar-fonu-yasasi-2026-fiyat-istikrar-akaryakit':
    '2026-ae-554-fiyat-istikrar-fonu-yasasi-2026-fiyat-istikrar-fonu-akaryakit',
  '2026-ae-719-dogru-tarim-ticaret-ltd-hakkinda-rekabet-kurulu-karari':
    '2026-ae-719-dogru-tasarim-ticaret-ltd-hakkinda-rekabet-kurulu-karari',
  'uki-2592-2026-torak-urunleri-kurumu-yonetim-kuruluna-k-t-m-mo-b-ziraat-muhendisleri':
    'uki-2593-2026-toprak-urunleri-kurumu-yonetim-kuruluna-k-t-m-m-o-b-ziraat-muhendisleri',
  // 2026 issue 252: SUİ(K-I) numbers were not recognised when it was first parsed.
  'uki-2830-2026-u-k-i-2830-2026-sayi-ve-18-12-2026-tarihli-kararin-tadil-edilmesi':
    'suiki-2-2026-u-k-i-2830-2026-sayi-ve-18-12-2026-tarihli-kararin-tadil-edilmesi',
  '2026-x-252-4-sosyal-guvenlik-yasasi-kapsaminda-sigortali-olanlara-uygulanacak-prim':
    'suiki-3-2026-sosyal-guvenlik-yasasi-kapsaminda-sigortali-olanlara-uygulanacak-prim',
  '2026-x-252-5-1987-kktc-limanlar-degisiklik-emirnamesi':
    'suiki-4-2026-1987-kktc-limanlar-degisiklik-emirnamesi',
  '2026-x-252-6-gazimagusa-belediyesi-2026-mali-yili-ek-butcesi':
    'suiki-5-2026-gazimagusa-belediyesi-2026-mali-yili-ek-butcesi',
  '2026-x-252-7-2026-fiyat-istikrar-fonu-akaryakit-tarimsal-urun-ve-tuketim-maddeleri':
    'suiki-6-2026-2026-fiyat-istikrar-fonu-akaryakit-tarimsal-urun-ve-tuketim-maddeleri',
};

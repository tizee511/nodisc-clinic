# سجل التغييرات — CHANGELOG

## المرحلة الثانية (Phase 2 — الموقع الطبي التعريفي العام وCMS الواجهة)

### ميزات مضافة (Added)
- **نظام التصميم الموحد:** إضافة `src/theme/tokens.ts` لتوحيد الألوان الدلالية وألوان الأقسام والمسافات والظلال والطبقات والخطوط، وإضافة دعم طباعة `@media print` في `src/index.css`.
- **مسارات وصفحات جديدة:**
  - `/patient-journey` و`/visit-guide` (`PatientJourneyPage.tsx`) مع قائمة تجهيز تفاعلية ومسار 8 خطوات وزر طباعة.
  - `/specializations/:slug` (`SpecializationDetailPage.tsx`) لعرض تفاصيل كل تخصص من التخصصات الدقيقة الـ 13.
  - `/locations/:slug` (`BranchDetailPage.tsx`) لعرض صفحات الفروع المستقلة.
- **مكونات الصفحة الرئيسية الجديدة:** `HomeSubspecialtiesSection`، `HomePatientJourneySection`، `HomeReviewsSection`، `HomeBranchesSection`، و`HomeDisclaimerSection`، ليرتفع إجمالي أقسام الرئيسية القابلة للإدارة إلى 16 قسمًا.
- **البحث العربي المرن:** إضافة `src/utils/arabicText.ts` و`src/components/HighlightText.tsx` لتطبيع الهمزات والتشكيل وتمييز النتائج بأمان.
- **محول التخزين وإدارة شرائح الهيرو:** إضافة `src/services/clinicContentService.ts` وتوسيع `AdminHomepageEditor.tsx` لإدارة شرائح `HeroImageSlider` واستعادة المسودة الافتراضية، وإضافة حقول `videoUrl` و`videoDuration` في `AdminContentPage.tsx`.
- **مخرجات SEO وتجربة التحميل:** إضافة `vercel.json`، تحديث `public/robots.txt` و`public/sitemap.xml`، وتوسيع بيانات `Schema.org` في `SeoHead.tsx`.
- **حزمة الاختبارات التلقائية:** إضافة `vitest.config.ts` و`vitest.setup.ts` و5 ملفات اختبار تحت `src/__tests__/` (`14` اختبارًا).

### تحسينات وإصلاحات (Changed & Fixed)
- تفكيك `Header.tsx` إلى `src/components/header/*` و`SupportPages.tsx` إلى `src/pages/support/*`.
- استبدال المشغّل الوهمي في `LibraryDetailPage.tsx` بدعم حقيقي لروابط YouTube/MP4 مع حالة صريحة بانتظار الرفع عند خلو الرابط.
- تحويل مسارات الصفحات في `src/App.tsx` إلى `React.lazy` مع `<Suspense>`.
- مزامنة مفاتيح الترجمة بين `src/locales/ar.json` و`src/locales/en.json` بنسبة 100%.
- استبدال الألوان القديمة (`#0F4C5C`, `#093542`, `#0284C7`) في واجهة الإدارة بألوان الهوية المعتمدة.

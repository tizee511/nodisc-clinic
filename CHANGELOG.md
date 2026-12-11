# سجل التغييرات — CHANGELOG

## المرحلة الثالثة (Phase 3 — إعادة تصميم الأقسام الطبية ونظام القوائم المنسدلة الموحد)

### ميزات مضافة (Added)
- **مواقع مصغرة للأقسام الطبية (`/departments` و `/departments/:slug`):**
  - إنشاء هوية بصرية فرعية ممعايرة التباين (WCAG AA للوضعين النهاري والليلي) لأقسام جراحة المخ والأعصاب، وعلاج الألم، والتأهيل والعلاج الطبيعي، والصيدلية في `src/theme/tokens.ts` و`src/hooks/useDepartmentTheme.ts`.
  - إضافة مكونات معيارية مشتركة تحت `src/components/departments/` (`DepartmentHero`, `DepartmentNavigation`, `DepartmentOverviewSections`, `DepartmentClinicalGridSections`, `DepartmentCommunityAndLocationSections`) وخطاف البيانات والعلاقات `src/hooks/useDepartmentData.ts`.
  - تفعيل شريط التنقل اللاصق المتتبع للتمرير (Scroll-Spy)، وإخفاء الأقسام الفارغة تلقائيًا، وتخصيص واجهة الصيدلية لعرض أقسام المتجر ومراجعة الوصفات بدل الوحدات الجراحية.
  - إضافة طبقة العلاقات متعددة الأطراف في `src/utils/departmentRelations.ts` وتوسيع `AdminDepartmentsPage.tsx` بسير عمل المسودة والمعاينة والنشر (`draft` / `?preview=draft` / `published`).
- **نظام القوائم المنسدلة الموحد (Accessible Select Design System):**
  - إضافة حزم `@radix-ui/react-select`، `@radix-ui/react-popover`، و`@radix-ui/react-dropdown-menu`.
  - بناء عائلة المكونات تحت `src/components/ui/select/` (`CustomSelect`, `SearchableSelect`, `MultiSelect`, `Combobox`, `DropdownMenu`, `SelectBottomSheet`, `SelectOptionRenderer`).
  - دعم التطبيع العربي في البحث وتمييز المطابقات، ودعم لوحة المفاتيح وRTL/LTR، وقائمة سفلية تلقائية للهواتف (`SelectBottomSheet`) عند خيارات طويلة أو قابلة للبحث.
- **تكامل الحجوزات والاختبارات الجديدة:**
  - ربط `BookAppointmentPage.tsx` بالتصفية التبعية (القسم ← الفرع ← التخصص الدقيق ← الخدمة ← الطبيب) مع الحفاظ الكامل على تحقق الخطوات.
  - إضافة ملفَي اختبار `src/__tests__/selectSystem.test.tsx` و`src/__tests__/departmentsAndBooking.test.tsx` ليبلغ إجمالي الاختبارات `24` اختبارًا ضمن `7` ملفات.

### تحسينات وإصلاحات (Changed & Fixed)
- استبدال **100% من عناصر `<select>` الأصلية (0 عناصر `<select>` متبقية في `src/`)** عبر الصفحات العامة، والدعم، والحجز، والمتجر، ولوحة الإدارة.
- تثبيت التبعيات المطلوبة وإصلاح مطابقة نوع `matchesServiceSpecialization` مع `LocalizedSpecialization[]`.

---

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

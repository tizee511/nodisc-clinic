# مصفوفة تتبع المتطلبات — REQUIREMENTS TRACEABILITY MATRIX (Phase 3)

| المحور | المتطلب الهندسي والوظيفي | الملفات والوحدات المنفذة | حالة التحقق والاختبار |
| :--- | :--- | :--- | :--- |
| **1. الأقسام الطبية** | تحويل صفحات `/departments/:slug` إلى مواقع طبية مصغرة مع الحفاظ على مسار ديناميكي ومكونات مشتركة | `src/pages/DepartmentPage.tsx`, `src/pages/DepartmentsPage.tsx`, `src/components/departments/*`, `src/hooks/useDepartmentData.ts` | مُغطى في `departmentsAndBooking.test.tsx` (ناجح) |
| **1.1 الهوية الفرعية** | تطبيق الألوان الفرعية للأقسام الأربعة مع ضبط التباين التلقائي في Light/Dark | `src/theme/tokens.ts`, `src/hooks/useDepartmentTheme.ts` | مُحقق عبر فحص TypeScript والبناء الإنتاجي |
| **1.2 الأقسام المعيارية والـ Scroll-Spy** | شريط تنقل لاصق بتتبع التمرير + إخفاء الأقسام الفارغة تلقائيًا + تخصيص قسم الصيدلية | `DepartmentNavigation.tsx`, `useDepartmentData.ts`, `DepartmentClinicalGridSections.tsx` | مُغطى في `departmentsAndBooking.test.tsx` (الصيدلية + الأعصاب) |
| **1.3 العلاقات متعددة الأطراف** | ربط الأقسام بالأطباء والخدمات والتخصصات والفروع وتمرير `bookingPrefill` للحجز | `src/utils/departmentRelations.ts`, `src/components/BookActionLink.tsx`, `src/pages/BookAppointmentPage.tsx` | مُغطى في `departmentsAndBooking.test.tsx` |
| **1.4 إدارة CMS ومسودة/نشر** | دعم إضافة قسم جديد، حفظ كمسودة، معاينة `?preview=draft`، ونشر التعديلات | `src/pages/admin/AdminDepartmentsPage.tsx`, `src/context/DataStoreContext.tsx`, `src/services/clinicContentService.ts` | مُغطى في `departmentsAndBooking.test.tsx` |
| **2. نظام القوائم المنسدلة** | مكونات وصولية على Radix UI مع بحث عربي مخصص (`CustomSelect`, `SearchableSelect`, `MultiSelect`, `Combobox`, `DropdownMenu`) | `src/components/ui/select/*` | مُغطى في `selectSystem.test.tsx` + `axe-core` (0 مخالفات حرجة/خطيرة) |
| **2.1 استجابة الجوال** | نافذة سفلية منبثقة (`SelectBottomSheet`) للقوائم الطويلة أو القابلة للبحث على الشاشات الضيقة | `src/components/ui/select/SelectBottomSheet.tsx` | مُغطى في `selectSystem.test.tsx` |
| **2.2 التغطية الكاملة** | استبدال 100% من عناصر `<select>` الأصلية عبر الواجهة العامة، الحجوزات، المتجر، ولوحة الإدارة | جميع صفحات `src/components/*` و`src/pages/*` و`src/pages/store/*` و`src/pages/admin/*` | `grep -rn "<select" src/` = `0` مطابقات |
| **3. الجودة والاستقرار** | عدم المساس بمنطق السلة والدفع والصلاحيات وتجاوز جميع فحوصات البناء والأنواع والاختبار | `package.json`, `vitest.setup.ts`, `src/__tests__/*` | `vite build` ناجح · `tsc --noEmit` Exit 0 · `vitest` (7 ملفات / 24 اختبارًا ناجحًا) |

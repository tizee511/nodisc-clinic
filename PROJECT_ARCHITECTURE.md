# البنية المعمارية للمشروع — PROJECT ARCHITECTURE

## 1. الطبقات الرئيسية للتطبيق

```text
├── index.html                        # نقطة الدخول، Meta Tags الأولية، والخطوط (Cairo / Tajawal / Plus Jakarta Sans / IBM Plex)
├── public/
│   ├── robots.txt                    # توجيهات الفهرسة ومحركات البحث مع حظر /admin
│   └── sitemap.xml                   # خريطة الموقع الصفحات التعريفية والأقسام والتخصصات والفروع
├── vercel.json                       # إعدادات إعادة التوجيه لتطبيق SPA وترويسات الأمان الأساسية
├── vitest.config.ts / vitest.setup.ts# تهيئة بيئة الاختبار jsdom ومحاكيات المتصفح
└── src/
    ├── App.tsx                       # موجه المسارات العام مع تحميل كسول (React.lazy + Suspense)
    ├── index.css                     # متغيرات الألوان الدلالية، طباعة الطباعة (@media print)، وتنسيقات Tailwind v4
    ├── theme/
    │   └── tokens.ts                 # مصدر الحقيقة المركزي للألوان، المسافات، الخطوط، الظلال، والطبقات
    ├── config/
    │   └── siteConfig.ts             # الإعدادات العامة للمركز، بيانات التواصل، الفروع، الدفع، والعملات
    ├── context/
    │   ├── ThemeContext.tsx          # إدارة الثيم (Light / Dark / System) وتطبيق .dark على <html>
    │   ├── DataStoreContext.tsx      # مخزن الحالة العام وربط مسودة الموقع العام عبر clinicContentService
    │   ├── LanguageContext.tsx       # إدارة اللغة والاتجاه (ar RTL / en LTR) وتوفير البيانات المترجمة
    │   └── ClinicContext.tsx         # حالة السلة، الوصفات، الحجز المسبق، ونقاط الولاء في الجلسة
    ├── services/
    │   └── clinicContentService.ts   # طبقة محول البيانات (Adapter) لتخزين/استعادة مسودة CMS في localStorage وتمهيد API الخلفي
    ├── data/
    │   ├── adminSeed.ts              # البذور الابتدائية للأقسام الـ 16 والأدوار والصلاحيات
    │   ├── clinicExtendedData.ts     # شرائح الهيرو، القيم الجوهرية، الأهداف، معايير الجودة، ومسار رحلة المريض (8 خطوات)
    │   ├── specializations.ts        # بيانات الـ 13 تخصصًا دقيقًا ثنائية اللغة
    │   ├── locations.ts              # بيانات الفروع وخرائط البحث النصي
    │   ├── departments.ts / doctors.ts / services.ts / library.ts / newsAndStories.ts / campaigns.ts / products.ts
    │   └── enContent.ts              # المحتوى الإنجليزي المرافق للبيانات
    ├── locales/
    │   ├── ar.json                   # ملف الترجمة العربية (متطابق المفاتيح 100% مع en.json)
    │   └── en.json                   # ملف الترجمة الإنجليزية
    ├── utils/
    │   └── arabicText.ts             # تطبيع البحث العربي/اللاتيني وتقسيم كلمات التمييز بأمان
    ├── components/
    │   ├── header/                   # TopUtilityBar, ThemeSwitcher, DesktopNav, MobileDrawer
    │   ├── home/                     # 16 مكون قسم للصفحة الرئيسية (بما فيها Subspecialties, PatientJourney, Reviews, Branches, Disclaimer)
    │   ├── BrandLogo.tsx / ClinicLogoMark.tsx / store/StoreLogoMark.tsx
    │   ├── HeroImageSlider.tsx / SearchModal.tsx / HighlightText.tsx / SeoHead.tsx / ClinicLocationMap.tsx
    │   └── Footer.tsx / Layout.tsx / Breadcrumbs.tsx / ErrorBoundary.tsx
    └── pages/
        ├── HomePage.tsx / AboutPage.tsx / DoctorProfilePage.tsx / PatientJourneyPage.tsx
        ├── DepartmentsPage.tsx / DepartmentPage.tsx / SpecializationsPage.tsx / SpecializationDetailPage.tsx
        ├── ServicesPage.tsx / ServiceDetailPage.tsx / LibraryPage.tsx / LibraryDetailPage.tsx
        ├── MediaCenterPage.tsx / NewsPage.tsx / StoriesPage.tsx / CampaignsPage.tsx
        ├── LocationsPage.tsx / BranchDetailPage.tsx / BookAppointmentPage.tsx
        ├── support/                  # ContactPage, ComplaintsPage, CareersPage, SurveyPage, SearchPage (+ SupportPages.tsx barrel)
        ├── store/                    # صفحات الصيدلية الإلكترونية والسلة والطلبات والولاء (دون تعديل منطق الأعمال)
        └── admin/                    # لوحة التحكم الإدارية مع تحديث محرري الموقع العام (AdminHomepageEditor, AdminContentPage, ...)
```

## 2. تدفق البيانات وإدارة الحالة
1. **`DataStoreContext` + `clinicContentService`**: يحمّل مسودة إعدادات الواجهة (`homepageSections`, `heroSlides`) من `nodisc_public_cms_v1` عند التشغيل مع fallback آمن إلى البذور المعتمدة (`homepageSectionsSeed`, `heroSlidesSeed`).
2. **`LanguageContext`**: يقرأ البيانات من `DataStoreContext` ويبدّل النصوص بين العربية (`ar`) والإنجليزية (`en`) مع تحديث `dir` و`lang` على عنصر الجذر تلقائيًا.
3. **`AdminHomepageEditor`**: يعدّل ترتيب الأقسام الـ 16 وشرائح `HeroImageSlider` ويوفر استعادة الإعدادات الافتراضية، وينعكس كل تعديل فورًا في `HomePage`.
4. **عزل المتجر والحجوزات**: بقيت منطقية الحجز (`/book`) والمتجر (`/store/*`) وشاشات الطلبات والوصفات والأدوار الإدارية معزولة تمامًا ولم يُعد بناؤها.

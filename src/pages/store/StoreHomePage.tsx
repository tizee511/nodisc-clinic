import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BellRing,
  FileUp,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Truck,
} from 'lucide-react';
import pharmacyHeroImg from '../../assets/images/dept_pharmacy_counter_1795286630165.jpg';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useDataStore } from '../../context/DataStoreContext';
import { cleanSupplierName, useStoreUI } from '../../context/StoreUIContext';
import { matchesNormalizedQuery } from '../../utils/arabicText';
import { AnimatedSectionHeading } from '../../components/store/AnimatedSectionHeading';
import { StoreBrandsMarquee } from '../../components/store/StoreBrandsMarquee';
import { StoreCategoryCarousel } from '../../components/store/StoreCategoryCarousel';
import { StoreHomeOffersTeaser } from '../../components/store/StoreHomeOffersTeaser';
import { StoreProductHorizontalCard } from '../../components/store/StoreProductHorizontalCard';
import { StoreProductRowCarousel } from '../../components/store/StoreProductRowCarousel';
import { getFilterTabClass, ScrollableFilterBar } from '../../components/ScrollableFilterBar';
import { CustomSelect } from '../../components/ui/select';
import { SafeImage } from '../../components/SafeImage';

type HomeSortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export const StoreHomePage: React.FC = () => {
  const { lang, isRTL, t, storeMainSections, productCategories, products, localizedConfig } =
    useLanguage();
  const { formatPrice, loyaltyPoints, walletBalanceYER, medicationReminders, allOrders } =
    useClinic();
  const { getProductReviews } = useDataStore();
  const { openBarcodeScanner, openPharmacistConsult } = useStoreUI();

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMainSection, setActiveMainSection] = useState<string>('all');
  const [sortBy, setSortBy] = useState<HomeSortOption>('featured');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const cyclingPhrases = useMemo(
    () =>
      lang === 'ar'
        ? ['صحتك وعافيتك', 'عناية العمود الفقري', 'راحتك اليومية']
        : ['Spine & Nerve Care', 'Daily Wellness', 'Clinical Recovery'],
    [lang]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % cyclingPhrases.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [cyclingPhrases.length]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.visible !== false),
    [products]
  );

  const catalogProducts = useMemo(() => {
    const q = searchQuery.trim();
    const filtered = visibleProducts.filter((p) => {
      if (activeMainSection !== 'all' && p.mainSectionId !== activeMainSection) return false;
      if (!q) return true;
      const cat = productCategories.find((c) => c.id === p.categoryId);
      const sec = storeMainSections.find((s) => s.id === p.mainSectionId);
      const supplier = cleanSupplierName(p.supplier);
      return (
        matchesNormalizedQuery(p.name, q) ||
        matchesNormalizedQuery(p.shortDesc, q) ||
        (p.barcode ? p.barcode.toLowerCase().includes(q.toLowerCase()) : false) ||
        (supplier ? matchesNormalizedQuery(supplier, q) : false) ||
        (cat ? matchesNormalizedQuery(cat.nameAr, q) : false) ||
        (sec ? matchesNormalizedQuery(sec.nameAr, q) : false)
      );
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.priceYER - b.priceYER);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.priceYER - a.priceYER);
    }
    if (sortBy === 'discount') {
      const getPct = (p: (typeof filtered)[number]) =>
        p.originalPriceYER && p.originalPriceYER > p.priceYER
          ? (p.originalPriceYER - p.priceYER) / p.originalPriceYER
          : 0;
      return [...filtered].sort((a, b) => getPct(b) - getPct(a));
    }
    return [...filtered].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [visibleProducts, searchQuery, activeMainSection, sortBy, productCategories, storeMainSections]);

  const displayedCatalog = useMemo(() => {
    if (showAllCatalog || searchQuery.trim() !== '') return catalogProducts;
    return catalogProducts.slice(0, 9);
  }, [catalogProducts, showAllCatalog, searchQuery]);

  const featuredProducts = useMemo(
    () => visibleProducts.filter((p) => p.featured),
    [visibleProducts]
  );

  const bestSellerProducts = useMemo(() => {
    return [...visibleProducts]
      .filter((p) => p.inStock)
      .sort((a, b) => {
        const revA = getProductReviews(a.id);
        const revB = getProductReviews(b.id);
        const avgA = revA.length ? revA.reduce((s, r) => s + r.rating, 0) / revA.length : 0;
        const avgB = revB.length ? revB.reduce((s, r) => s + r.rating, 0) / revB.length : 0;
        if (avgB !== avgA) return avgB - avgA;
        if (revB.length !== revA.length) return revB.length - revA.length;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      })
      .slice(0, 10);
  }, [visibleProducts, getProductReviews]);

  const activeRemindersCount = medicationReminders.filter((r) => r.active).length;
  const freeThreshold = formatPrice(localizedConfig.payment.freeDeliveryThresholdYER);

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#141720] pb-8">
      {/* 1. Reference Diagonal Hero Section */}
      <section
        aria-label={t('store.title')}
        className="relative overflow-hidden bg-white dark:bg-[#1B202C] border-b border-[#EAECF0] dark:border-[#2C3344]"
      >
        {/* Ambient Emerald Glow Blobs */}
        <div
          aria-hidden="true"
          className="nodsec-pulse-glow pointer-events-none absolute -top-24 start-12 h-72 w-72 rounded-full bg-[#6CBE45]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="nodsec-float-reverse pointer-events-none absolute -bottom-24 end-16 h-64 w-64 rounded-full bg-[#006464]/10 blur-3xl"
        />

        {/* Diagonal Cutout Surface & Green Swoosh SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 540"
          preserveAspectRatio="none"
          className={`pointer-events-none hidden lg:block absolute inset-y-0 start-0 h-full w-full z-10 text-white dark:text-[#1B202C] ${
            isRTL ? '' : '-scale-x-100'
          }`}
        >
          <path
            fill="currentColor"
            d="M0,0 L1440,0 L1440,540 L785,540 C665,445 645,305 705,190 C755,95 720,30 620,0 Z"
          />
          <path
            fill="none"
            stroke="#6CBE45"
            strokeWidth="5"
            strokeLinecap="round"
            d="M620,0 C720,30 755,95 705,190 C645,305 665,445 785,540"
          />
        </svg>

        {/* Background Split Image Panel on Desktop End */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-y-0 end-0 w-[48%] z-0 overflow-hidden bg-[#E9F5E3] dark:bg-[#004E4E]/30"
        >
          <img
            src={pharmacyHeroImg}
            alt=""
            className="aura-hero-img-anim h-full w-full object-cover object-center opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#004E4E]/45 via-transparent to-[#006464]/15" />
        </div>

        {/* Hero Inner Content */}
        <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-7 space-y-5 text-start">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
                <Sparkles className="w-4 h-4 text-[#6CBE45]" />
                <span>
                  {lang === 'ar'
                    ? 'صيدلية نوديسك كلينك الإلكترونية · صنعاء'
                    : 'NODISC Clinic Online Pharmacy · Sana’a'}
                </span>
              </div>

              <h1 className="aura-text-anim font-display text-3xl sm:text-4xl lg:text-[42px] font-black text-[#292933] dark:text-[#F8FAFC] leading-[1.22]">
                {lang === 'ar' ? (
                  <>
                    كل ما تحتاجه من{' '}
                    <span className="aura-zigzag font-black" key={phraseIdx}>
                      {cyclingPhrases[phraseIdx]}
                    </span>{' '}
                    بإشراف طبي معتمد
                  </>
                ) : (
                  <>
                    Everything you need for{' '}
                    <span className="aura-zigzag font-black" key={phraseIdx}>
                      {cyclingPhrases[phraseIdx]}
                    </span>{' '}
                    under clinical review
                  </>
                )}
              </h1>

              <p className="aura-para-anim text-sm sm:text-base text-[#667085] dark:text-[#CBD5E1] max-w-xl leading-relaxed pt-1">
                {lang === 'ar'
                  ? 'دعامات طبية تخصصية، أدوية ومكملات أعصاب ومفاصل، وأجهزة تأهيل منزلي معتمدة مع توصيل سريع داخل صنعاء وخيارات دفع مرنة.'
                  : 'Orthopedic braces, nerve & joint supplements, daily pharmacy essentials, and home physiotherapy gear with prompt delivery and flexible payment.'}
              </p>

              {/* 3 Clear Single-Line Actions */}
              <div className="aura-actions-anim flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/store/prescription"
                  className="nodsec-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold text-white whitespace-nowrap"
                >
                  <FileUp className="w-4 h-4" />
                  <span>{t('nav.prescriptionOrder')}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => openPharmacistConsult()}
                  className="nodsec-btn-teal inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold text-white whitespace-nowrap"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'استشر الصيدلي' : 'Ask Pharmacist'}</span>
                </button>

                <a
                  href="#catalog"
                  className="nodsec-btn-outline inline-flex items-center gap-2 rounded-xl border border-[#006464]/30 dark:border-[#6CBE45]/40 bg-white dark:bg-[#141720] px-5 py-3 text-xs sm:text-sm font-extrabold text-[#006464] dark:text-[#ACEC98] hover:border-[#6CBE45] whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تصفح المنتجات' : 'Shop Catalog'}</span>
                </a>
              </div>

              {/* Clean Text Trust Metadata (dot-separated, zero pills) */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#667085] dark:text-[#94A3B8] pt-1">
                <span className="inline-flex items-center gap-1 text-[#006464] dark:text-[#ACEC98]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6CBE45]" />
                  <span>{lang === 'ar' ? 'إشراف صيدلاني مباشر' : 'Pharmacist Reviewed'}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#6CBE45]" />
                  <span>
                    {lang === 'ar'
                      ? `توصيل مجاني فوق ${freeThreshold}`
                      : `Free delivery over ${freeThreshold}`}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'ar' ? 'كريمي، محافظ يمينة، أو عند الاستلام' : 'Wallets & Cash on Delivery'}</span>
              </div>
            </div>

            {/* Mobile/Tablet Preview Frame */}
            <div className="lg:hidden overflow-hidden rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] shadow-sm">
              <SafeImage
                src={pharmacyHeroImg}
                alt={lang === 'ar' ? 'صيدلية نوديسك كلينك' : 'NODISC Clinic Pharmacy'}
                aspectClass="aspect-[16/9]"
              />
            </div>
          </div>

          {/* Compact Smart Pharmacy Utility Strip */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={openBarcodeScanner}
              className="text-start rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-3.5 hover:border-[#6CBE45] transition-colors flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] inline-flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] truncate">
                  {lang === 'ar' ? 'مسح الباركود' : 'Barcode Scan'}
                </span>
                <span className="block text-[11px] text-[#667085] dark:text-[#94A3B8] truncate">
                  {lang === 'ar' ? 'بحث فوري برقم المنتج' : 'Camera or product SKU'}
                </span>
              </div>
            </button>

            <Link
              to="/store/account?tab=reminders"
              className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-3.5 hover:border-[#6CBE45] transition-colors flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#ECF8F1] dark:bg-[#006464]/45 text-[#039D55] dark:text-[#ACEC98] inline-flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] truncate">
                  {lang === 'ar' ? 'منبه الأدوية' : 'Med Reminders'}
                </span>
                <span className="font-tabular block text-[11px] text-[#667085] dark:text-[#94A3B8] truncate">
                  {activeRemindersCount > 0
                    ? lang === 'ar'
                      ? `${activeRemindersCount} تنبيه نشط`
                      : `${activeRemindersCount} active`
                    : lang === 'ar'
                    ? 'جدولة مواعيد الجرعات'
                    : 'Schedule daily doses'}
                </span>
              </div>
            </Link>

            <Link
              to="/store/account?tab=wallet"
              className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-3.5 hover:border-[#6CBE45] transition-colors flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#6CBE45] dark:text-[#ACEC98] inline-flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] truncate">
                  {lang === 'ar' ? 'نقاطي والمحفظة' : 'Loyalty & Wallet'}
                </span>
                <span className="font-tabular block text-[11px] font-bold text-[#006464] dark:text-[#ACEC98] truncate">
                  {loyaltyPoints} {lang === 'ar' ? 'نقطة' : 'pts'} · {formatPrice(walletBalanceYER)}
                </span>
              </div>
            </Link>

            <Link
              to="/store/account?tab=orders"
              className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-3.5 hover:border-[#6CBE45] transition-colors flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] inline-flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] truncate">
                  {lang === 'ar' ? 'تتبع الطلبات' : 'Track Orders'}
                </span>
                <span className="font-tabular block text-[11px] text-[#667085] dark:text-[#94A3B8] truncate">
                  {lang === 'ar'
                    ? `${allOrders.length} طلب في السجل`
                    : `${allOrders.length} order${allOrders.length === 1 ? '' : 's'} tracked`}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Partner Brands Infinite Marquee */}
      <StoreBrandsMarquee />

      {/* 3. Store Main Categories Horizontal Carousel */}
      <StoreCategoryCarousel />

      {/* 4. Offers Showcase Banner + 3-Col Discounted Grid */}
      <StoreHomeOffersTeaser />

      {/* 5. Main Interactive Store Catalog */}
      <section
        id="catalog"
        aria-label={lang === 'ar' ? 'كتالوج منتجات الصيدلية' : 'Pharmacy Product Catalog'}
        className="py-8 sm:py-12 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <AnimatedSectionHeading
          eyebrow={lang === 'ar' ? 'الكتالوج الكامل' : 'STORE CATALOG'}
          title={lang === 'ar' ? 'أحدث المنتجات الصيدلانية والتأهيلية' : 'Pharmacy & Rehab Catalog'}
          subtitle={
            lang === 'ar'
              ? 'ابحث بالاسم أو المادة الفعالة أو الباركود، أو صفِّ حسب القسم والسعر.'
              : 'Search by product name, SKU, or supplier and filter across pharmacy sections.'
          }
          viewAllTo="/store/category/all"
          viewAllLabel={`${t('store.allProducts')} (${visibleProducts.length})`}
        />

        {/* Search + Filter + Sort Card */}
        <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-4 space-y-4 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#667085] absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('store.searchPlaceholder')}
                  aria-label={t('store.searchPlaceholder')}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm text-[#292933] dark:text-[#F8FAFC] outline-none focus:border-[#6CBE45]"
                />
              </div>
              <button
                type="button"
                onClick={openBarcodeScanner}
                aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Scan Barcode'}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#6CBE45]/40 bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] hover:bg-[#6CBE45] hover:text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <QrCode className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'باركود' : 'Barcode'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-2.5">
              <span className="font-tabular text-xs font-bold text-[#667085] dark:text-[#94A3B8] whitespace-nowrap">
                {lang === 'ar'
                  ? `${catalogProducts.length} منتج`
                  : `${catalogProducts.length} items`}
              </span>
              <CustomSelect
                ariaLabel={t('store.filter.sortBy')}
                size="sm"
                variant="store"
                mobileBottomSheet={false}
                value={sortBy}
                onChange={(val) => setSortBy(val as HomeSortOption)}
                className="w-44 sm:w-48"
                options={[
                  { value: 'featured', label: t('store.filter.sortFeatured') },
                  { value: 'price-asc', label: t('store.filter.sortPriceAsc') },
                  { value: 'price-desc', label: t('store.filter.sortPriceDesc') },
                  {
                    value: 'discount',
                    label: lang === 'ar' ? 'الأعلى خصماً' : 'Highest Discount',
                  },
                ]}
              />
            </div>
          </div>

          <ScrollableFilterBar
            surface="inset"
            variant="store"
            ariaLabel={lang === 'ar' ? 'تصفية حسب القسم الرئيسي' : 'Filter by store section'}
          >
            <button
              type="button"
              onClick={() => setActiveMainSection('all')}
              className={getFilterTabClass(activeMainSection === 'all', true, 'store')}
            >
              <span>{lang === 'ar' ? 'جميع الأقسام' : 'All Sections'}</span>
              <span className="font-tabular ms-1.5 opacity-80">({visibleProducts.length})</span>
            </button>
            {storeMainSections.map((sec) => {
              const secCount = visibleProducts.filter((p) => p.mainSectionId === sec.id).length;
              const isActive = activeMainSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveMainSection(sec.id)}
                  className={getFilterTabClass(isActive, true, 'store')}
                >
                  <span>{lang === 'ar' ? sec.nameAr : sec.nameEn}</span>
                  <span className="font-tabular ms-1.5 opacity-80">({secCount})</span>
                </button>
              );
            })}
          </ScrollableFilterBar>
        </div>

        {/* 3-Column Reference Horizontal Card Grid */}
        {displayedCatalog.length === 0 ? (
          <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#292933] dark:text-[#F8FAFC]">
              {t('common.noResults')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveMainSection('all');
                setSortBy('featured');
              }}
              className="inline-flex px-5 py-2.5 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold transition-colors"
            >
              {t('common.reset')}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedCatalog.map((prd) => (
                <StoreProductHorizontalCard key={prd.id} product={prd} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {catalogProducts.length > 9 && !searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAllCatalog((v) => !v)}
                  className="nodsec-btn-outline rounded-xl border border-[#006464]/30 dark:border-[#6CBE45]/40 bg-white dark:bg-[#1B202C] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-[#006464] dark:text-[#ACEC98]"
                >
                  {showAllCatalog
                    ? lang === 'ar'
                      ? 'عرض أقل'
                      : 'Show Fewer'
                    : lang === 'ar'
                    ? `عرض كل النتائج هنا (${catalogProducts.length})`
                    : `Expand All (${catalogProducts.length})`}
                </button>
              )}

              <Link
                to="/store/category/all"
                className="nodsec-btn-teal inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white"
              >
                <span>
                  {t('store.allProducts')} ({visibleProducts.length})
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* 6. Featured Products Row Carousel */}
      <StoreProductRowCarousel
        eyebrow={lang === 'ar' ? 'اختيارات الأطباء' : 'FEATURED SELECTIONS'}
        title={lang === 'ar' ? 'منتجات مميزة وموصى بها' : 'Featured Clinical Essentials'}
        subtitle={
          lang === 'ar'
            ? 'أهم الدعامات والمكملات التي يوصي بها أطباء العمود الفقري والتأهيل.'
            : 'Recommended spine braces, joint formulas, and recovery gear.'
        }
        products={featuredProducts}
        viewAllTo="/store/category/all"
        viewAllLabel={lang === 'ar' ? 'تصفح الكل' : 'View All'}
      />

      {/* 7. Top Rated / Best Sellers Row Carousel */}
      <StoreProductRowCarousel
        eyebrow={lang === 'ar' ? 'الأكثر طلباً وتقييماً' : 'PATIENT FAVORITES'}
        title={lang === 'ar' ? 'الأكثر طلباً في صيدلية نوديسك' : 'Most Requested Products'}
        subtitle={
          lang === 'ar'
            ? 'المنتجات المتوفرة الأعلى تقييماً وثقة بين مرضى المركز.'
            : 'In-stock favorites trusted and reviewed by clinic patients.'
        }
        products={bestSellerProducts}
        viewAllTo="/store/offers"
        viewAllLabel={lang === 'ar' ? 'تصفح العروض' : 'Browse Deals'}
      />
    </div>
  );
};

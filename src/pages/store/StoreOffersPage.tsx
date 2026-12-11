import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Copy,
  Percent,
  ShoppingBag,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { STORE_COUPONS, useClinic } from '../../context/ClinicContext';
import { useStoreUI } from '../../context/StoreUIContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { getFilterTabClass, ScrollableFilterBar } from '../../components/ScrollableFilterBar';
import { StoreProductHorizontalCard } from '../../components/store/StoreProductHorizontalCard';
import {
  getDaysRemaining,
  isProductOnOffer,
  OfferCadence,
  resolveOfferCadence,
} from '../../utils/offers';
import { CustomSelect } from '../../components/ui/select';

type OfferTypeFilter = 'all' | 'discount' | 'bundle' | 'medical';
type CadenceFilter = 'all' | OfferCadence;

export const StoreOffersPage: React.FC = () => {
  const { lang, isRTL, t, storeMainSections, products } = useLanguage();
  const { formatPrice, cartCount, cartSubtotalYER } = useClinic();
  const { openCartDrawer } = useStoreUI();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCadenceParam = searchParams.get('type');
  const [cadenceFilter, setCadenceFilter] = useState<CadenceFilter>(
    initialCadenceParam === 'daily' || initialCadenceParam === 'seasonal'
      ? initialCadenceParam
      : 'all'
  );
  const [offerTypeFilter, setOfferTypeFilter] = useState<OfferTypeFilter>('all');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const discountedProducts = useMemo(
    () => products.filter((p) => p.visible !== false && isProductOnOffer(p)),
    [products]
  );

  const dailyOffersCount = useMemo(
    () => discountedProducts.filter((p) => resolveOfferCadence(p) === 'daily').length,
    [discountedProducts]
  );

  const seasonalOffersCount = useMemo(
    () => discountedProducts.filter((p) => resolveOfferCadence(p) === 'seasonal').length,
    [discountedProducts]
  );

  const cadenceScopedOffers = useMemo(() => {
    if (cadenceFilter === 'all') return discountedProducts;
    return discountedProducts.filter((p) => resolveOfferCadence(p) === cadenceFilter);
  }, [discountedProducts, cadenceFilter]);

  const visibleOffers = useMemo(() => {
    return cadenceScopedOffers.filter((p) => {
      if (selectedSectionId !== 'all' && p.mainSectionId !== selectedSectionId) return false;
      if (offerTypeFilter !== 'all') {
        const resolvedType = p.offerType || 'discount';
        if (resolvedType !== offerTypeFilter) return false;
      }
      return true;
    });
  }, [cadenceScopedOffers, selectedSectionId, offerTypeFilter]);

  const handleCadenceSelect = (next: CadenceFilter) => {
    setCadenceFilter(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('type');
    } else {
      nextParams.set('type', next);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard permission errors in sandboxed iframes
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode((curr) => (curr === code ? null : curr)), 1800);
  };

  const offerTypeOptions: { id: OfferTypeFilter; ar: string; en: string }[] = [
    { id: 'all', ar: 'جميع الأنواع', en: 'All Categories' },
    { id: 'discount', ar: 'خصومات مئوية', en: 'Percentage Discounts' },
    { id: 'bundle', ar: 'باقات التوفير', en: 'Value Bundles' },
    { id: 'medical', ar: 'المستلزمات الطبية', en: 'Medical & Rehab' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: t('nav.store'), to: '/store' },
              { label: t('store.offers.title') },
            ]}
          />
          <div className="flex items-center gap-2.5 mt-1">
            <span className="w-10 h-10 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 border border-[#6CBE45]/40 text-[#006464] dark:text-[#ACEC98] inline-flex items-center justify-center shrink-0">
              <Percent className="w-5 h-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-[#292933] dark:text-[#F8FAFC]">
              {t('store.offers.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#667085] dark:text-[#94A3B8] mt-2 max-w-2xl">
            {t('store.offers.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/store"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            <span>{t('store.offers.backToStore')}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            className="nodsec-btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold font-tabular whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {t('nav.cart')} ({cartCount}) · {formatPrice(cartSubtotalYER)}
            </span>
          </button>
        </div>
      </div>

      {/* Verified Coupons Click-to-Copy Strip */}
      {STORE_COUPONS.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-l from-[#006464] to-[#039D55] p-4 sm:p-5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ACEC98]">
              <Tag className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'كوبونات خصم فعّالة عند الدفع' : 'Active Checkout Coupons'}</span>
            </span>
            <p className="text-xs text-white/90">
              {lang === 'ar'
                ? 'انسخ الكود واضغط تطبيقه داخل سلة التسوق للاستفادة من الخصم الإضافي.'
                : 'Copy any active code and apply it in your cart drawer or checkout summary.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {STORE_COUPONS.map((c) => {
              const isCopied = copiedCode === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleCopyCoupon(c.code)}
                  title={lang === 'ar' ? c.titleAr : c.titleEn}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/25 bg-white/12 hover:bg-white/20 text-xs font-extrabold transition-colors"
                >
                  <span className="font-mono" dir="ltr">
                    {c.code}
                  </span>
                  <span className="text-[11px] text-[#ACEC98]">
                    {lang === 'ar' ? c.titleAr : c.titleEn}
                  </span>
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-[#ACEC98]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cadence Switcher Cards (Zero Fake Timers) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => handleCadenceSelect('all')}
          className={`text-start p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
            cadenceFilter === 'all'
              ? 'bg-[#006464] text-white border-[#006464] shadow-md'
              : 'bg-white dark:bg-[#1B202C] border-[#EAECF0] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm">
              <Percent
                className={`w-4 h-4 ${cadenceFilter === 'all' ? 'text-[#ACEC98]' : 'text-[#6CBE45]'}`}
              />
              <span>{lang === 'ar' ? 'جميع العروض المتاحة' : 'All Active Offers'}</span>
            </div>
            <p
              className={`text-xs ${
                cadenceFilter === 'all' ? 'text-white/85' : 'text-[#667085] dark:text-[#94A3B8]'
              }`}
            >
              {lang === 'ar'
                ? 'استعراض كافة التخفيضات الدوائية والتأهيلية'
                : 'Browse all verified pharmacy & rehab deals'}
            </p>
          </div>
          <span
            className={`font-tabular px-2.5 py-1 rounded-xl text-xs font-extrabold shrink-0 ${
              cadenceFilter === 'all'
                ? 'bg-white/15 text-white'
                : 'bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98]'
            }`}
          >
            {discountedProducts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCadenceSelect('daily')}
          className={`text-start p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
            cadenceFilter === 'daily'
              ? 'bg-gradient-to-br from-[#6CBE45] to-[#039D55] text-white border-[#6CBE45] shadow-md'
              : 'bg-white dark:bg-[#1B202C] border-[#EAECF0] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm">
              <Zap className="w-4 h-4" />
              <span>{lang === 'ar' ? 'العروض اليومية السريعة' : 'Daily Flash Offers'}</span>
            </div>
            <p
              className={`text-xs ${
                cadenceFilter === 'daily' ? 'text-white/90' : 'text-[#667085] dark:text-[#94A3B8]'
              }`}
            >
              {lang === 'ar'
                ? 'تخفيضات مختارة متجددة يومياً على مستلزمات العناية'
                : 'Selected daily price drops across essentials'}
            </p>
          </div>
          <span
            className={`font-tabular px-2.5 py-1 rounded-xl text-xs font-extrabold shrink-0 ${
              cadenceFilter === 'daily'
                ? 'bg-white/20 text-white'
                : 'bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98]'
            }`}
          >
            {dailyOffersCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCadenceSelect('seasonal')}
          className={`text-start p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
            cadenceFilter === 'seasonal'
              ? 'bg-gradient-to-br from-[#006464] to-[#039D55] text-white border-[#006464] shadow-md'
              : 'bg-white dark:bg-[#1B202C] border-[#EAECF0] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>{lang === 'ar' ? 'العروض الموسمية' : 'Seasonal Promotions'}</span>
            </div>
            <p
              className={`text-xs ${
                cadenceFilter === 'seasonal' ? 'text-white/90' : 'text-[#667085] dark:text-[#94A3B8]'
              }`}
            >
              {lang === 'ar'
                ? 'باقات الوقاية والعناية والتأهيل بتواريخ محددة'
                : 'Extended seasonal care & rehab promotions'}
            </p>
          </div>
          <span
            className={`font-tabular px-2.5 py-1 rounded-xl text-xs font-extrabold shrink-0 ${
              cadenceFilter === 'seasonal'
                ? 'bg-white/20 text-white'
                : 'bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98]'
            }`}
          >
            {seasonalOffersCount}
          </span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
        <div className="min-w-0 flex-1">
          <ScrollableFilterBar
            surface="inset"
            variant="store"
            ariaLabel={lang === 'ar' ? 'تصفية العروض حسب النوع' : 'Filter offers by type'}
          >
            {offerTypeOptions.map((opt) => {
              const count =
                opt.id === 'all'
                  ? cadenceScopedOffers.length
                  : cadenceScopedOffers.filter((p) => (p.offerType || 'discount') === opt.id)
                      .length;
              const isActive = offerTypeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOfferTypeFilter(opt.id)}
                  className={getFilterTabClass(isActive, false, 'store')}
                >
                  <span>{lang === 'ar' ? opt.ar : opt.en}</span>
                  <span className="font-tabular ms-1.5 opacity-80">({count})</span>
                </button>
              );
            })}
          </ScrollableFilterBar>
        </div>

        <div className="flex items-center gap-2.5">
          <CustomSelect
            ariaLabel={lang === 'ar' ? 'تصنيف حسب المجموعة' : 'Filter by group'}
            size="sm"
            variant="store"
            value={selectedSectionId}
            onChange={setSelectedSectionId}
            className="w-48 sm:w-56"
            options={[
              {
                value: 'all',
                label: lang === 'ar' ? 'كل المجموعات' : 'All Store Groups',
              },
              ...storeMainSections
                .map((sec) => {
                  const count = cadenceScopedOffers.filter((p) => p.mainSectionId === sec.id).length;
                  if (count === 0) return null;
                  return {
                    value: sec.id,
                    label: `${lang === 'ar' ? sec.nameAr : sec.nameEn || sec.nameAr} (${count})`,
                  };
                })
                .filter((x): x is { value: string; label: string } => x !== null),
            ]}
          />

          <span className="font-tabular text-xs font-bold text-[#667085] dark:text-[#94A3B8] whitespace-nowrap">
            {lang === 'ar'
              ? `${visibleOffers.length} عرض متاح`
              : `${visibleOffers.length} active offers`}
          </span>
        </div>
      </div>

      {/* Discounted Horizontal Product Cards */}
      {visibleOffers.length === 0 ? (
        <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-12 text-center space-y-3">
          <p className="text-sm font-bold text-[#292933] dark:text-[#F8FAFC]">{t('store.offers.empty')}</p>
          <button
            type="button"
            onClick={() => {
              handleCadenceSelect('all');
              setOfferTypeFilter('all');
              setSelectedSectionId('all');
            }}
            className="inline-flex px-5 py-2.5 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold transition-colors"
          >
            {t('common.reset')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleOffers.map((prd) => {
            const daysLeft = getDaysRemaining(prd.offerExpiresAt);
            const offerLabel =
              lang === 'ar' ? prd.offerLabelAr : prd.offerLabelEn || prd.offerLabelAr;
            return (
              <div key={prd.id} className="space-y-1.5">
                <StoreProductHorizontalCard product={prd} />
                {(offerLabel || prd.offerExpiresAt) && (
                  <div className="flex items-center justify-between gap-2 px-2 text-[11px] text-[#667085] dark:text-[#94A3B8]">
                    <span className="font-bold text-[#006464] dark:text-[#ACEC98] truncate">
                      {offerLabel}
                    </span>
                    {prd.offerExpiresAt && (
                      <span className="inline-flex items-center gap-1 font-tabular shrink-0">
                        <CalendarClock className="w-3 h-3 text-[#6CBE45]" />
                        <span dir="ltr">{prd.offerExpiresAt}</span>
                        {daysLeft !== null && (
                          <span>({daysLeft} {lang === 'ar' ? 'يوم' : 'd'})</span>
                        )}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

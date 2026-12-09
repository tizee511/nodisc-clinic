import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BellRing,
  QrCode,
  Search,
  Stethoscope,
  Truck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { calculateProductLoyaltyPoints, useClinic } from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { SafeImage } from '../../components/SafeImage';
import { StoreOffersCarousel } from '../../components/store/StoreOffersCarousel';
import { StoreMainGroupCard } from '../../components/store/StoreMainGroupCard';
import { StoreMainGroupsFilterBar } from '../../components/store/StoreMainGroupsFilterBar';
import { StockStatusBadge } from '../../components/store/StockStatusBadge';
import { BarcodeScannerModal } from '../../components/store/BarcodeScannerModal';
import { PharmacistConsultModal } from '../../components/store/PharmacistConsultModal';

export const StoreHomePage: React.FC = () => {
  const { lang, isRTL, t, storeMainSections, productCategories, products } = useLanguage();
  const { formatPrice, loyaltyPoints, walletBalanceYER, medicationReminders, allOrders } =
    useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMainSection, setActiveMainSection] = useState<string>('all');
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const displayedSections = useMemo(() => {
    if (activeMainSection === 'all') return storeMainSections;
    return storeMainSections.filter((s) => s.id === activeMainSection);
  }, [storeMainSections, activeMainSection]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      if (activeMainSection !== 'all' && p.mainSectionId !== activeMainSection) return false;
      const cat = productCategories.find((c) => c.id === p.categoryId);
      const sec = storeMainSections.find((s) => s.id === p.mainSectionId);
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (cat && cat.nameAr.toLowerCase().includes(q)) ||
        (sec && sec.nameAr.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, products, productCategories, storeMainSections, activeMainSection]);

  const activeRemindersCount = medicationReminders.filter((r) => r.active).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-8">
      <div className="space-y-4">
        <Breadcrumbs items={[{ label: t('nav.store') }]} />
        <h1 className="sr-only">{t('store.title')}</h1>

        {/* Auto-Sliding Offers Carousel at the very head of the Store Page */}
        <StoreOffersCarousel />

        {/* Smart Pharmacy Feature Quick-Access Strip */}
        <section
          aria-label={lang === 'ar' ? 'مزايا صيدلية نوديسك الذكية' : 'Smart Pharmacy Features'}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <button
            type="button"
            onClick={() => setBarcodeOpen(true)}
            className="btn-interactive text-start rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 hover:border-[#0284C7]/55 shadow-2xs flex items-center gap-3"
          >
            <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/80 text-[#0F4C5C] inline-flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <span className="block font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                {lang === 'ar' ? 'البحث بالباركود' : 'Barcode Scan'}
              </span>
              <span className="block text-[11px] text-slate-500 truncate">
                {lang === 'ar' ? 'كاميرا أو رقم المنتج' : 'Camera or product code'}
              </span>
            </div>
          </button>

          <Link
            to="/store/account?tab=reminders"
            className="btn-interactive rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 hover:border-[#0284C7]/55 shadow-2xs flex items-center gap-3"
          >
            <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 inline-flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <span className="block font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                {lang === 'ar' ? 'منبه الأدوية' : 'Med Reminders'}
              </span>
              <span className="block text-[11px] text-slate-500 truncate tabular-nums">
                {activeRemindersCount > 0
                  ? lang === 'ar'
                    ? `${activeRemindersCount} تنبيه نشط`
                    : `${activeRemindersCount} active schedules`
                  : lang === 'ar'
                  ? 'اضبط مواعيد الجرعات'
                  : 'Schedule daily doses'}
              </span>
            </div>
          </Link>

          <Link
            to="/store/account?tab=wallet"
            className="btn-interactive rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 hover:border-[#0284C7]/55 shadow-2xs flex items-center gap-3"
          >
            <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 inline-flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <span className="block font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                {lang === 'ar' ? 'نقاطي والمحفظة' : 'Loyalty & Wallet'}
              </span>
              <span className="block text-[11px] text-emerald-700 font-semibold truncate tabular-nums">
                {loyaltyPoints} {lang === 'ar' ? 'نقطة' : 'pts'} · {formatPrice(walletBalanceYER)}
              </span>
            </div>
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-3 shadow-2xs grid grid-cols-2 gap-1.5 items-stretch">
            <Link
              to="/store/account?tab=orders"
              className="btn-interactive rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200/80 px-2 py-1.5 flex flex-col items-center justify-center text-center gap-1"
            >
              <Truck className="w-4 h-4 text-[#0F4C5C]" />
              <span className="text-[11px] font-bold text-slate-800 leading-tight">
                {lang === 'ar' ? `تتبع (${allOrders.length})` : `Track (${allOrders.length})`}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setConsultOpen(true)}
              className="btn-interactive rounded-xl bg-sky-50/70 hover:bg-[#0F4C5C] border border-sky-200/80 text-[#0F4C5C] hover:text-white px-2 py-1.5 flex flex-col items-center justify-center text-center gap-1 transition-colors"
            >
              <Stethoscope className="w-4 h-4" />
              <span className="text-[11px] font-bold leading-tight">
                {lang === 'ar' ? 'استشر صيدلي' : 'Ask Rx'}
              </span>
            </button>
          </div>
        </section>

        {/* Prominent Store Main Groups Filter Bar + Search & Barcode */}
        <StoreMainGroupsFilterBar
          selectedMainSectionId={activeMainSection}
          onSelectMainSection={setActiveMainSection}
          headerAction={
            <div className="flex items-center gap-2 w-full lg:w-96">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('store.searchPlaceholder')}
                  aria-label={t('store.searchPlaceholder')}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:border-[#0F4C5C] shadow-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setBarcodeOpen(true)}
                aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Barcode search'}
                title={lang === 'ar' ? 'البحث بالباركود' : 'Barcode search'}
                className="btn-interactive min-w-[42px] min-h-[42px] px-3 py-2.5 rounded-xl border border-[#0F4C5C]/25 bg-sky-50 hover:bg-[#0F4C5C] text-[#0F4C5C] hover:text-white inline-flex items-center justify-center gap-1.5 text-xs font-bold shrink-0 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'باركود' : 'Barcode'}</span>
              </button>
            </div>
          }
        />
      </div>

      {/* Search Results View OR Standalone Groups Layout */}
      {searchQuery.trim() ? (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-2xl text-slate-900">
              {lang === 'ar'
                ? `نتائج البحث في المتجر (${searchResults.length})`
                : `Store Search Results (${searchResults.length})`}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveMainSection('all');
              }}
              className="text-sm font-semibold text-[#0F4C5C] hover:underline"
            >
              {t('common.reset')}
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-800">{t('common.noResults')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {searchResults.map((prd) => {
                const cat = productCategories.find((c) => c.id === prd.categoryId);
                const hasDiscount =
                  prd.originalPriceYER !== undefined && prd.originalPriceYER > prd.priceYER;
                const earnPts = calculateProductLoyaltyPoints(prd.priceYER);
                return (
                  <Link
                    key={prd.id}
                    to={`/store/product/${prd.slug}`}
                    className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F4C5C]/40"
                  >
                    <div>
                      <SafeImage src={prd.image} alt={prd.name} aspectClass="aspect-[4/3]" />
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="truncate">{cat?.nameAr}</span>
                          {prd.barcode && (
                            <span dir="ltr" className="font-mono text-[10px] text-slate-400">
                              {prd.barcode}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-semibold text-base text-slate-900 group-hover:text-[#0F4C5C] line-clamp-2">
                          {prd.name}
                        </h3>
                        <p className="text-xs text-slate-500">{prd.unit}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          +{earnPts} {lang === 'ar' ? 'نقطة ولاء' : 'pts'}
                        </span>
                      </div>
                    </div>
                    <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-slate-100">
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-sm text-[#0F4C5C] tabular-nums">
                          {formatPrice(prd.priceYER)}
                        </span>
                        {hasDiscount && (
                          <span className="text-[11px] text-slate-400 line-through tabular-nums">
                            {formatPrice(prd.originalPriceYER!)}
                          </span>
                        )}
                      </div>
                      <StockStatusBadge product={prd} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-8">
          {displayedSections.map((sec) => {
            const subCats = productCategories.filter((c) => c.mainSectionId === sec.id);
            const secProducts = products.filter((p) => p.mainSectionId === sec.id);

            return (
              <StoreMainGroupCard
                key={sec.id}
                section={sec}
                subCategories={subCats}
                products={secProducts}
                hideGroupHeader={activeMainSection !== 'all'}
              />
            );
          })}

          <div className="text-center pt-2">
            <Link
              to="/store/category/all"
              className="btn-interactive btn-sheen inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#0284C7] text-white border border-sky-300/40 text-sm font-bold shadow-[0_8px_20px_-6px_rgba(15,76,92,0.45)]"
            >
              <span>
                {t('store.allProducts')} ({products.length})
              </span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      <BarcodeScannerModal isOpen={barcodeOpen} onClose={() => setBarcodeOpen(false)} />
      <PharmacistConsultModal isOpen={consultOpen} onClose={() => setConsultOpen(false)} />
    </div>
  );
};

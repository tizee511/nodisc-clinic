import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Flame, Tag } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { StoreProductHorizontalCard } from './StoreProductHorizontalCard';

export const StoreHomeOffersTeaser: React.FC = () => {
  const { lang, isRTL, products, storeMainSections, localizedConfig } = useLanguage();
  const { formatPrice } = useClinic();
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const dealProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.visible !== false &&
          p.inStock &&
          (p.isOnSale || (p.originalPriceYER !== undefined && p.originalPriceYER > p.priceYER))
      ),
    [products]
  );

  const maxDiscountPct = useMemo(() => {
    let best = 0;
    dealProducts.forEach((p) => {
      if (p.originalPriceYER && p.originalPriceYER > p.priceYER) {
        const pct = Math.round(((p.originalPriceYER - p.priceYER) / p.originalPriceYER) * 100);
        if (pct > best) best = pct;
      }
    });
    return best;
  }, [dealProducts]);

  const sectionsWithDeals = useMemo(
    () =>
      storeMainSections.filter((sec) =>
        dealProducts.some((p) => p.mainSectionId === sec.id)
      ),
    [storeMainSections, dealProducts]
  );

  const filteredDeals = useMemo(() => {
    if (selectedSectionId === 'all') return dealProducts.slice(0, 6);
    return dealProducts.filter((p) => p.mainSectionId === selectedSectionId).slice(0, 6);
  }, [dealProducts, selectedSectionId]);

  if (dealProducts.length === 0) return null;

  const freeThreshold = formatPrice(localizedConfig.payment.freeDeliveryThresholdYER);

  return (
    <section
      aria-label={lang === 'ar' ? 'العروض الخاصة والتخفيضات' : 'Special Store Offers'}
      className="py-4 sm:py-6 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5"
    >
      {/* Emerald/Teal Offers Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#006464] via-[#015555] to-[#039D55] px-5 py-6 sm:px-8 sm:py-8 text-white shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 right-10 h-48 w-48 rounded-full bg-[#ACEC98]/15 blur-2xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ACEC98]">
              <Flame className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'نوديسك كلينك · عروض صيدلانية حقيقية'
                  : 'NODISC Store · Verified Seasonal Deals'}
              </span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black leading-tight">
              {lang === 'ar'
                ? 'العروض الخاصة والتخفيضات الدوائية'
                : 'Special Pharmacy & Wellness Offers'}
            </h2>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              {lang === 'ar'
                ? `تخفيضات فعلية حتى ${maxDiscountPct}% على ${dealProducts.length} منتجات معتمدة، مع توصيل مجاني للطلبات فوق ${freeThreshold}.`
                : `Real savings up to ${maxDiscountPct}% across ${dealProducts.length} verified items, with free Sana'a delivery over ${freeThreshold}.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/12 border border-white/20 px-4 py-2.5 text-center backdrop-blur-xs">
              <span className="font-tabular block text-xl sm:text-2xl font-black text-[#ACEC98]">
                {maxDiscountPct}%
              </span>
              <span className="block text-[10px] font-bold text-white/85">
                {lang === 'ar' ? 'أعلى خصم' : 'Top Saving'}
              </span>
            </div>

            <Link
              to="/store/offers"
              className="nodsec-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold text-white whitespace-nowrap"
            >
              <Tag className="w-4 h-4" />
              <span>{lang === 'ar' ? 'عرض جميع العروض' : 'View All Offers'}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Category Filter Tabs Inside Offers Banner */}
        {sectionsWithDeals.length > 1 && (
          <div className="relative mt-5 pt-4 border-t border-white/15 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedSectionId('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                selectedSectionId === 'all'
                  ? 'bg-[#6CBE45] text-white shadow-xs'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {lang === 'ar' ? `الكل (${dealProducts.length})` : `All (${dealProducts.length})`}
            </button>

            {sectionsWithDeals.map((sec) => {
              const isActive = selectedSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#6CBE45] text-white shadow-xs'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {lang === 'ar' ? sec.nameAr : sec.nameEn}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Discounted Horizontal Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDeals.map((prod) => (
          <StoreProductHorizontalCard key={prod.id} product={prod} />
        ))}
      </div>
    </section>
  );
};

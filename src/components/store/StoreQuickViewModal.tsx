import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BellPlus,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Stethoscope,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { calculateProductLoyaltyPoints, useClinic } from '../../context/ClinicContext';
import { useDataStore } from '../../context/DataStoreContext';
import { cleanSupplierName, useStoreUI } from '../../context/StoreUIContext';
import { SafeImage } from '../SafeImage';
import { getAvailableStock, StockStatusBadge } from './StockStatusBadge';

export const StoreQuickViewModal: React.FC = () => {
  const { lang, isRTL, productCategories, storeMainSections, t } = useLanguage();
  const {
    addToCart,
    formatPrice,
    isInWishlist,
    toggleWishlist,
    addMedicationReminder,
  } = useClinic();
  const { getProductReviews } = useDataStore();
  const { quickViewProduct, closeQuickView, openCartDrawer, openPharmacistConsult } = useStoreUI();

  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [reminderAdded, setReminderAdded] = useState(false);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedOption(quickViewProduct.options?.[0]);
    setQuantity(1);
    setAddedFeedback(false);
    setReminderAdded(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [quickViewProduct, closeQuickView]);

  const reviews = useMemo(
    () => (quickViewProduct ? getProductReviews(quickViewProduct.id) : []),
    [quickViewProduct, getProductReviews]
  );

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const availableStock = getAvailableStock(product);
  const outOfStock = !product.inStock || availableStock <= 0;
  const inWishlist = isInWishlist(product.id);
  const supplierLabel = cleanSupplierName(product.supplier);
  const category = productCategories.find((c) => c.id === product.categoryId);
  const section = storeMainSections.find((s) => s.id === product.mainSectionId);
  const hasDiscount =
    product.originalPriceYER !== undefined && product.originalPriceYER > product.priceYER;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPriceYER! - product.priceYER) / product.originalPriceYER!) * 100)
    : 0;
  const earnablePts = calculateProductLoyaltyPoints(product.priceYER * quantity);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const handleAdd = () => {
    if (outOfStock) return;
    const res = addToCart(product.id, quantity, selectedOption);
    if (res.ok) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1400);
    }
  };

  const handleAddReminder = () => {
    addMedicationReminder({
      medicationName: product.name,
      dosageNote: product.shortDesc || product.unit,
      times: ['09:00', '21:00'],
      productId: product.id,
    });
    setReminderAdded(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#292933]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={closeQuickView}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] shadow-2xl"
      >
        {/* Top Close Bar */}
        <button
          type="button"
          onClick={closeQuickView}
          aria-label={lang === 'ar' ? 'إغلاق المعاينة' : 'Close Quick View'}
          className="absolute top-3.5 end-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 dark:bg-[#141720]/90 border border-[#EAECF0] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] shadow-xs transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image Column */}
          <div className="md:col-span-5 relative bg-[#F9FAFB] dark:bg-[#141720] p-4 sm:p-5 flex items-center justify-center">
            <div className="relative w-full overflow-hidden rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C]">
              <SafeImage
                src={product.image}
                alt={product.name}
                aspectClass="aspect-square"
                className={outOfStock ? 'grayscale opacity-75' : ''}
              />
              {discountPct > 0 && (
                <span
                  dir="ltr"
                  className="font-tabular absolute bottom-3 start-3 rounded-lg bg-[#6CBE45] px-2.5 py-1 text-xs font-extrabold text-white shadow-xs"
                >
                  -{discountPct}%
                </span>
              )}
              {outOfStock && (
                <span className="absolute top-3 start-3 rounded-lg bg-[#4B5563]/90 px-2.5 py-1 text-xs font-bold text-white">
                  {t('store.product.outOfStock')}
                </span>
              )}
            </div>
          </div>

          {/* Info & Action Column */}
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs pe-8">
                {supplierLabel && (
                  <span className="font-extrabold text-[#006464] dark:text-[#ACEC98]">
                    {supplierLabel}
                  </span>
                )}
                {(category || section) && (
                  <span className="text-[#667085] dark:text-[#94A3B8]">
                    · {category?.nameAr || section?.nameAr}
                  </span>
                )}
                {reviews.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#F79009] font-bold">
                    <Star className="w-3.5 h-3.5 fill-[#F79009]" />
                    <span className="font-tabular">{avgRating.toFixed(1)}</span>
                    <span className="text-[#667085] dark:text-[#94A3B8] font-normal">
                      ({reviews.length})
                    </span>
                  </span>
                )}
              </div>

              <h2 className="font-display text-lg sm:text-2xl font-black text-[#292933] dark:text-[#F8FAFC] leading-snug">
                {product.name}
              </h2>

              <p className="text-xs sm:text-sm text-[#667085] dark:text-[#CBD5E1] leading-relaxed">
                {product.fullDesc || product.shortDesc}
              </p>

              {/* Price & Stock Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-tabular text-2xl font-black text-[#006464] dark:text-[#ACEC98]">
                    {formatPrice(product.priceYER)}
                  </span>
                  {hasDiscount && (
                    <span className="font-tabular text-sm text-[#98A2B3] line-through">
                      {formatPrice(product.originalPriceYER!)}
                    </span>
                  )}
                </div>

                <StockStatusBadge product={product} />
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#667085] dark:text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1 text-[#006464] dark:text-[#ACEC98] font-bold">
                  <Award className="w-3.5 h-3.5 text-[#6CBE45]" />
                  <span>
                    +{earnablePts} {lang === 'ar' ? 'نقطة ولاء' : 'loyalty pts'}
                  </span>
                </span>
                {product.barcode && (
                  <span className="font-mono text-[11px]" dir="ltr">
                    SKU: {product.barcode}
                  </span>
                )}
              </div>

              {/* Variants / Options Selector */}
              {product.options && product.options.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="block text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                    {lang === 'ar' ? 'الخيار / المقاس:' : 'Variant / Size:'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.options.map((opt) => {
                      const active = selectedOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOption(opt)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                            active
                              ? 'border-[#6CBE45] bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98]'
                              : 'border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#CBD5E1] hover:border-[#6CBE45]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Qty + Add to Cart + Quick Actions */}
            <div className="space-y-3 pt-3 border-t border-[#EAECF0] dark:border-[#2C3344]">
              <div className="flex flex-wrap items-center gap-2.5">
                {!outOfStock && (
                  <div className="inline-flex items-center rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease'}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-tabular min-w-[34px] text-center text-sm font-extrabold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                      disabled={quantity >= availableStock}
                      aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase'}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C] disabled:opacity-40"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAdd}
                  className={`flex-1 min-w-[160px] min-h-[46px] rounded-xl px-5 py-2.5 text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 transition-all ${
                    outOfStock
                      ? 'bg-[#98A2B3] cursor-not-allowed'
                      : addedFeedback
                      ? 'bg-[#039D55] shadow-md'
                      : 'nodsec-btn-primary'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t('store.product.addedFeedback')}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {outOfStock
                          ? t('store.product.outOfStock')
                          : lang === 'ar'
                          ? 'إضافة إلى السلة'
                          : 'Add to Cart'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-pressed={inWishlist}
                  aria-label={lang === 'ar' ? 'حفظ في المفضلة' : 'Wishlist'}
                  className={`h-[46px] w-[46px] rounded-xl border inline-flex items-center justify-center transition-colors ${
                    inWishlist
                      ? 'border-[#6CBE45] bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#6CBE45]'
                      : 'border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#667085] hover:border-[#6CBE45] hover:text-[#6CBE45]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-[#6CBE45]' : ''}`} />
                </button>
              </div>

              {addedFeedback && (
                <button
                  type="button"
                  onClick={() => {
                    closeQuickView();
                    openCartDrawer();
                  }}
                  className="w-full py-2 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/40 text-[#006464] dark:text-[#ACEC98] text-xs font-extrabold hover:bg-[#6CBE45]/25 transition-colors"
                >
                  {lang === 'ar' ? 'عرض السلة وإتمام الطلب' : 'Open Cart & Checkout'}
                </button>
              )}

              {/* Utility Links Row: Ask Pharmacist + Reminder + Open Full Page */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeQuickView();
                      openPharmacistConsult(product);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] text-xs font-bold text-[#006464] dark:text-[#ACEC98] hover:border-[#6CBE45] transition-colors"
                  >
                    <Stethoscope className="w-3.5 h-3.5 text-[#6CBE45]" />
                    <span>{lang === 'ar' ? 'استشر الصيدلي' : 'Ask Pharmacist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddReminder}
                    disabled={reminderAdded}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] text-xs font-bold text-[#667085] dark:text-[#CBD5E1] hover:border-[#6CBE45] disabled:text-[#6CBE45] transition-colors"
                  >
                    <BellPlus className="w-3.5 h-3.5" />
                    <span>
                      {reminderAdded
                        ? lang === 'ar'
                          ? 'تمت إضافة منبه الجرعة'
                          : 'Reminder Saved'
                        : lang === 'ar'
                        ? 'منبه الجرعة'
                        : 'Dose Alert'}
                    </span>
                  </button>
                </div>

                <Link
                  to={`/store/product/${product.slug}`}
                  onClick={closeQuickView}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold transition-colors whitespace-nowrap"
                >
                  <span>{lang === 'ar' ? 'عرض صفحة المنتج الكاملة' : 'Open Full Product Page'}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

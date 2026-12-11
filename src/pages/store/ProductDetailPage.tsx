import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  BellRing,
  Check,
  Heart,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { calculateProductLoyaltyPoints, useClinic } from '../../context/ClinicContext';
import { useDataStore } from '../../context/DataStoreContext';
import { cleanSupplierName, useStoreUI } from '../../context/StoreUIContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { SafeImage } from '../../components/SafeImage';
import {
  ProductReviewsSection,
  StarRatingDisplay,
} from '../../components/store/ProductReviewsSection';
import { RelatedProductsCarousel } from '../../components/store/RelatedProductsCarousel';
import { StockStatusBadge } from '../../components/store/StockStatusBadge';
import { isProductOnOffer, resolveOfferCadence } from '../../utils/offers';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, products, productCategories, storeMainSections } = useLanguage();
  const {
    addToCart,
    formatPrice,
    isInWishlist,
    toggleWishlist,
    addMedicationReminder,
  } = useClinic();
  const { getProductReviews } = useDataStore();
  const { openCartDrawer, openPharmacistConsult } = useStoreUI();

  const product = products.find((p) => p.slug === slug || p.id === slug);

  const [selectedOption, setSelectedOption] = useState<string | undefined>(product?.options?.[0]);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [reminderSaved, setReminderSaved] = useState(false);

  React.useEffect(() => {
    setSelectedOption(product?.options?.[0]);
    setQty(1);
    setJustAdded(false);
    setAddError(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#292933] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'}
        </h1>
        <Link
          to="/store"
          className="nodsec-btn-primary inline-flex px-5 py-2.5 rounded-xl text-white text-sm font-extrabold"
        >
          {t('nav.store')}
        </Link>
      </div>
    );
  }

  const category = productCategories.find((c) => c.id === product.categoryId);
  const mainSection = storeMainSections.find((s) => s.id === product.mainSectionId);
  const supplierLabel = cleanSupplierName(product.supplier);
  const hasDiscount =
    product.originalPriceYER !== undefined && product.originalPriceYER > product.priceYER;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPriceYER! - product.priceYER) / product.originalPriceYER!) * 100)
    : 0;

  const productReviews = getProductReviews(product.id);
  const reviewCount = productReviews.length;
  const averageRating =
    reviewCount > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;

  const inWishlist = isInWishlist(product.id);

  const handleAdd = () => {
    const res = addToCart(product.id, qty, selectedOption);
    if (res.ok) {
      setAddError(null);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      setJustAdded(false);
      setAddError(res.message || t('store.product.maxReached'));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.store'), to: '/store' },
            ...(mainSection
              ? [{ label: mainSection.nameAr, to: `/store/category/${mainSection.slug}` }]
              : []),
            ...(category
              ? [{ label: category.nameAr, to: `/store/category/${category.slug}` }]
              : []),
            { label: product.name },
          ]}
        />

        <div className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start shadow-xs">
          {/* Product Gallery */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720]">
              <SafeImage
                src={product.image}
                alt={product.name}
                aspectClass="aspect-[4/3]"
              />
              {discountPct > 0 && (
                <span
                  dir="ltr"
                  className="font-tabular absolute bottom-3 start-3 px-2.5 py-1 rounded-lg bg-[#6CBE45] text-white text-xs font-extrabold shadow-xs"
                >
                  -{discountPct}%
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={inWishlist}
                aria-label={
                  inWishlist
                    ? lang === 'ar'
                      ? 'إزالة من القائمة المفضلة'
                      : 'Remove from favorites'
                    : lang === 'ar'
                    ? 'إضافة إلى القائمة المفضلة'
                    : 'Save to favorites'
                }
                className={`absolute top-3 end-3 w-10 h-10 rounded-xl border shadow-sm flex items-center justify-center transition-all ${
                  inWishlist
                    ? 'bg-[#E9F5E3] dark:bg-[#006464]/50 border-[#6CBE45] text-[#6CBE45]'
                    : 'bg-white/95 dark:bg-[#1B202C]/90 hover:border-[#6CBE45] border-[#EAECF0] dark:border-[#2C3344] text-[#667085] dark:text-[#CBD5E1] hover:text-[#6CBE45]'
                }`}
              >
                <Heart
                  className={`w-5 h-5 transition-transform ${
                    inWishlist ? 'fill-[#6CBE45] text-[#6CBE45] scale-105' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {supplierLabel && (
                  <Link
                    to={`/store/category/all?brand=${encodeURIComponent(supplierLabel)}`}
                    className="font-extrabold text-[#006464] dark:text-[#ACEC98] hover:underline"
                  >
                    {supplierLabel}
                  </Link>
                )}
                {supplierLabel && category && <span aria-hidden="true">·</span>}
                {category && (
                  <Link
                    to={`/store/category/${category.slug}`}
                    className="font-bold text-[#6CBE45] hover:underline"
                  >
                    {category.nameAr}
                  </Link>
                )}
              </div>

              <h1 className="font-display font-black text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC] mt-1.5">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 mt-2 text-xs text-[#667085] dark:text-[#94A3B8]">
                <span>
                  {t('store.product.unit')}: <strong className="text-[#292933] dark:text-[#F8FAFC]">{product.unit}</strong>
                </span>
                {product.barcode && (
                  <span
                    dir="ltr"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F9FAFB] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] font-mono font-bold text-[#292933] dark:text-[#CBD5E1]"
                  >
                    <QrCode className="w-3 h-3 text-[#006464] dark:text-[#6CBE45]" />
                    {product.barcode}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] font-extrabold font-tabular">
                  <Award className="w-3 h-3 text-[#6CBE45]" />+
                  {calculateProductLoyaltyPoints(product.priceYER) * qty}{' '}
                  {lang === 'ar' ? 'نقطة ولاء' : 'Loyalty pts'}
                </span>
              </div>

              {/* Clickable Star Rating Summary */}
              <a
                href="#product-reviews"
                className="inline-flex items-center gap-2 mt-2.5 text-xs text-[#667085] dark:text-[#94A3B8] hover:text-[#006464] dark:hover:text-[#ACEC98] transition-colors"
              >
                <StarRatingDisplay rating={averageRating} size="sm" />
                {reviewCount > 0 ? (
                  <span className="font-bold text-[#292933] dark:text-[#F8FAFC] font-tabular">
                    {averageRating.toFixed(1)}{' '}
                    <span className="font-normal text-[#667085] dark:text-[#94A3B8]">
                      ({reviewCount}{' '}
                      {lang === 'ar'
                        ? reviewCount === 1
                          ? 'تقييم'
                          : 'تقييمات'
                        : reviewCount === 1
                        ? 'review'
                        : 'reviews'}
                      )
                    </span>
                  </span>
                ) : (
                  <span className="underline-offset-2 hover:underline">
                    {lang === 'ar' ? 'كن أول من يقيّم هذا المنتج' : 'Be the first to review'}
                  </span>
                )}
              </a>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-[#EAECF0] dark:border-[#2C3344]">
              <span className="font-display font-black text-2xl sm:text-3xl text-[#006464] dark:text-[#ACEC98] font-tabular">
                {formatPrice(product.priceYER)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-[#98A2B3] line-through font-tabular">
                    {formatPrice(product.originalPriceYER!)}
                  </span>
                  <span
                    dir="ltr"
                    className="px-2 py-0.5 rounded-lg bg-[#6CBE45] text-white text-xs font-extrabold font-tabular"
                  >
                    -{discountPct}%
                  </span>
                </>
              )}
              {product.offerLabelAr && (
                <span className="text-xs font-extrabold text-[#039D55] dark:text-[#ACEC98]">
                  {lang === 'ar' ? product.offerLabelAr : product.offerLabelEn || product.offerLabelAr}
                </span>
              )}
              {isProductOnOffer(product) && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] text-[11px] font-extrabold">
                  {resolveOfferCadence(product) === 'daily' ? (
                    <>
                      <Zap className="w-3 h-3 shrink-0" />
                      <span>{lang === 'ar' ? 'عرض يومي' : 'Daily Deal'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>{lang === 'ar' ? 'عرض موسمي' : 'Seasonal Offer'}</span>
                    </>
                  )}
                </span>
              )}
            </div>

            <StockStatusBadge product={product} variant="detailed" />

            <p className="text-sm sm:text-base text-[#292933] dark:text-[#CBD5E1] leading-relaxed">
              {product.fullDesc}
            </p>

            {product.requiresNote && (
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/40 rounded-xl p-3">
                {product.requiresNote}
              </p>
            )}

            {/* Options */}
            {product.options && product.options.length > 0 && (
              <div className="space-y-2">
                <span className="block text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                  {t('store.product.options')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                        selectedOption === opt
                          ? 'border-[#6CBE45] bg-[#006464] text-white shadow-xs'
                          : 'border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#CBD5E1] hover:border-[#6CBE45]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            {product.inStock ? (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                    {t('store.product.quantity')}
                  </span>
                  <div className="inline-flex items-center border border-[#D0D5DD] dark:border-[#2C3344] rounded-xl bg-[#F9FAFB] dark:bg-[#141720] p-0.5">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label={lang === 'ar' ? 'إنقاص الكمية' : 'Decrease quantity'}
                      className="min-w-[42px] min-h-[42px] rounded-lg inline-flex items-center justify-center text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-tabular px-4 text-sm font-extrabold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(product.stockQty + 1, q + 1))}
                      aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                      className="min-w-[42px] min-h-[42px] rounded-lg inline-flex items-center justify-center text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {qty > product.stockQty && (
                  <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/40 rounded-xl px-3 py-2">
                    {t('store.product.maxReached')} ({product.stockQty})
                  </p>
                )}

                {addError && (
                  <p role="alert" className="text-xs text-rose-700 bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/40 rounded-xl px-3 py-2">
                    {addError}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className={`w-full sm:w-auto sm:flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-white text-sm font-extrabold transition-all ${
                      justAdded ? 'bg-[#039D55] shadow-md' : 'nodsec-btn-primary'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t('store.product.addedFeedback')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{t('store.product.addToCart')}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-pressed={inWishlist}
                    className={`flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-extrabold transition-colors ${
                      inWishlist
                        ? 'bg-[#E9F5E3] dark:bg-[#006464]/45 border-[#6CBE45] text-[#006464] dark:text-[#ACEC98]'
                        : 'border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#CBD5E1] hover:border-[#6CBE45] hover:text-[#6CBE45]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        inWishlist ? 'fill-[#6CBE45] text-[#6CBE45]' : ''
                      }`}
                    />
                    <span>
                      {inWishlist
                        ? lang === 'ar'
                          ? 'في المفضلة'
                          : 'Saved'
                        : lang === 'ar'
                        ? 'حفظ في المفضلة'
                        : 'Save'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={openCartDrawer}
                    className="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#006464]/30 dark:border-[#6CBE45]/40 text-[#006464] dark:text-[#ACEC98] text-sm font-extrabold hover:bg-[#E9F5E3] dark:hover:bg-[#006464]/30 transition-colors"
                  >
                    {t('nav.cart')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/40 text-sm text-rose-800 dark:text-rose-200">
                  {t('store.product.outOfStock')} —{' '}
                  {lang === 'ar'
                    ? 'يمكنك تصفح بدائل أخرى في نفس الفئة أو إرسال صورة وصفة طبية.'
                    : 'Please browse alternatives in this category or submit a prescription photo.'}
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-pressed={inWishlist}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-extrabold transition-colors ${
                    inWishlist
                      ? 'bg-[#E9F5E3] dark:bg-[#006464]/45 border-[#6CBE45] text-[#006464] dark:text-[#ACEC98]'
                      : 'border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#CBD5E1] hover:border-[#6CBE45]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      inWishlist ? 'fill-[#6CBE45] text-[#6CBE45]' : ''
                    }`}
                  />
                  <span>
                    {inWishlist
                      ? lang === 'ar'
                        ? 'في المفضلة'
                        : 'Saved in Favorites'
                      : lang === 'ar'
                      ? 'حفظ في المفضلة لإشعار التوفر'
                      : 'Save to Favorites'}
                  </span>
                </button>
              </div>
            )}

            {/* Smart Pharmacy Actions: Ask Pharmacist & Dose Reminder */}
            <div className="pt-3 border-t border-[#EAECF0] dark:border-[#2C3344] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openPharmacistConsult(product)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#6CBE45]/40 bg-[#E9F5E3] dark:bg-[#006464]/45 hover:bg-[#006464] text-[#006464] dark:text-[#ACEC98] hover:text-white text-xs font-extrabold transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'اسأل الصيدلي عن هذا المنتج' : 'Ask Pharmacist'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  addMedicationReminder({
                    medicationName: product.name,
                    dosageNote:
                      lang === 'ar'
                        ? 'وفق إرشادات الصيدلي — جرعة يومية'
                        : 'As advised by pharmacist — daily intake',
                    times: ['09:00'],
                    productId: product.id,
                  });
                  setReminderSaved(true);
                  setTimeout(() => setReminderSaved(false), 3000);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors ${
                  reminderSaved
                    ? 'bg-[#039D55] text-white border-[#039D55]'
                    : 'border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] hover:border-[#6CBE45] text-[#292933] dark:text-[#CBD5E1]'
                }`}
              >
                {reminderSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ar'
                        ? 'أُضيف لمنبه الأدوية (09:00)'
                        : 'Added to Reminders (09:00)'}
                    </span>
                  </>
                ) : (
                  <>
                    <BellRing className="w-3.5 h-3.5 text-[#6CBE45]" />
                    <span>{lang === 'ar' ? 'تذكير بموعد الجرعة' : 'Add Dose Reminder'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Star Ratings & Reviews Section */}
      <ProductReviewsSection productId={product.id} productName={product.name} />

      {/* Sequential Related Products Carousel */}
      <RelatedProductsCarousel currentProduct={product} />
    </div>
  );
};

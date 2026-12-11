import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useStoreUI } from '../../context/StoreUIContext';
import { SafeImage } from '../SafeImage';

export const StoreCartDrawer: React.FC = () => {
  const { lang, isRTL, products, localizedConfig, t } = useLanguage();
  const {
    cart,
    cartCount,
    cartSubtotalYER,
    appliedCoupon,
    couponDiscountYER,
    applyCoupon,
    clearCoupon,
    updateCartQuantity,
    removeFromCart,
    formatPrice,
  } = useClinic();
  const { cartDrawerOpen, closeCartDrawer } = useStoreUI();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  if (!cartDrawerOpen) return null;

  const freeThreshold = localizedConfig.payment.freeDeliveryThresholdYER;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotalYER);
  const progressPct = freeThreshold > 0 ? Math.min(100, Math.round((cartSubtotalYER / freeThreshold) * 100)) : 100;
  const netSubtotal = Math.max(0, cartSubtotalYER - couponDiscountYER);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#292933]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'عربة التسوق' : 'Shopping Cart'}
      onClick={closeCartDrawer}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`${
          isRTL ? 'nodsec-drawer-left' : 'nodsec-drawer-right'
        } relative flex h-full w-[88%] max-w-md flex-col bg-[#F7F8FA] dark:bg-[#141720] shadow-2xl`}
      >
        {/* Frosted Emerald/Teal Drawer Header */}
        <div className="flex items-center justify-between gap-2 bg-gradient-to-l from-[#006464] to-[#004E4E] px-4 py-3.5 text-white shadow-xs shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <ShoppingBag className="w-4 h-4 text-[#ACEC98]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-extrabold truncate">
                {lang === 'ar' ? `عربة التسوق (${cartCount})` : `Shopping Cart (${cartCount})`}
              </h2>
              <p className="text-[11px] font-semibold text-[#ACEC98] truncate">
                {cart.length > 0
                  ? lang === 'ar'
                    ? 'تجهيز فوري وإشراف صيدلاني'
                    : 'Prompt prep under pharmacist review'
                  : lang === 'ar'
                  ? 'متجر نوديسك كلينك'
                  : 'NODISC Clinic Store'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label={lang === 'ar' ? 'إغلاق السلة' : 'Close Cart'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        {cart.length > 0 && (
          <div className="px-4 py-2.5 bg-[#ECF8F1] dark:bg-[#0F2922] border-b border-[#CBE7BD] dark:border-[#1E4739] space-y-1.5 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#006464] dark:text-[#ACEC98]">
              <Truck className="w-3.5 h-3.5 text-[#6CBE45] shrink-0" />
              <span>
                {remainingForFree === 0
                  ? lang === 'ar'
                    ? 'مبروك! حصلت على توصيل مجاني داخل صنعاء'
                    : 'Free courier delivery unlocked!'
                  : lang === 'ar'
                  ? `أضف بقيمة ${formatPrice(remainingForFree)} للحصول على توصيل مجاني`
                  : `Add ${formatPrice(remainingForFree)} more for free delivery`}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white dark:bg-[#141720] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6CBE45] to-[#006464] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Items List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98]">
                <ShoppingBag className="w-8 h-8" />
              </span>
              <div className="space-y-1">
                <p className="font-display text-base font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                  {t('store.cart.empty')}
                </p>
                <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                  {lang === 'ar'
                    ? 'تصفح الأدوية، الفيتامينات، أو مستلزمات التأهيل الطبي.'
                    : 'Browse verified medications, supplements, or rehab supports.'}
                </p>
              </div>
              <Link
                to="/store/category/all"
                onClick={closeCartDrawer}
                className="nodsec-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white"
              >
                <span>{t('store.allProducts')}</span>
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <div
                  key={`${item.productId}-${item.selectedOption || 'default'}`}
                  className="flex gap-3 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-3 shadow-2xs"
                >
                  <Link
                    to={`/store/product/${product.slug}`}
                    onClick={closeCartDrawer}
                    className="w-20 h-20 shrink-0 overflow-hidden rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720]"
                  >
                    <SafeImage src={product.image} alt={product.name} aspectClass="h-full w-full" />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/store/product/${product.slug}`}
                          onClick={closeCartDrawer}
                          className="text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] hover:text-[#006464] dark:hover:text-[#ACEC98] line-clamp-2"
                        >
                          {product.name}
                        </Link>
                        {item.selectedOption && (
                          <span className="mt-0.5 inline-block text-[11px] font-semibold text-[#667085] dark:text-[#94A3B8]">
                            {item.selectedOption}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.selectedOption)}
                        aria-label={lang === 'ar' ? 'حذف المنتج' : 'Remove item'}
                        className="p-1 text-[#98A2B3] hover:text-rose-600 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2">
                      <div className="inline-flex items-center rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedOption, item.quantity - 1)
                          }
                          aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease'}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-tabular min-w-[24px] text-center text-xs font-extrabold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedOption, item.quantity + 1)
                          }
                          aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase'}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-tabular text-xs sm:text-sm font-black text-[#006464] dark:text-[#ACEC98]">
                        {formatPrice(product.priceYER * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer Totals + Checkout CTA */}
        {cart.length > 0 && (
          <div className="border-t border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-4 space-y-3 shrink-0">
            <form onSubmit={handleCouponSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#667085] absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={lang === 'ar' ? 'كود الخصم (مثال: WELCOME10)' : 'Promo code'}
                  className="w-full ps-8 pe-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-xs outline-none focus:border-[#6CBE45]"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold whitespace-nowrap"
              >
                {lang === 'ar' ? 'تطبيق' : 'Apply'}
              </button>
            </form>

            {couponFeedback && (
              <p className={`text-[11px] font-bold ${couponFeedback.ok ? 'text-[#039D55]' : 'text-rose-600'}`}>
                {couponFeedback.message}
              </p>
            )}

            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-[#039D55] font-bold">
                <span>
                  {lang === 'ar' ? `كوبون (${appliedCoupon.code})` : `Coupon (${appliedCoupon.code})`}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-tabular">-{formatPrice(couponDiscountYER)}</span>
                  <button
                    type="button"
                    onClick={clearCoupon}
                    className="text-rose-600 hover:underline text-[11px]"
                  >
                    {lang === 'ar' ? 'إزالة' : 'Remove'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC]">
              <span>{t('store.cart.subtotal')}</span>
              <span className="font-tabular text-base text-[#006464] dark:text-[#ACEC98]">
                {formatPrice(netSubtotal)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/store/checkout"
                onClick={closeCartDrawer}
                className="nodsec-btn-primary w-full min-h-[44px] rounded-xl text-white text-sm font-extrabold inline-flex items-center justify-center gap-2"
              >
                <span>{lang === 'ar' ? 'إتمام الطلب والدفع' : 'Proceed to Checkout'}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>

              <Link
                to="/store/cart"
                onClick={closeCartDrawer}
                className="w-full min-h-[40px] rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] text-center text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] inline-flex items-center justify-center transition-colors"
              >
                {lang === 'ar' ? 'فتح صفحة السلة الكاملة' : 'View Full Cart Page'}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

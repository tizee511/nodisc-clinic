import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  LOYALTY_MIN_REDEEM_POINTS,
  LOYALTY_POINT_VALUE_YER,
  STORE_COUPONS,
  useClinic,
} from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { SafeImage } from '../../components/SafeImage';

export const CartPage: React.FC = () => {
  const { lang, t, products, localizedConfig } = useLanguage();
  const {
    cart,
    cartSubtotalYER,
    appliedCoupon,
    couponDiscountYER,
    applyCoupon,
    clearCoupon,
    loyaltyPoints,
    redeemPointsEnabled,
    toggleRedeemPoints,
    pointsToRedeem,
    loyaltyDiscountYER,
    cartEarnablePoints,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    formatPrice,
  } = useClinic();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const deliveryFee =
    cartSubtotalYER >= localizedConfig.payment.freeDeliveryThresholdYER || cart.length === 0
      ? 0
      : localizedConfig.payment.deliveryFeeYER;
  const totalYER =
    Math.max(0, cartSubtotalYER - couponDiscountYER - loyaltyDiscountYER) + deliveryFee;

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.store'), to: '/store' },
            { label: t('store.cart.title') },
          ]}
        />
        <h1 className="font-display font-black text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC]">
          {t('store.cart.title')}
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-12 text-center space-y-4 shadow-xs">
          <ShoppingBag className="w-12 h-12 text-[#6CBE45] mx-auto" />
          <h2 className="font-display font-extrabold text-xl text-[#292933] dark:text-[#F8FAFC]">
            {t('store.cart.emptyTitle')}
          </h2>
          <p className="text-sm text-[#667085] dark:text-[#94A3B8] max-w-md mx-auto">
            {t('store.cart.emptyDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/store"
              className="nodsec-btn-primary px-6 py-2.5 rounded-xl text-white text-sm font-extrabold"
            >
              {t('store.cart.browseStore')}
            </Link>
            <Link
              to="/store/prescription"
              className="px-6 py-2.5 rounded-xl border border-[#006464]/30 dark:border-[#6CBE45]/40 bg-white dark:bg-[#141720] hover:border-[#6CBE45] text-[#006464] dark:text-[#ACEC98] text-sm font-extrabold"
            >
              {t('nav.prescriptionOrder')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] divide-y divide-[#EAECF0] dark:divide-[#2C3344] shadow-xs">
            {cart.map((item) => {
              const prd = products.find((p) => p.id === item.productId);
              if (!prd) return null;

              return (
                <div
                  key={`${item.productId}-${item.selectedOption || 'default'}`}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <SafeImage
                      src={prd.image}
                      alt={prd.name}
                      aspectClass="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl border border-[#EAECF0] dark:border-[#2C3344]"
                    />
                    <div className="space-y-1 min-w-0">
                      <Link
                        to={`/store/product/${prd.slug}`}
                        className="font-display font-extrabold text-sm sm:text-base text-[#292933] dark:text-[#F8FAFC] hover:text-[#006464] dark:hover:text-[#ACEC98] block"
                      >
                        {prd.name}
                      </Link>
                      <div className="text-xs text-[#667085] dark:text-[#94A3B8] flex flex-wrap gap-2">
                        <span>{prd.unit}</span>
                        {item.selectedOption && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.selectedOption}</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-extrabold text-[#006464] dark:text-[#ACEC98] font-tabular">
                        {formatPrice(prd.priceYER)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-4">
                    <div className="inline-flex items-center border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] rounded-xl p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(prd.id, item.selectedOption, item.quantity - 1)
                        }
                        aria-label={lang === 'ar' ? 'إنقاص الكمية' : 'Decrease'}
                        className="min-w-[38px] min-h-[38px] rounded-lg inline-flex items-center justify-center text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-tabular px-2.5 sm:px-3 text-sm font-extrabold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= prd.stockQty}
                        onClick={() =>
                          updateCartQuantity(prd.id, item.selectedOption, item.quantity + 1)
                        }
                        aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase'}
                        className="min-w-[38px] min-h-[38px] rounded-lg inline-flex items-center justify-center text-[#292933] dark:text-[#F8FAFC] hover:bg-white dark:hover:bg-[#1B202C] disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-extrabold text-sm text-[#292933] dark:text-[#F8FAFC] font-tabular min-w-0 sm:min-w-[90px] text-end">
                      {formatPrice(prd.priceYER * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(prd.id, item.selectedOption)}
                      aria-label={t('store.cart.remove')}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#98A2B3] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="p-4 flex justify-end">
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-bold text-[#667085] dark:text-[#94A3B8] hover:text-rose-600 transition-colors"
              >
                {t('store.cart.clearCart')}
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 space-y-4 shadow-xs">
            <h2 className="font-display font-extrabold text-lg text-[#292933] dark:text-[#F8FAFC] border-b border-[#EAECF0] dark:border-[#2C3344] pb-3">
              {t('booking.summaryTitle')}
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#667085] dark:text-[#94A3B8]">{t('store.cart.subtotal')}</span>
                <span className="font-bold font-tabular">{formatPrice(cartSubtotalYER)}</span>
              </div>

              {appliedCoupon && couponDiscountYER > 0 && (
                <div className="flex justify-between text-[#039D55] dark:text-[#ACEC98] font-bold">
                  <span>
                    {lang === 'ar' ? `خصم الكوبون (${appliedCoupon.code})` : `Coupon (${appliedCoupon.code})`}
                  </span>
                  <span className="font-tabular">-{formatPrice(couponDiscountYER)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-[#667085] dark:text-[#94A3B8]">{t('store.cart.deliveryFee')}</span>
                <span className="font-bold font-tabular">
                  {deliveryFee === 0 ? t('store.cart.freeDelivery') : formatPrice(deliveryFee)}
                </span>
              </div>

              {cartSubtotalYER < localizedConfig.payment.freeDeliveryThresholdYER && (
                <p className="text-xs font-semibold text-[#006464] dark:text-[#ACEC98] bg-[#ECF8F1] dark:bg-[#006464]/35 border border-[#CBE7BD] dark:border-[#006464] rounded-xl p-2.5 font-tabular">
                  {lang === 'ar'
                    ? `أضف منتجات بقيمة ${formatPrice(
                        localizedConfig.payment.freeDeliveryThresholdYER - cartSubtotalYER
                      )} للحصول على توصيل مجاني.`
                    : `Add ${formatPrice(
                        localizedConfig.payment.freeDeliveryThresholdYER - cartSubtotalYER
                      )} more for free delivery.`}
                </p>
              )}

              {/* Promo Coupon Box */}
              <div className="pt-2 border-t border-[#EAECF0] dark:border-[#2C3344] space-y-2">
                <span className="text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#6CBE45]" />
                  <span>{lang === 'ar' ? 'كوبون وقسيمة الخصم' : 'Promo Coupon'}</span>
                </span>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 border border-[#6CBE45]/40 text-xs text-[#006464] dark:text-[#ACEC98]">
                    <span className="font-bold">
                      <span className="font-mono font-extrabold me-1.5" dir="ltr">
                        {appliedCoupon.code}
                      </span>
                      {lang === 'ar' ? appliedCoupon.titleAr : appliedCoupon.titleEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearCoupon();
                        setCouponMsg(null);
                      }}
                      aria-label={t('common.cancel')}
                      className="hover:text-rose-600 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponMsg) setCouponMsg(null);
                        }}
                        placeholder="NODISC20"
                        className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-xs font-mono uppercase outline-none focus:border-[#6CBE45]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon(couponInput)}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold shrink-0 transition-colors"
                      >
                        {lang === 'ar' ? 'تطبيق' : 'Apply'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STORE_COUPONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className="text-[11px] font-mono font-extrabold px-2.5 py-1 rounded-lg border border-dashed border-[#6CBE45]/60 bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98] hover:border-[#6CBE45] transition-colors"
                          title={lang === 'ar' ? c.titleAr : c.titleEn}
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {couponMsg && !appliedCoupon && (
                  <p className={`text-[11px] font-bold ${couponMsg.ok ? 'text-[#039D55]' : 'text-rose-600'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>

              {loyaltyDiscountYER > 0 && (
                <div className="flex justify-between text-[#039D55] dark:text-[#ACEC98] font-bold">
                  <span>
                    {lang === 'ar'
                      ? `خصم نقاط الولاء (${pointsToRedeem} نقطة)`
                      : `Loyalty Discount (${pointsToRedeem} pts)`}
                  </span>
                  <span className="font-tabular">-{formatPrice(loyaltyDiscountYER)}</span>
                </div>
              )}

              {/* Loyalty Points Redemption & Earning Box */}
              <div className="p-3 rounded-xl bg-[#ECF8F1] dark:bg-[#0F2922] border border-[#CBE7BD] dark:border-[#1E4739] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 text-[#006464] dark:text-[#ACEC98] font-extrabold">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#6CBE45] shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `رصيدك: ${loyaltyPoints} نقطة`
                        : `Your Balance: ${loyaltyPoints} pts`}
                    </span>
                  </span>
                  <span className="text-[11px] font-tabular">
                    +{cartEarnablePoints} {lang === 'ar' ? 'نقطة مكتسبة' : 'pts earned'}
                  </span>
                </div>

                {loyaltyPoints >= LOYALTY_MIN_REDEEM_POINTS ? (
                  <label className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#CBE7BD] dark:border-[#1E4739] cursor-pointer text-[#292933] dark:text-[#CBD5E1]">
                    <span className="font-semibold">
                      {lang === 'ar'
                        ? `استبدال النقاط (خصم حتى ${formatPrice(
                            loyaltyPoints * LOYALTY_POINT_VALUE_YER
                          )})`
                        : `Redeem points (up to ${formatPrice(
                            loyaltyPoints * LOYALTY_POINT_VALUE_YER
                          )})`}
                    </span>
                    <input
                      type="checkbox"
                      checked={redeemPointsEnabled}
                      onChange={toggleRedeemPoints}
                      className="accent-[#006464]"
                    />
                  </label>
                ) : (
                  <p className="text-[11px] text-[#006464] dark:text-[#ACEC98]">
                    {lang === 'ar'
                      ? `الحد الأدنى للاستبدال ${LOYALTY_MIN_REDEEM_POINTS} نقطة.`
                      : `Minimum ${LOYALTY_MIN_REDEEM_POINTS} pts required to redeem.`}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#EAECF0] dark:border-[#2C3344] flex justify-between text-base font-black text-[#292933] dark:text-[#F8FAFC]">
                <span>{t('store.cart.total')}</span>
                <span className="text-[#006464] dark:text-[#ACEC98] font-tabular">
                  {formatPrice(totalYER)}
                </span>
              </div>
            </div>

            <Link
              to="/store/checkout"
              className="nodsec-btn-primary block w-full py-3.5 rounded-xl text-white text-sm font-extrabold text-center"
            >
              {t('store.cart.proceedCheckout')}
            </Link>

            <p className="text-[11px] text-[#667085] dark:text-[#94A3B8] leading-relaxed pt-1 border-t border-[#EAECF0] dark:border-[#2C3344]">
              {lang === 'ar'
                ? 'طرق الدفع المتاحة: نقدًا عند الاستلام، الكريمي حاسب، جوالي، جيب، ون كاش، فلوسك، أو الدفع المزدوج.'
                : 'Supported payments: Cash on delivery, Al-Kuraimi, Jawali, Jeeb, OneCash, Flousak, or split payment.'}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};

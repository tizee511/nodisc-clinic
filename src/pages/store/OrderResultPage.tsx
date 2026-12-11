import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MessageSquare, Printer, Truck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export const OrderResultPage: React.FC = () => {
  const { lang, t, localizedConfig } = useLanguage();
  const { lastOrder, formatPrice } = useClinic();

  if (!lastOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#292933] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'لا يوجد طلب حديث في الجلسة' : 'No recent order found'}
        </h1>
        <Link
          to="/store"
          className="nodsec-btn-primary inline-flex px-5 py-2.5 rounded-xl text-white text-sm font-extrabold"
        >
          {t('store.orderResult.continueShopping')}
        </Link>
      </div>
    );
  }

  const whatsappConfirmUrl = localizedConfig.contact.whatsappUrl
    ? `${localizedConfig.contact.whatsappUrl}?text=${encodeURIComponent(
        lang === 'ar'
          ? `مرحبًا صيدلية نوديسك كلينك، أود متابعة طلبي رقم ${lastOrder.orderNumber} بمبلغ ${lastOrder.total.toLocaleString('en-US')} ر.ي.${
              lastOrder.paymentReference ? ` رقم المرجع: ${lastOrder.paymentReference}` : ''
            }`
          : `Hello NODISC Pharmacy, I would like to follow up on Order ${lastOrder.orderNumber} totaling ${lastOrder.total.toLocaleString('en-US')} YER.${
              lastOrder.paymentReference ? ` Ref: ${lastOrder.paymentReference}` : ''
            }`
      )}`
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <Breadcrumbs
        items={[
          { label: t('nav.store'), to: '/store' },
          { label: t('store.orderResult.title') },
        ]}
      />

      <div className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#6CBE45] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
                {t('store.orderResult.status')}
              </span>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC]">
                {t('store.orderResult.title')}
              </h1>
              <p className="text-sm text-[#667085] dark:text-[#94A3B8] pt-1">
                {t('store.orderResult.followUpNote')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#6CBE45] text-xs font-extrabold text-[#292933] dark:text-[#F8FAFC] transition-colors"
          >
            <Printer className="w-4 h-4 text-[#006464] dark:text-[#6CBE45]" />
            <span>{lang === 'ar' ? 'طباعة الإيصال' : 'Print Receipt'}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
              {t('store.orderResult.orderNumber')}
            </span>
            <span className="font-mono font-extrabold text-base text-[#006464] dark:text-[#ACEC98] font-tabular" dir="ltr">
              {lastOrder.orderNumber}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
              {t('store.cart.total')}
            </span>
            <span className="font-black text-base text-[#292933] dark:text-[#F8FAFC] font-tabular">
              {formatPrice(lastOrder.total)}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
              {t('booking.fields.patientName')}
            </span>
            <span className="font-bold text-[#292933] dark:text-[#F8FAFC]">{lastOrder.customerName}</span>
          </div>
          <div>
            <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
              {t('store.checkout.deliveryMethod')}
            </span>
            <span className="font-bold text-[#292933] dark:text-[#F8FAFC]">
              {lastOrder.deliveryMethod === 'pickup'
                ? t('store.checkout.deliveryPickup')
                : `${t('store.checkout.deliveryHome')} — ${lastOrder.address || ''}`}
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
              {t('store.checkout.paymentSection')}
            </span>
            <span className="font-bold text-[#292933] dark:text-[#F8FAFC]">
              {lastOrder.paymentMode === 'cod'
                ? lastOrder.deliveryMethod === 'pickup'
                  ? lang === 'ar'
                    ? 'نقدًا في صيدلية المركز'
                    : 'Cash at Clinic Pharmacy'
                  : t('store.checkout.cod')
                : lastOrder.paymentMode === 'epayment'
                ? lastOrder.paymentNetwork || t('store.checkout.epayment')
                : t('store.checkout.splitToggle')}
            </span>
            {lastOrder.paymentAccountHint && (
              <span className="block text-xs text-[#667085] dark:text-[#94A3B8] mt-0.5">
                {lastOrder.paymentAccountHint}
              </span>
            )}
            {(lastOrder.paymentReference || lastOrder.paymentSenderName || lastOrder.paymentReceiptName) && (
              <div className="mt-2 pt-2 border-t border-[#EAECF0] dark:border-[#2C3344] flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#292933] dark:text-[#CBD5E1]">
                {lastOrder.paymentReference && (
                  <span>
                    {lang === 'ar' ? 'مرجع التحويل:' : 'Transfer Ref:'}{' '}
                    <strong className="font-mono text-[#006464] dark:text-[#ACEC98]" dir="ltr">
                      {lastOrder.paymentReference}
                    </strong>
                  </span>
                )}
                {lastOrder.paymentSenderName && (
                  <span>
                    {lang === 'ar' ? 'باسم المحوّل:' : 'Sender:'}{' '}
                    <strong>{lastOrder.paymentSenderName}</strong>
                  </span>
                )}
                {lastOrder.paymentReceiptName && (
                  <span>
                    {lang === 'ar' ? 'الإشعار المرفق:' : 'Receipt File:'}{' '}
                    <strong>{lastOrder.paymentReceiptName}</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {lastOrder.splitDetails && (
          <div className="p-4 rounded-2xl bg-[#ECF8F1] dark:bg-[#0F2922] border border-[#CBE7BD] dark:border-[#1E4739] text-xs space-y-1">
            <p className="font-extrabold text-[#006464] dark:text-[#ACEC98]">
              {lang === 'ar' ? 'تفاصيل الدفع بوسيلتين:' : 'Split Payment Breakdown:'}
            </p>
            <p>
              {lastOrder.splitDetails.method1}:{' '}
              <strong className="font-tabular">{formatPrice(lastOrder.splitDetails.amount1)}</strong>
            </p>
            <p>
              {lastOrder.splitDetails.method2}:{' '}
              <strong className="font-tabular">{formatPrice(lastOrder.splitDetails.amount2)}</strong>
            </p>
          </div>
        )}

        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-base text-[#292933] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'تفاصيل المنتجات والفاتورة' : 'Items & Billing Summary'}
          </h2>
          <ul className="divide-y divide-[#EAECF0] dark:divide-[#2C3344] border border-[#EAECF0] dark:border-[#2C3344] rounded-2xl px-4 text-sm">
            {lastOrder.items.map((item, idx) => (
              <li key={idx} className="py-3 flex justify-between gap-4">
                <span>
                  {item.name} {item.option ? `(${item.option})` : ''} ×{' '}
                  <strong className="font-tabular">{item.quantity}</strong>
                </span>
                <span className="font-bold font-tabular">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
            {lastOrder.discountYER && lastOrder.discountYER > 0 && (
              <li className="py-2.5 flex justify-between text-xs text-[#039D55] dark:text-[#ACEC98] font-bold">
                <span>
                  {lang === 'ar'
                    ? `خصم الكوبون (${lastOrder.couponCode || ''})`
                    : `Coupon Discount (${lastOrder.couponCode || ''})`}
                </span>
                <span className="font-tabular">-{formatPrice(lastOrder.discountYER)}</span>
              </li>
            )}
            {lastOrder.loyaltyDiscountYER && lastOrder.loyaltyDiscountYER > 0 && (
              <li className="py-2.5 flex justify-between text-xs text-[#039D55] dark:text-[#ACEC98] font-bold">
                <span>
                  {lang === 'ar'
                    ? `خصم نقاط الولاء (${lastOrder.redeemedPoints || 0} نقطة)`
                    : `Loyalty Points Discount (${lastOrder.redeemedPoints || 0} pts)`}
                </span>
                <span className="font-tabular">-{formatPrice(lastOrder.loyaltyDiscountYER)}</span>
              </li>
            )}
            {lastOrder.walletDeductionYER && lastOrder.walletDeductionYER > 0 && (
              <li className="py-2.5 flex justify-between text-xs text-[#006464] dark:text-[#ACEC98] font-bold">
                <span>{lang === 'ar' ? 'المدفوع من رصيد المحفظة' : 'Paid from Wallet'}</span>
                <span className="font-tabular">-{formatPrice(lastOrder.walletDeductionYER)}</span>
              </li>
            )}
            <li className="py-2.5 flex justify-between text-xs text-[#667085] dark:text-[#94A3B8]">
              <span>{t('store.cart.deliveryFee')}</span>
              <span className="font-tabular">
                {lastOrder.deliveryFee === 0 ? t('store.cart.freeDelivery') : formatPrice(lastOrder.deliveryFee)}
              </span>
            </li>
            <li className="py-3 flex justify-between font-black text-[#292933] dark:text-[#F8FAFC]">
              <span>{t('store.cart.total')}</span>
              <span className="text-[#006464] dark:text-[#ACEC98] font-tabular">
                {formatPrice(lastOrder.total)}
              </span>
            </li>
          </ul>
          {lastOrder.earnedPoints && lastOrder.earnedPoints > 0 && (
            <div className="p-3 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 border border-[#6CBE45]/40 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98] inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-[#6CBE45] shrink-0" />
              <span>
                {lang === 'ar'
                  ? `تمت إضافة +${lastOrder.earnedPoints} نقطة ولاء إلى رصيد حسابك.`
                  : `+${lastOrder.earnedPoints} loyalty points added to your account.`}
              </span>
            </div>
          )}
        </div>

        <div className="print:hidden flex flex-wrap items-center gap-3">
          {whatsappConfirmUrl && (
            <a
              href={whatsappConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nodsec-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-extrabold"
            >
              <MessageSquare className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'إرسال رقم الطلب أو الإشعار عبر واتساب'
                  : 'Send Order / Receipt via WhatsApp'}
              </span>
            </a>
          )}
          <Link
            to={`/store/account?tab=orders&order=${encodeURIComponent(lastOrder.orderNumber)}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#6CBE45]/45 bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] hover:bg-[#006464] hover:text-white text-sm font-extrabold transition-colors"
          >
            <Truck className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تتبع حالة الطلب في حسابي' : 'Track Order in My Account'}</span>
          </Link>
          <Link
            to="/store"
            className="nodsec-btn-teal inline-flex px-6 py-3 rounded-xl text-white text-sm font-extrabold"
          >
            {t('store.orderResult.continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  );
};

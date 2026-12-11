import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileUp, Pause, Percent, Play, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';

export const StoreTopStrip: React.FC = () => {
  const { lang, localizedConfig, products } = useLanguage();
  const { formatPrice } = useClinic();
  const [paused, setPaused] = useState(false);

  const offersCount = useMemo(
    () =>
      products.filter(
        (p) =>
          p.visible !== false &&
          (p.isOnSale || (p.originalPriceYER !== undefined && p.originalPriceYER > p.priceYER))
      ).length,
    [products]
  );

  const freeThreshold = formatPrice(localizedConfig.payment.freeDeliveryThresholdYER);

  const tickerItems = useMemo(
    () => [
      {
        id: 'rx',
        icon: FileUp,
        badge: lang === 'ar' ? 'وصفة' : 'Rx',
        text:
          lang === 'ar'
            ? 'ارفع صورة وصفتك الطبية ليجهزها لك الصيدلي المختص فوراً'
            : 'Upload your prescription photo for prompt pharmacist preparation',
        to: '/store/prescription',
      },
      {
        id: 'offers',
        icon: Percent,
        badge: offersCount > 0 ? (lang === 'ar' ? `${offersCount} عرض` : `${offersCount} Deals`) : undefined,
        text:
          lang === 'ar'
            ? 'خصومات حصرية على الدعامات الطبية والمكملات ومستحضرات العناية'
            : 'Verified seasonal offers across orthopedic supports, supplements & skincare',
        to: '/store/offers',
      },
      {
        id: 'delivery',
        icon: Truck,
        text:
          lang === 'ar'
            ? `توصيل مجاني داخل صنعاء للطلبات التي تبلغ ${freeThreshold} فأكثر`
            : `Free Sana’a courier delivery on orders over ${freeThreshold}`,
        to: '/store/policies/shipping',
      },
      {
        id: 'authentic',
        icon: ShieldCheck,
        text:
          lang === 'ar'
            ? 'منتجات صيدلانية أصلية ومختارة بإشراف فريق نوديسك كلينك'
            : '100% authentic pharmacy-verified products under NODISC clinical supervision',
        to: '/store/category/all',
      },
      {
        id: 'loyalty',
        icon: Sparkles,
        text:
          lang === 'ar'
            ? 'اكسب نقاط ولاء مع كل طلب واستبدلها بخصم مباشر من الصيدلية'
            : 'Earn loyalty points on every order & redeem on future pharmacy purchases',
        to: '/store/account',
      },
    ],
    [lang, offersCount, freeThreshold]
  );

  const renderTrackGroup = (prefix: string) => (
    <div key={prefix} className="flex items-center shrink-0">
      {tickerItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={`${prefix}-${item.id}`}
            to={item.to}
            className="inline-flex items-center gap-2 px-4 py-1 text-xs font-medium text-[#1F242D] dark:text-[#E2F7EC] hover:text-[#006464] dark:hover:text-[#ACEC98] transition-colors whitespace-nowrap"
          >
            <Icon className="w-3.5 h-3.5 text-[#006464] dark:text-[#6CBE45] shrink-0" />
            {item.badge && (
              <span className="px-1.5 py-0.5 rounded bg-[#6CBE45] text-white text-[10px] font-extrabold leading-none tabular-nums">
                {item.badge}
              </span>
            )}
            <span>{item.text}</span>
            <span aria-hidden="true" className="ms-3 text-[#6CBE45]/55 font-bold">
              ◆
            </span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={lang === 'ar' ? 'الشريط الإخباري لمتجر نوديسك كلينك' : 'NODISC Store News Ticker'}
      className="relative border-b border-[#CBE7BD]/80 dark:border-[#1E4739] bg-gradient-to-l from-[#ECF8F1] via-[#F8FCFA] to-[#ECF8F1] dark:from-[#0F2922] dark:via-[#14322A] dark:to-[#0F2922] text-[#1F242D] dark:text-[#E2F7EC] shadow-2xs"
    >
      <div className="mx-auto flex h-10 max-w-6xl items-center gap-2 px-2.5 sm:px-6 lg:px-8">
        <div className="nodsec-news-ticker-wrapper relative flex-1 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#ECF8F1] dark:from-[#0F2922] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#ECF8F1] dark:from-[#0F2922] to-transparent"
          />
          <div className="nodsec-news-ticker-track items-center" data-paused={paused ? 'true' : 'false'}>
            {renderTrackGroup('a')}
            {renderTrackGroup('b')}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={
            paused
              ? lang === 'ar'
                ? 'تشغيل الشريط الإخباري'
                : 'Resume news ticker'
              : lang === 'ar'
              ? 'إيقاف الشريط الإخباري'
              : 'Pause news ticker'
          }
          title={paused ? (lang === 'ar' ? 'تشغيل' : 'Play') : lang === 'ar' ? 'إيقاف مؤقت' : 'Pause'}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#CBE7BD] dark:border-[#245847] bg-white/80 dark:bg-[#14322A] text-[#006464] dark:text-[#ACEC98] hover:border-[#6CBE45] transition-colors"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};

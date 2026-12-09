import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { SafeImage } from '../SafeImage';
import { SequentialCarousel } from '../SequentialCarousel';
import { EASE_OUT_EXPO } from './HomeSectionHelpers';

export const HomeCampaignsSection: React.FC = () => {
  const { lang, isRTL, t, departments, campaigns } = useLanguage();
  const { getCampaignBookedCount, getCampaignEffectiveStatus } = useDataStore();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const orderedCampaigns = [...campaigns].sort((a, b) => {
    const rank: Record<string, number> = { open: 0, scheduled: 1, full: 2, ended: 3 };
    const sa = getCampaignEffectiveStatus(a);
    const sb = getCampaignEffectiveStatus(b);
    return (rank[sa] ?? 4) - (rank[sb] ?? 4);
  });

  if (orderedCampaigns.length === 0) return null;

  return (
    <section className="bg-[#143344] dark:bg-[#0B1F2B] text-white border-y border-[#334155]/70">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-12"
      >
        <SequentialCarousel
          items={orderedCampaigns}
          keyExtractor={(camp) => camp.id}
          desktopCols={2}
          tabletCols={2}
          intervalMs={4200}
          theme="dark"
          ariaLabel={t('campaigns.title')}
          isRTL={isRTL}
          lang={lang}
          headerLeft={
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#E0C279]">
                  {t('home.activeCampaignBadge')} · {orderedCampaigns.length}
                </span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                {t('campaigns.title')}
              </h2>
              <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-2xl">
                {t('campaigns.subtitle')}
              </p>
            </div>
          }
          headerRightLink={
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-xs font-extrabold whitespace-nowrap transition-colors"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          }
          renderItem={(camp) => {
            const dept = departments.find((d) => d.id === camp.departmentId);
            const booked = getCampaignBookedCount(camp.id);
            const effectiveStatus = getCampaignEffectiveStatus(camp);
            const remaining =
              effectiveStatus === 'full' ? 0 : Math.max(0, camp.totalCapacity - booked);

            const statusBadgeStyle =
              effectiveStatus === 'open'
                ? 'bg-[#059669] text-white'
                : effectiveStatus === 'scheduled'
                ? 'bg-[#0284C7] text-white'
                : effectiveStatus === 'full'
                ? 'bg-[#D97706] text-white'
                : 'bg-slate-700 text-white';

            return (
              <Link
                to={`/campaigns/${camp.slug}`}
                className="group bg-white dark:bg-[#1E293B] text-[#1E293B] dark:text-[#F8FAFC] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#D4A843] overflow-hidden flex flex-col justify-between w-full shadow-md transition-colors"
              >
                <div>
                  {camp.image && (
                    <div className="p-1.5 pb-0">
                      <div className="relative overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                        <SafeImage
                          src={camp.image}
                          alt={camp.title}
                          aspectClass="aspect-[16/9]"
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <span
                          className={`absolute top-2.5 start-2.5 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs ${statusBadgeStyle}`}
                        >
                          {t(`campaigns.status.${effectiveStatus}`)}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                      {dept && (
                        <span className="text-[#1B4965] dark:text-[#97CDE9] font-semibold">
                          {dept.nameAr}
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{camp.dayLabel}</span>
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#E0C279] line-clamp-2 transition-colors">
                      {camp.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 leading-relaxed">
                      {camp.serviceSummary}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#243449] flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#64748B] dark:text-[#CBD5E1] font-medium tabular-nums">
                    {t('home.remainingSeats')}:{' '}
                    <strong className="text-[#1B4965] dark:text-[#E0C279]">{remaining}</strong>{' '}
                    {t('home.seatsOf')} {camp.totalCapacity}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B4965] group-hover:bg-[#143344] text-white font-bold whitespace-nowrap transition-colors">
                    <span>
                      {effectiveStatus === 'open'
                        ? t('home.campaignDetails')
                        : t('common.readMore')}
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          }}
        />
      </motion.div>
    </section>
  );
};

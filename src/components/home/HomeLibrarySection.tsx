import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { SequentialCarousel } from '../SequentialCarousel';
import { EmergencyRedFlagsSection } from '../EmergencyRedFlagsSection';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeLibrarySection: React.FC = () => {
  const { lang, isRTL, t, departments, library } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const libraryReadings = library.filter(
    (l) => l.type === 'article' || l.type === 'condition' || l.type === 'procedure'
  );
  const sequentialArticles = [
    ...libraryReadings.filter((l) => l.featuredOnHome),
    ...libraryReadings.filter((l) => !l.featuredOnHome),
  ];
  const videoItems = library.filter((l) => l.type === 'video');
  const sequentialVideos = [
    ...videoItems.filter((v) => v.featuredOnHome),
    ...videoItems.filter((v) => !v.featuredOnHome),
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('home.libraryHeading')}
            </h2>
            <GeometricTitleRule />
            <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2.5">
              {t('home.librarySub')}
            </p>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] self-start sm:self-auto transition-colors"
          >
            <span>{t('nav.library')}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <SequentialCarousel
              items={sequentialArticles}
              keyExtractor={(art) => art.id}
              desktopCols={2}
              tabletCols={2}
              intervalMs={4600}
              compactHeader
              ariaLabel={t('home.libraryHeading')}
              isRTL={isRTL}
              lang={lang}
              headerLeft={
                <span className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                  {lang === 'ar'
                    ? 'مقالات وحالات طبية مختارة'
                    : 'Featured Medical Readings'}
                </span>
              }
              renderItem={(art) => {
                const dept = departments.find((d) => d.id === art.departmentId);
                return (
                  <Link
                    to={`/library/${art.slug}`}
                    className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col w-full shadow-xs transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843] shrink-0"
                    />
                    <div className="p-1.5 pb-0">
                      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                        <SafeImage
                          src={art.image}
                          alt={art.title}
                          aspectClass="aspect-[4/3]"
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="p-5">
                        <div className="text-xs text-[#64748B] dark:text-[#CBD5E1] flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="text-[#9B7125] dark:text-[#E0C279] font-semibold">
                            {art.typeLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{dept?.nameAr}</span>
                        </div>
                        <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                          {art.title}
                        </h3>
                        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-2 line-clamp-3">
                          {art.summary}
                        </p>
                      </div>
                      <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#243449] flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B4965] group-hover:bg-[#143344] text-white text-xs font-bold whitespace-nowrap transition-colors">
                          <span>{t('common.readMore')}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              }}
            />
          </div>

          {sequentialVideos.length > 0 && (
            <div className="lg:col-span-5 flex flex-col justify-between">
              <SequentialCarousel
                items={sequentialVideos}
                keyExtractor={(vid) => vid.id}
                desktopCols={1}
                tabletCols={1}
                intervalMs={4800}
                compactHeader
                ariaLabel={t('home.featuredVideoLabel')}
                isRTL={isRTL}
                lang={lang}
                headerLeft={
                  <span className="text-xs font-semibold text-[#1B4965] dark:text-[#E0C279]">
                    {t('home.featuredVideoLabel')} · {sequentialVideos.length}
                  </span>
                }
                renderItem={(vid) => (
                  <div className="group bg-[#0B1F2B] text-white rounded-2xl border border-[#334155] hover:border-[#D4A843] overflow-hidden flex flex-col justify-between w-full shadow-md transition-colors">
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-full bg-gradient-to-r from-[#5FA8D3] via-[#D4A843] to-[#5FA8D3] shrink-0"
                    />
                    <div>
                      <div className="p-1.5 pb-0">
                        <div className="relative overflow-hidden rounded-xl border border-[#334155]">
                          <SafeImage
                            src={vid.image}
                            alt={vid.title}
                            aspectClass="aspect-[16/10]"
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F2B]/90 via-[#0B1F2B]/30 to-transparent flex items-center justify-center">
                            <Link
                              to={`/library/${vid.slug}`}
                              aria-label={vid.title}
                              className="w-13 h-13 rounded-full bg-[#D4A843] text-[#0B1F2B] ring-4 ring-white/20 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                            >
                              <Play className="w-5 h-5 fill-current" />
                            </Link>
                          </div>
                        </div>
                      </div>
                      <div className="p-5 sm:p-6 space-y-2.5">
                        <div className="text-xs text-[#E0C279] font-medium flex items-center gap-2">
                          <span>{vid.typeLabel}</span>
                          {vid.videoDuration && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{vid.videoDuration}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-white line-clamp-2">
                          <Link
                            to={`/library/${vid.slug}`}
                            className="hover:text-[#97CDE9] transition-colors"
                          >
                            {vid.title}
                          </Link>
                        </h3>
                        <p className="text-sm text-[#CBD5E1] leading-relaxed line-clamp-3">
                          {vid.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 py-4 border-t border-[#334155] bg-[#143344] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#CBD5E1] truncate max-w-[55%]">
                        {vid.authorName}
                      </span>
                      <Link
                        to={`/library/${vid.slug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-xs font-bold shrink-0 whitespace-nowrap transition-colors"
                      >
                        <span>{lang === 'ar' ? 'مشاهدة التفاصيل' : 'Watch Details'}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </div>

        <div className="mt-8">
          <EmergencyRedFlagsSection compact />
        </div>
      </motion.div>
    </section>
  );
};

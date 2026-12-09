import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { SequentialCarousel } from '../SequentialCarousel';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeStoriesSection: React.FC = () => {
  const { lang, isRTL, t, departments, stories } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const sequentialStories = [
    ...stories.filter((s) => s.featuredOnHome),
    ...stories.filter((s) => !s.featuredOnHome),
  ];

  return (
    <section className="bg-white dark:bg-[#0B1F2B] border-y border-[#E2E8F0] dark:border-[#334155]/70">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14"
      >
        <SequentialCarousel
          items={sequentialStories}
          keyExtractor={(story) => story.id}
          desktopCols={2}
          tabletCols={2}
          intervalMs={4400}
          ariaLabel={t('home.storiesHeading')}
          isRTL={isRTL}
          lang={lang}
          headerLeft={
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
                {t('home.storiesHeading')}
              </h2>
              <GeometricTitleRule />
              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2.5">
                {t('home.storiesSub')}
              </p>
            </div>
          }
          headerRightLink={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/media-center"
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl bg-[#FBF8EE] dark:bg-[#243449] border border-[#D4A843]/45 text-xs sm:text-sm font-bold text-[#7A5420] dark:text-[#E0C279] hover:opacity-90"
              >
                <Film className="w-3.5 h-3.5" />
                <span>{t('nav.mediaCenter')}</span>
              </Link>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9]"
              >
                <span>{t('nav.stories')}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          }
          renderItem={(story) => {
            const dept = departments.find((d) => d.id === story.departmentId);
            return (
              <Link
                to={`/stories/${story.slug}`}
                className="group bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col justify-between w-full shadow-xs transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-[#059669] via-[#5FA8D3] to-[#1B4965] shrink-0"
                />
                <div>
                  {story.image && (
                    <div className="p-1.5 pb-0">
                      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                        <SafeImage
                          src={story.image}
                          alt={story.title}
                          aspectClass="aspect-[16/9]"
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                  )}
                  <div className="p-6 pb-4 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                      <span className="text-[#1B4965] dark:text-[#97CDE9] font-semibold">
                        {dept?.nameAr}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{story.date}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#E0C279] transition-colors">
                      {story.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                      {story.summary}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-3.5 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1] border-t border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#243449] flex items-center justify-between gap-2">
                  <span className="truncate">{story.patientLabel}</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B4965] group-hover:bg-[#143344] text-white font-bold whitespace-nowrap shrink-0 transition-colors">
                    <span>{t('common.readMore')}</span>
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

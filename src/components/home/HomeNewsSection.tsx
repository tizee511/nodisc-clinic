import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { SequentialCarousel } from '../SequentialCarousel';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeNewsSection: React.FC = () => {
  const { lang, isRTL, t, news } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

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
          items={news}
          keyExtractor={(item) => item.id}
          desktopCols={2}
          tabletCols={2}
          intervalMs={4000}
          ariaLabel={t('home.newsHeading')}
          isRTL={isRTL}
          lang={lang}
          headerLeft={
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
                {t('home.newsHeading')}
              </h2>
              <GeometricTitleRule />
            </div>
          }
          headerRightLink={
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] transition-colors"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          }
          renderItem={(item) => (
            <Link
              to={`/news/${item.slug}`}
              className="group bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col justify-between w-full shadow-xs transition-colors"
            >
              <span
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[#5FA8D3] via-[#1B4965] to-[#D4A843] shrink-0"
              />
              <div>
                <div className="p-1.5 pb-0">
                  <div className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      aspectClass="aspect-[16/9]"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#64748B] dark:text-[#CBD5E1] flex items-center gap-2">
                    <span className="text-[#1B4965] dark:text-[#E0C279] font-semibold">
                      {item.categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.date}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-3">
                    {item.summary}
                  </p>
                </div>
              </div>
              <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#243449] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B4965] group-hover:bg-[#143344] text-white text-xs font-bold whitespace-nowrap transition-colors">
                  <span>{t('common.readMore')}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          )}
        />
      </motion.div>
    </section>
  );
};

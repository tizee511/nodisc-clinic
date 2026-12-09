import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { SequentialCarousel } from '../SequentialCarousel';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeDepartmentsSection: React.FC = () => {
  const { lang, isRTL, t, departments } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      id="departments-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="space-y-6"
      >
        <SequentialCarousel
          items={departments}
          keyExtractor={(dept) => dept.id}
          desktopCols={3}
          tabletCols={2}
          intervalMs={4200}
          ariaLabel={t('home.departmentsHeading')}
          isRTL={isRTL}
          lang={lang}
          headerLeft={
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
                {t('home.departmentsHeading')}
              </h2>
              <GeometricTitleRule />
              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2.5 max-w-2xl">
                {t('home.departmentsSub')}
              </p>
            </div>
          }
          headerRightLink={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/specializations"
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl bg-[#FBF8EE] dark:bg-[#243449] border border-[#D4A843]/50 text-xs sm:text-sm font-bold text-[#7A5420] dark:text-[#E0C279] hover:opacity-90 transition-opacity"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('nav.specializations')}</span>
              </Link>
              <Link
                to="/departments"
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] transition-colors"
              >
                <span>{t('nav.departmentsHub')}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          }
          renderItem={(dept) => (
            <Link
              to={`/departments/${dept.slug}`}
              className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col w-full shadow-xs hover:shadow-md transition-all"
            >
              <span
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843] shrink-0"
              />
              <div className="p-1.5 pb-0">
                <div className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                  <SafeImage
                    src={dept.image}
                    alt={dept.nameAr}
                    aspectClass="aspect-[4/3]"
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div className="p-5">
                  <span className="text-xs text-[#64748B] dark:text-[#97CDE9] block mb-1" dir="ltr">
                    {dept.nameEn}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#E0C279] transition-colors">
                    {dept.nameAr}
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-2 leading-relaxed">
                    {dept.shortDesc}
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
          )}
        />
      </motion.div>
    </section>
  );
};

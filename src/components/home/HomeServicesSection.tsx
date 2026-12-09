import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { BookActionButton } from '../BookActionLink';
import { SequentialCarousel } from '../SequentialCarousel';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeServicesSection: React.FC = () => {
  const { lang, isRTL, t, departments, doctors, services } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const sequentialServices = [
    ...services.filter((s) => s.featuredOnHome),
    ...services.filter((s) => !s.featuredOnHome),
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      >
        <SequentialCarousel
          items={sequentialServices}
          keyExtractor={(srv) => srv.id}
          desktopCols={2}
          tabletCols={2}
          intervalMs={3800}
          ariaLabel={t('home.servicesHeading')}
          isRTL={isRTL}
          lang={lang}
          headerLeft={
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
                {t('home.servicesHeading')}
              </h2>
              <GeometricTitleRule />
              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2.5">
                {t('home.servicesSub')}
              </p>
            </div>
          }
          headerRightLink={
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] transition-colors"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          }
          renderItem={(srv, idx) => {
            const dept = departments.find((d) => d.id === srv.departmentId);
            const doc = doctors.find((d) => d.id === srv.doctorId);
            return (
              <div className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col justify-between w-full shadow-xs transition-colors">
                <span
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-[#5FA8D3] via-[#1B4965] to-[#D4A843] shrink-0"
                />
                <div>
                  {srv.image && (
                    <div className="p-1.5 pb-0">
                      <Link
                        to={`/services/${srv.slug}`}
                        className="block overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]"
                      >
                        <SafeImage
                          src={srv.image}
                          alt={srv.title}
                          aspectClass="aspect-[16/9]"
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </Link>
                    </div>
                  )}
                  <div className="p-6 pb-4 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                      <span className="font-mono font-bold text-[#9B7125] dark:text-[#E0C279] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                        {dept?.nameAr}
                      </span>
                      {doc && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{doc.nameAr}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                      <Link
                        to={`/services/${srv.slug}`}
                        className="hover:text-[#1B4965] dark:hover:text-[#E0C279] transition-colors"
                      >
                        {srv.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                      {srv.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#243449] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/services/${srv.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC] text-xs font-bold whitespace-nowrap transition-colors"
                  >
                    <span>{t('common.readMore')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                  <BookActionButton
                    departmentId={srv.departmentId}
                    serviceId={srv.id}
                    doctorId={srv.doctorId || undefined}
                    sourceLabel={srv.title}
                    className="text-xs font-bold px-4 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white transition-colors"
                  >
                    {t('common.bookService')}
                  </BookActionButton>
                </div>
              </div>
            );
          }}
        />
      </motion.div>
    </section>
  );
};

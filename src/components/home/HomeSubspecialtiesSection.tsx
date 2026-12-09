import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedSpecializations, SPECIALIZATION_ICONS } from '../../data/specializations';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeSubspecialtiesSection: React.FC = () => {
  const { lang, isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const featured = getLocalizedSpecializations(lang)
    .filter((s) => s.featured)
    .slice(0, 6);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9B7125] dark:text-[#E0C279] mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D4A843]" />
            <span>
              {lang === 'ar'
                ? 'من أصل 13 تخصصًا طبيًا وجراحيًا دقيقًا'
                : 'From Our 13 Clinical Subspecialties'}
            </span>
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar'
              ? 'التخصصات الدقيقة التي يعالجها المركز'
              : 'Core Subspecialties Treated at NODISC'}
          </h2>
          <GeometricTitleRule />
        </div>

        <Link
          to="/specializations"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] transition-colors"
        >
          <span>{lang === 'ar' ? 'عرض جميع التخصصات الـ 13' : 'Explore All 13 Subspecialties'}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {featured.map((spec, idx) => {
          const IconComp = SPECIALIZATION_ICONS[spec.iconKey];
          return (
            <motion.article
              key={spec.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
              className="group rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-5 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#5FA8D3] inline-flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-[#D4A843] tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                  <Link to={`/specializations/${spec.slug}`}>{spec.title}</Link>
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed line-clamp-2">
                  {spec.shortDescription}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between text-xs font-bold">
                <Link
                  to={`/specializations/${spec.slug}`}
                  className="inline-flex items-center gap-1 text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                >
                  <span>{t('common.readMore')}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/departments/${spec.departmentId}`}
                  className="text-[#64748B] dark:text-[#CBD5E1] hover:text-[#1B4965] dark:hover:text-[#97CDE9]"
                >
                  {lang === 'ar' ? 'القسم المرتبط' : 'Department'}
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};

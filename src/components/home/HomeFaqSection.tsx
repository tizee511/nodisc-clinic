import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, ChevronDown, HelpCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeFaqSection: React.FC = () => {
  const { lang, isRTL, t, departments, library } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const homeFaqs = library.filter((l) => l.type === 'faq' && l.featuredOnHome).slice(0, 4);
  const [openFaqId, setOpenFaqId] = useState<string | null>(homeFaqs[0]?.id || null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
      >
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white p-6 sm:p-8 shadow-md border border-[#334155] space-y-6">
          <div className="relative space-y-3">
            <div className="inline-flex items-center gap-2 text-[#E0C279] text-xs font-semibold">
              <HelpCircle className="w-4 h-4 text-[#D4A843]" />
              <span>{lang === 'ar' ? 'دليل الحجز والخدمات السريع' : 'Booking & Care Guide'}</span>
            </div>

            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white leading-snug">
              {t('home.faqHeading')}
            </h2>
            <GeometricTitleRule light />

            <p className="text-sm text-[#CBD5E1] leading-relaxed pt-1">
              {lang === 'ar'
                ? 'إجابات واضحة ومرتبة حول آلية تأكيد المواعيد، تحضير فحوصات الرنين المغناطيسي، وتكامل خدمات علاج الألم والتأهيل والصيدلية.'
                : 'Clear answers on appointment confirmation, MRI preparation, and coordinated pain, rehabilitation & pharmacy services.'}
            </p>
          </div>

          <ul className="relative space-y-2.5 text-xs sm:text-sm text-slate-100 border-t border-white/15 pt-4">
            {[
              lang === 'ar' ? 'تأكيد المواعيد برقم مرجعي وإشعار فوري' : 'Instant reference ID & schedule confirmation',
              lang === 'ar' ? 'تجهيز الأشعة والتقارير قبل الاستشارة الأولى' : 'First-visit MRI & medical records guidance',
              lang === 'ar' ? 'تكامل خطة علاج الألم مع العلاج الطبيعي' : 'Integrated pain care & physiotherapy sessions',
            ].map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D4A843] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="relative flex flex-wrap items-center gap-3 pt-2 border-t border-white/15">
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>{t('common.bookNow')}</span>
            </Link>
            <Link
              to="/library?type=faq"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold whitespace-nowrap transition-colors"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {homeFaqs.map((faq, idx) => {
            const isOpen = openFaqId === faq.id;
            const dept = departments.find((d) => d.id === faq.departmentId);
            return (
              <div
                key={faq.id}
                className={`rounded-xl border overflow-hidden transition-colors ${
                  isOpen
                    ? 'bg-[#F0F7FB] dark:bg-[#143344] border-[#1B4965] dark:border-[#5FA8D3] shadow-xs'
                    : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-4 sm:px-5 py-4 text-start flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-mono font-bold tabular-nums inline-flex items-center justify-center shrink-0 ${
                        isOpen
                          ? 'bg-[#1B4965] text-white dark:bg-[#D4A843] dark:text-[#0B1F2B]'
                          : 'bg-[#F8FAFC] dark:bg-[#243449] text-[#1B4965] dark:text-[#97CDE9]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      {dept && (
                        <span className="block text-[11px] font-semibold text-[#1B4965] dark:text-[#E0C279]">
                          {dept.nameAr}
                        </span>
                      )}
                      <span className="block font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-[#F8FAFC] leading-snug">
                        {faq.title}
                      </span>
                    </div>
                  </div>

                  <span className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] text-[#1B4965] dark:text-[#97CDE9] inline-flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-4 pt-3 text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed border-t border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B]">
                        {faq.faqAnswer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

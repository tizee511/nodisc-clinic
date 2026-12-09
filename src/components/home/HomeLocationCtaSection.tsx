import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Calendar, Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeLocationCtaSection: React.FC = () => {
  const { lang, isRTL, t, localizedConfig } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      id="clinic-location-section"
      className="bg-gradient-to-b from-[#F8FAFC] via-[#F0F7FB] to-white dark:from-[#0F172A] dark:via-[#0B1F2B] dark:to-[#0F172A] border-t border-[#E2E8F0] dark:border-[#334155]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4965] dark:text-[#E0C279] mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A843]" />
              <span>
                {lang === 'ar'
                  ? 'خدمة المراجعين والوصول السريع'
                  : 'Patient Access & Direct Desk'}
              </span>
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('home.locationHeading')}
            </h2>
            <GeometricTitleRule />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs sm:text-sm font-bold whitespace-nowrap transition-colors"
            >
              <Calendar className="w-4 h-4 text-[#E0C279]" />
              <span>{t('common.bookNow')}</span>
            </Link>
            <Link
              to="/locations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#97CDE9] text-xs sm:text-sm font-bold whitespace-nowrap transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#D4A843]" />
              <span>{t('nav.locations')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 1. Direct Contact Anchor Card */}
          <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white p-6 shadow-md border border-[#334155] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-[#E0C279] inline-flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-white">
                    {t('home.phonesLabel')}
                  </h3>
                  <p className="text-xs text-[#97CDE9]">
                    {lang === 'ar'
                      ? 'للاستفسارات السريعة وتنسيق المواعيد'
                      : 'For quick inquiries & booking coordination'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {localizedConfig.contact.phones.map((ph, idx) => (
                  <a
                    key={idx}
                    href={`tel:${ph.value.replace(/\s+/g, '')}`}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
                  >
                    <span className="text-xs text-slate-200 font-medium">{ph.label}</span>
                    <span className="font-mono text-sm font-bold text-white tabular-nums" dir="ltr">
                      {ph.value}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-2">
              <Link
                to="/contact"
                className="text-xs sm:text-sm font-semibold text-[#E0C279] hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{lang === 'ar' ? 'نموذج التواصل والشكاوى' : 'Contact & Inquiry Form'}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 2. Working Days & Hours Card */}
          <div className="lg:col-span-4 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] border-t-4 border-t-[#5FA8D3] p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#F0F7FB] dark:bg-[#243449] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#97CDE9] inline-flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                    {t('home.workingDaysLabel')}
                  </h3>
                  <p className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                    {localizedConfig.contact.workingDays}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {localizedConfig.contact.workingPeriods.map((period, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
                      {period.label}
                    </span>
                    <span className="font-mono font-semibold text-[#1B4965] dark:text-[#E0C279] tabular-nums">
                      {period.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
              {lang === 'ar'
                ? 'يفضل الحجز المسبق لتفادي وقت الانتظار في الفترات المزدحمة.'
                : 'Advance booking is recommended during peak consultation periods.'}
            </p>
          </div>

          {/* 3. Clinic Location & Branches Link Card */}
          <div className="lg:col-span-4 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] border-t-4 border-t-[#D4A843] p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#FBF8EE] dark:bg-[#243449] border border-[#ECDBAD] dark:border-[#334155] text-[#9B7125] dark:text-[#E0C279] inline-flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                    {t('home.addressLabel')}
                  </h3>
                  <p className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                    {localizedConfig.contact.city}
                  </p>
                </div>
              </div>

              <p className="text-sm font-medium text-[#1E293B] dark:text-[#F8FAFC] leading-relaxed">
                {localizedConfig.contact.address}
              </p>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] px-3.5 py-2.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                <span className="font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? 'أقرب معلم: ' : 'Landmark: '}
                </span>
                {localizedConfig.contact.landmark}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-2">
              <Link
                to="/locations"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B4965] dark:text-[#E0C279] hover:underline"
              >
                <span>{lang === 'ar' ? 'عرض الخريطة والفروع' : 'View Interactive Map & Branches'}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

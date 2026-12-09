import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { patientJourneySteps } from '../../data/clinicExtendedData';
import { GeometricTitleRule } from './HomeSectionHelpers';

export const HomePatientJourneySection: React.FC = () => {
  const { lang, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const previewSteps = patientJourneySteps.slice(0, 4);

  return (
    <section className="bg-white dark:bg-[#0B1F2B] border-y border-[#E2E8F0] dark:border-[#334155]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#E0C279] mb-1">
              <Compass className="w-3.5 h-3.5 text-[#D4A843]" />
              <span>
                {lang === 'ar'
                  ? 'مسار واضح من الاستشارة إلى التعافي'
                  : 'Clear Care Path From Consultation to Recovery'}
              </span>
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar'
                ? 'رحلتك العلاجية في نوديسك كلينك'
                : 'Your Patient Care Journey'}
            </h2>
            <GeometricTitleRule />
          </div>

          <Link
            to="/patient-journey"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <span>{lang === 'ar' ? 'دليل التحضير للزيارة الكامل' : 'Full Visit Prep Guide'}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {previewSteps.map((step) => (
            <div
              key={step.id}
              className="rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-lg bg-[#1B4965] text-[#E0C279] font-mono text-xs font-extrabold inline-flex items-center justify-center tabular-nums">
                    0{step.stepNumber}
                  </span>
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                    {lang === 'ar' ? `المرحلة ${step.stepNumber}` : `Step ${step.stepNumber}`}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? step.titleAr : step.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                  {lang === 'ar' ? step.summaryAr : step.summaryEn}
                </p>
              </div>
              <Link
                to={step.ctaTo}
                className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline inline-flex items-center gap-1 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]"
              >
                <span>{lang === 'ar' ? step.ctaLabelAr : step.ctaLabelEn}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

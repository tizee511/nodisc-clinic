import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { DoctorPortraitFrame } from '../ClinicLogoMark';
import { BookActionButton } from '../BookActionLink';
import { EASE_OUT_EXPO } from './HomeSectionHelpers';

export const HomeDoctorSection: React.FC = () => {
  const { lang, isRTL, t, localizedConfig, departments, doctors } = useLanguage();
  const [activePartnershipStep, setActivePartnershipStep] = useState<number>(0);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const featuredDoctor = doctors.find((d) => d.isFeatured) || doctors[0];
  if (!featuredDoctor) return null;

  const featuredDept = departments.find((d) => d.id === featuredDoctor.departmentId);

  const partnershipStages =
    lang === 'ar'
      ? [
          {
            num: '01',
            title: 'تقييم الحالة والتاريخ المرضي',
            tip: 'يستمع الاستشاري لتفاصيل الألم، مدة الأعراض، والعلاجات السابقة لوضع صورة سريرية دقيقة.',
          },
          {
            num: '02',
            title: 'مراجعة الفحوصات وتفسير MRI',
            tip: 'تُعرض مقاطع الرنين المغناطيسي مع شرح واضح لموقع الضغط العصبي أو الغضروف للمريض.',
          },
          {
            num: '03',
            title: 'مناقشة الخطة العلاجية المناسبة',
            tip: 'نبدأ بالحلول التحفظية غير الجراحية أولاً، ولا نلجأ للجراحة إلا عند الضرورة القصوى.',
          },
        ]
      : [
          {
            num: '01',
            title: 'Symptom & History Assessment',
            tip: 'Thorough neurological evaluation of pain patterns, duration, and prior therapies.',
          },
          {
            num: '02',
            title: 'MRI & Diagnostic Review',
            tip: 'Side-by-side visual walkthrough of spine/brain MRI slices in plain language.',
          },
          {
            num: '03',
            title: 'Shared Treatment Plan',
            tip: 'Conservative non-surgical therapy first; minimally invasive surgery only when truly indicated.',
          },
        ];

  return (
    <section className="bg-[#F8FAFC] dark:bg-[#0F172A] border-y border-[#E2E8F0] dark:border-[#334155]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm"
        >
          {/* Portrait Column */}
          <div className="lg:col-span-5 relative min-h-[360px] lg:min-h-[480px] bg-[#F0F7FB] dark:bg-[#143344] overflow-hidden group border-b lg:border-b-0 lg:border-e border-[#E2E8F0] dark:border-[#334155] flex items-stretch">
            {featuredDoctor.imageUrl ? (
              <>
                <img
                  src={featuredDoctor.imageUrl}
                  alt={featuredDoctor.nameAr}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F2B]/95 via-[#0B1F2B]/55 to-transparent p-6 pt-16 text-white">
                  <p className="text-xs font-semibold text-[#E0C279]">{featuredDept?.nameAr}</p>
                  <p className="font-display font-bold text-lg sm:text-xl mt-0.5">
                    {featuredDoctor.nameAr}
                  </p>
                  <p className="text-xs text-[#CBD5E1] mt-0.5" dir="ltr">
                    {featuredDoctor.nameEn}
                  </p>
                </div>
              </>
            ) : (
              <div className="w-full p-6 flex items-center justify-center">
                <DoctorPortraitFrame
                  imageUrl={featuredDoctor.imageUrl}
                  name={featuredDoctor.nameAr}
                  placeholderNote={featuredDoctor.imagePlaceholderNote}
                  size="lg"
                />
              </div>
            )}
          </div>

          {/* Editorial Details Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1B4965] dark:text-[#E0C279]">
                <span>{t('home.doctorSectionHeading')}</span>
                {featuredDept && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#64748B] dark:text-[#97CDE9] font-medium">
                      {featuredDept.nameAr}
                    </span>
                  </>
                )}
              </div>

              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                  {featuredDoctor.nameAr}
                </h2>
                <p className="text-sm sm:text-base font-semibold mt-1.5 text-[#1B4965] dark:text-[#97CDE9]">
                  {featuredDoctor.roleTitle}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
                {featuredDoctor.bio}
              </p>

              {/* Clickable Clinical Focus Areas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {featuredDoctor.focusAreas.slice(0, 4).map((area, i) => (
                  <BookActionButton
                    key={i}
                    departmentId={featuredDoctor.departmentId}
                    doctorId={featuredDoctor.id}
                    sourceLabel={area}
                    className="group w-full text-start rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#243449] hover:border-[#5FA8D3] p-3.5 flex items-center justify-between gap-2.5 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-[#1B4965] dark:bg-[#5FA8D3] text-white dark:text-[#0B1F2B] font-mono text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0 mt-0.5">
                        0{i + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#E0C279] leading-snug transition-colors">
                        {area}
                      </span>
                    </div>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#64748B] dark:text-[#CBD5E1] shrink-0" />
                  </BookActionButton>
                ))}
              </div>

              {/* 3-Step Patient Partnership Track */}
              <div className="rounded-xl border border-[#BCE0EF] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#143344] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1B4965] dark:text-[#E0C279]">
                  <ShieldCheck className="w-4 h-4 text-[#D4A843] shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'المريض شريك في القرار العلاجي — مراحل الاستشارة:'
                      : 'Patient-Partnered Care — Consultation Stages:'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {partnershipStages.map((step, idx) => {
                    const isSelected = activePartnershipStep === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePartnershipStep(idx)}
                        aria-pressed={isSelected}
                        className={`text-start rounded-xl px-3 py-2.5 border transition-colors flex items-center gap-2 ${
                          isSelected
                            ? 'bg-[#1B4965] text-white border-[#1B4965] dark:bg-[#5FA8D3] dark:text-[#0B1F2B] dark:border-[#5FA8D3]'
                            : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#1E293B] dark:text-[#F8FAFC] hover:border-[#5FA8D3]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-md font-mono text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-white/20 text-white dark:bg-[#0B1F2B]/20 dark:text-[#0B1F2B]'
                              : 'bg-[#F0F7FB] dark:bg-[#243449] text-[#1B4965] dark:text-[#97CDE9]'
                          }`}
                        >
                          {step.num}
                        </span>
                        <span className="font-bold leading-snug">{step.title}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePartnershipStep}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className="rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#D4A843] shrink-0 mt-0.5" />
                    <span>{partnershipStages[activePartnershipStep]?.tip}</span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {featuredDoctor.qualifications.length > 0 && (
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] space-y-1 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  <p className="font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
                    {lang === 'ar'
                      ? 'أبرز المؤهلات والمسار السريري:'
                      : 'Key Credentials & Clinical Focus:'}
                  </p>
                  <p className="leading-relaxed">
                    {featuredDoctor.qualifications.slice(0, 2).join(' · ')}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#334155] flex flex-wrap items-center gap-3">
              <BookActionButton
                departmentId={featuredDoctor.departmentId}
                doctorId={featuredDoctor.id}
                sourceLabel={featuredDoctor.nameAr}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-bold whitespace-nowrap transition-colors"
              >
                <Calendar className="w-4 h-4 text-[#E0C279]" />
                <span>{t('common.bookNow')}</span>
              </BookActionButton>

              {localizedConfig.contact.whatsappUrl && (
                <a
                  href={`${localizedConfig.contact.whatsappUrl}?text=${encodeURIComponent(
                    lang === 'ar'
                      ? 'مرحبًا د. محمد الجرباني، أود حجز موعد استشارة طبية.'
                      : 'Hello Dr. Mohammed Al-Jurbani, I would like to book a consultation.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-sm font-bold whitespace-nowrap transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'حجز عبر واتساب' : 'Book via WhatsApp'}</span>
                </a>
              )}

              <Link
                to={`/doctors/${featuredDoctor.slug}`}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#243449] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC] text-sm font-bold whitespace-nowrap transition-colors"
              >
                <span>{t('home.doctorProfileCta')}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

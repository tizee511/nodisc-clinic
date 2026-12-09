import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Printer,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DoctorPortraitFrame } from '../components/ClinicLogoMark';
import { BookActionButton } from '../components/BookActionLink';
import { ClinicalTrustStrip } from '../components/ClinicalTrustStrip';
import { clinicLocationsData } from '../data/locations';
import { doctorCareerTimeline, doctorMembershipsNote } from '../data/clinicExtendedData';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const DoctorProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, isRTL, t, localizedConfig, doctors, departments, services, library } =
    useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const [activePartnershipStep, setActivePartnershipStep] = useState<number>(0);

  const doctor = doctors.find((d) => d.slug === slug || d.id === slug);

  if (!doctor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'الملف غير موجود' : 'Doctor profile not found'}
        </h1>
        <Link
          to="/doctors"
          className="btn-interactive inline-flex px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-semibold"
        >
          {t('nav.doctors')}
        </Link>
      </div>
    );
  }

  const dept = departments.find((d) => d.id === doctor.departmentId);
  const linkedServices = services.filter(
    (s) => doctor.serviceIds.includes(s.id) || s.doctorId === doctor.id
  );
  const linkedLibrary = library.filter((l) => l.doctorId === doctor.id);

  const partnershipSteps =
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

  const focusBadgeColors = [
    'from-[#1B4965] to-[#143344]',
    'from-[#3176A6] to-[#1B4965]',
    'from-[#5FA8D3] to-[#285F85]',
    'from-[#9B7125] to-[#D4A843]',
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
        <div>
          <Breadcrumbs
            items={[
              { label: t('nav.doctors'), to: '/doctors' },
              { label: doctor.nameAr },
            ]}
          />

          {/* Framed Hero Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/35 to-[#D4A843]/35 shadow-sm"
          >
            <div className="relative overflow-hidden rounded-[22.5px] bg-white dark:bg-[#1E293B] p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              {/* Subtle Architectural Grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #1B4965 1px, transparent 1px), linear-gradient(to bottom, #1B4965 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Portrait Column */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT_EXPO }}
                className="relative lg:col-span-4 flex flex-col items-center gap-3"
              >
                <div className="group w-full max-w-sm rounded-2xl p-[2px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/35 to-[#D4A843]/35 shadow-sm">
                  <div className="rounded-[14px] overflow-hidden bg-white dark:bg-[#0B1F2B]">
                    <DoctorPortraitFrame
                      imageUrl={doctor.imageUrl}
                      name={doctor.nameAr}
                      placeholderNote={doctor.imagePlaceholderNote}
                      size="lg"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] text-center">
                  {lang === 'ar'
                    ? 'إشراف سريري مباشر · مركز نوديسك كلينك'
                    : 'Direct Clinical Supervision · NODISC Clinic'}
                </p>
              </motion.div>

              {/* Editorial Details Column */}
              <div className="relative lg:col-span-8 space-y-6">
                <div className="space-y-2">
                  {dept && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <Link
                        to={`/departments/${dept.slug}`}
                        className="text-[#3176A6] dark:text-[#97CDE9] hover:underline"
                      >
                        {dept.nameAr}
                      </Link>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="text-[#64748B] dark:text-slate-400 font-medium" dir="ltr">
                        {dept.nameEn}
                      </span>
                    </div>
                  )}

                  <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                    {doctor.nameAr}
                  </h1>
                  <p className="text-sm text-[#64748B] dark:text-slate-400" dir="ltr">
                    {doctor.nameEn}
                  </p>
                  <p className="text-base font-bold text-[#1B4965] dark:text-[#E0C279] pt-1">{doctor.roleTitle}</p>
                </div>

                <p className="text-base text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">{doctor.bio}</p>

                {/* Clinical Approach Reassurance Callout */}
                <div className="rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] px-4 py-3 flex items-start gap-2.5">
                  <ShieldCheck className="w-4.5 h-4.5 text-[#1B4965] dark:text-[#D4A843] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-semibold text-[#1B4965] dark:text-[#CBD5E1] leading-relaxed">
                    {lang === 'ar'
                      ? 'نهجنا الطبي: نبدأ باستنفاد جميع حلول العلاج التحفظي والتأهيل غير الجراحي، ونقصر التدخل الجراحي الميكروسكوبي على الحالات التي تستدعي ذلك فقط.'
                      : 'Our Approach: We exhaust non-surgical conservative and rehab options first, reserving microsurgical intervention strictly for clearly indicated cases.'}
                  </p>
                </div>

                {/* Primary CTA Row */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                  <BookActionButton
                    departmentId={doctor.departmentId}
                    doctorId={doctor.id}
                    sourceLabel={doctor.nameAr}
                    className="btn-interactive btn-sheen w-full sm:w-auto justify-center min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#1B4965] to-[#143344] hover:from-[#143344] hover:to-[#0B1F2B] text-white border border-[#5FA8D3]/35 text-sm font-bold shadow-[0_8px_20px_-6px_rgba(27,73,101,0.45)] whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4 text-[#D4A843]" />
                    <span>{t('common.bookNow')}</span>
                  </BookActionButton>

                  {localizedConfig.contact.whatsappUrl && (
                    <a
                      href={`${localizedConfig.contact.whatsappUrl}?text=${encodeURIComponent(
                        lang === 'ar'
                          ? `مرحبًا، أود حجز استشارة طبية مع ${doctor.nameAr}.`
                          : `Hello, I would like to book a consultation with ${doctor.nameEn}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-interactive flex-1 sm:flex-none justify-center min-h-[46px] inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl border border-emerald-500/45 bg-emerald-50/75 dark:bg-emerald-950/50 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-sm font-bold whitespace-nowrap shadow-2xs"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span>{t('common.whatsapp')}</span>
                    </a>
                  )}

                  <Link
                    to="/specializations"
                    className="btn-interactive flex-1 sm:flex-none justify-center min-h-[46px] inline-flex items-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1F2B] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#97CDE9] text-sm font-bold whitespace-nowrap"
                  >
                    <span>{t('nav.specializations')}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print btn-interactive justify-center min-h-[46px] inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] hover:border-[#5FA8D3] text-[#64748B] dark:text-[#CBD5E1] hover:text-[#1B4965] dark:hover:text-[#97CDE9] text-xs sm:text-sm font-bold whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'طباعة الملف التعريفي' : 'Print Profile'}</span>
                  </button>
                </div>

                {/* Interactive Clinical Trust Strip */}
                <ClinicalTrustStrip compact />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive 3-Step Patient Partnership Track */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="rounded-2xl p-[1.5px] bg-gradient-to-r from-[#1B4965]/35 via-[#5FA8D3]/45 to-[#D4A843]/40 shadow-xs"
        >
          <div className="rounded-[14.5px] bg-gradient-to-br from-[#F0F7FB] via-white to-[#FBF8EE]/45 dark:from-[#0B1F2B] dark:via-[#1E293B] dark:to-[#1E293B] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#1B4965] text-[#D4A843] inline-flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                    {lang === 'ar'
                      ? 'المريض شريك في القرار العلاجي — مراحل الاستشارة مع الدكتور'
                      : 'Patient-Partnered Care — Your Consultation Track'}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                    {lang === 'ar'
                      ? 'اضغط على أي خطوة لمعرفة تفاصيل الفحص واتخاذ القرار الطبي المشترك'
                      : 'Select any step to see how your clinical assessment and treatment plan unfold'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
              {partnershipSteps.map((step, idx) => {
                const isSelected = activePartnershipStep === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActivePartnershipStep(idx)}
                    aria-pressed={isSelected}
                    className={`btn-interactive text-start rounded-xl px-4 py-3 border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#1B4965] to-[#143344] text-white border-[#1B4965] dark:border-[#5FA8D3] shadow-[0_8px_18px_-6px_rgba(27,73,101,0.45)]'
                        : 'bg-white dark:bg-[#0B1F2B] border-[#E2E8F0] dark:border-[#334155] text-[#1E293B] dark:text-[#F8FAFC] hover:border-[#5FA8D3]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-extrabold tabular-nums inline-flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#D4A843]/25 text-[#E0C279]'
                          : 'bg-[#F0F7FB] dark:bg-[#1E293B] text-[#1B4965] dark:text-[#97CDE9]'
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
                className="rounded-xl bg-white/95 dark:bg-[#0B1F2B]/90 border border-[#BCE0EF] dark:border-[#334155] px-4 py-3 text-xs sm:text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4.5 h-4.5 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                <span>{partnershipSteps[activePartnershipStep]?.tip}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Qualifications, Experience, Interactive Focus Areas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Qualifications Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0, ease: EASE_OUT_EXPO }}
            className="rounded-2xl p-[1.5px] bg-gradient-to-br from-[#D4A843]/45 via-[#BCE0EF] to-[#E2E8F0] dark:from-[#D4A843]/35 dark:via-[#334155] dark:to-[#334155] shadow-xs"
          >
            <div className="relative h-full rounded-[14.5px] bg-white dark:bg-[#1E293B] p-6 space-y-4">
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-6 h-[3px] rounded-b-full bg-gradient-to-r from-[#D4A843] to-[#9B7125]"
              />
              <div className="flex items-center gap-3 pt-1">
                <span className="w-10 h-10 rounded-xl bg-[#1B4965] text-[#D4A843] inline-flex items-center justify-center shrink-0 shadow-xs">
                  <Award className="w-5 h-5" />
                </span>
                <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                  {t('doctorPage.qualifications')}
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                {doctor.qualifications.map((q, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#D4A843]/60 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1B4965] dark:text-[#D4A843] shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>

          {/* Experiences Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT_EXPO }}
            className="rounded-2xl p-[1.5px] bg-gradient-to-br from-[#5FA8D3]/50 via-[#BCE0EF] to-[#E2E8F0] dark:from-[#5FA8D3]/35 dark:via-[#334155] dark:to-[#334155] shadow-xs"
          >
            <div className="relative h-full rounded-[14.5px] bg-white dark:bg-[#1E293B] p-6 space-y-4">
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-6 h-[3px] rounded-b-full bg-gradient-to-r from-[#5FA8D3] to-[#1B4965]"
              />
              <div className="flex items-center gap-3 pt-1">
                <span className="w-10 h-10 rounded-xl bg-[#3176A6] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                  <Stethoscope className="w-5 h-5" />
                </span>
                <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                  {t('doctorPage.experiences')}
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                {doctor.experiences.map((ex, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] transition-colors"
                  >
                    <span className="w-5 h-5 rounded-md bg-[#F0F7FB] dark:bg-[#1E293B] text-[#1B4965] dark:text-[#97CDE9] font-mono text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0 mt-0.5">
                      0{i + 1}
                    </span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>

          {/* Interactive Focus Areas Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="rounded-2xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/40 via-[#5FA8D3]/40 to-[#D4A843]/40 shadow-xs"
          >
            <div className="relative h-full rounded-[14.5px] bg-white dark:bg-[#1E293B] p-6 space-y-4">
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-6 h-[3px] rounded-b-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843]"
              />
              <div className="flex items-center gap-3 pt-1">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B4965] to-[#D4A843] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                  <Activity className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                    {t('doctorPage.focusAreas')}
                  </h2>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {lang === 'ar' ? 'اضغط على المجال لبدء الحجز' : 'Tap any area to book'}
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                {doctor.focusAreas.map((area, i) => (
                  <BookActionButton
                    key={i}
                    departmentId={doctor.departmentId}
                    doctorId={doctor.id}
                    sourceLabel={area}
                    className="btn-interactive group w-full text-start p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] flex items-center justify-between gap-2.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg bg-gradient-to-br ${
                          focusBadgeColors[i % focusBadgeColors.length]
                        } text-white font-mono text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0`}
                      >
                        0{i + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] leading-snug">
                        {area}
                      </span>
                    </div>
                    <ArrowIcon className="w-4 h-4 text-slate-400 group-hover:text-[#5FA8D3] shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  </BookActionButton>
                ))}
              </div>
            </div>
          </motion.section>
        </div>

        {/* Career Timeline, Scientific Memberships & Working Branches Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Professional Career Timeline */}
          <section className="lg:col-span-7 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 space-y-5 shadow-xs">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'المسار المهني والإكلينيكي' : 'Clinical & Surgical Trajectory'}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] mt-1">
                {lang === 'ar'
                  ? 'محطات التخصص والممارسة السريرية المعتمدة في جراحة المخ والأعصاب'
                  : 'Core phases of neurosurgical practice and multidisciplinary spine leadership'}
              </p>
            </div>
            <ol className="space-y-4 border-s-2 border-[#BCE0EF] dark:border-[#334155] ps-5">
              {doctorCareerTimeline.map((item, idx) => (
                <li key={idx} className="relative space-y-1">
                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-full bg-[#1B4965] dark:bg-[#5FA8D3] border-2 border-white dark:border-[#1E293B] absolute -start-[27px] top-1.5"
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B7125] dark:text-[#E0C279] block">
                    {lang === 'ar' ? item.phaseAr : item.phaseEn}
                  </span>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-[#F8FAFC]">
                    {lang === 'ar' ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {lang === 'ar' ? item.descAr : item.descEn}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Scientific Memberships & Outreach Note */}
          <section className="lg:col-span-5 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#D4A843] inline-flex items-center justify-center shrink-0">
                <Award className="w-4.5 h-4.5" />
              </span>
              <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'العضويات والمشاركات العلمية' : 'Scientific Memberships & Outreach'}
              </h2>
            </div>
            <ul className="space-y-3">
              {(lang === 'ar' ? doctorMembershipsNote.ar : doctorMembershipsNote.en).map(
                (note, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-xs sm:text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                )
              )}
            </ul>
          </section>
        </div>

        {/* Doctor Working Branches & Clinic Hours */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'فروع العيادة وجدول الاستقبال' : 'Consultation Branches & Clinic Hours'}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] mt-1">
                {lang === 'ar'
                  ? 'اختر الفرع المناسب لمراجعة العنوان التفصيلي أو حجز موعدك مسبقًا'
                  : 'Select a branch to inspect full directions or confirm an advance booking'}
              </p>
            </div>
            <Link
              to="/locations"
              className="btn-interactive inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
            >
              <span>{t('nav.locations')}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {clinicLocationsData.map((loc) => (
              <Link
                key={loc.id}
                to={`/locations/${loc.slug}`}
                className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-5 space-y-3 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                    {lang === 'ar' ? loc.nameAr : loc.nameEn}
                  </span>
                  {loc.isPrimary && (
                    <span className="px-2 py-0.5 rounded-md bg-[#D4A843]/20 text-[#9B7125] dark:text-[#E0C279] text-[10px] font-bold shrink-0">
                      {lang === 'ar' ? 'رئيسي' : 'Primary'}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0 mt-0.5" />
                    <span>{lang === 'ar' ? loc.addressAr : loc.addressEn}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#D4A843] shrink-0 mt-0.5" />
                    <span>{lang === 'ar' ? loc.workingHoursAr : loc.workingHoursEn}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Linked Services */}
        {linkedServices.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
                  {t('doctorPage.linkedServices')}
                </h2>
                <div aria-hidden="true" className="flex items-center gap-1.5 mt-2">
                  <span className="h-[3px] w-10 rounded-full bg-gradient-to-r from-[#1B4965] to-[#5FA8D3]" />
                  <span className="w-1.5 h-1.5 rotate-45 rounded-[1px] bg-[#D4A843]" />
                </div>
              </div>
              <Link
                to="/services"
                className="btn-interactive inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] whitespace-nowrap"
              >
                <span>{t('common.viewAll')}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {linkedServices.map((srv, idx) => (
                <motion.div
                  key={srv.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                  className="group relative overflow-hidden bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] hover:shadow-md flex flex-col justify-between transition-all"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-5 h-[3px] rounded-b-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843] opacity-75 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="p-5 pt-6">
                    <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                      <Link to={`/services/${srv.slug}`}>{srv.title}</Link>
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                      {srv.shortDesc}
                    </p>
                  </div>
                  <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex items-center justify-between gap-2">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="btn-interactive inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E293B] hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:text-white border border-[#E2E8F0] dark:border-[#334155] hover:border-transparent text-xs font-bold shadow-2xs transition-all duration-200 whitespace-nowrap"
                    >
                      <span>{t('common.readMore')}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </Link>
                    <BookActionButton
                      departmentId={srv.departmentId}
                      serviceId={srv.id}
                      doctorId={doctor.id}
                      sourceLabel={srv.title}
                      className="btn-interactive btn-sheen text-xs font-bold px-3.5 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white shadow-2xs"
                    >
                      {t('common.bookService')}
                    </BookActionButton>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Linked Library Materials */}
        {linkedLibrary.length > 0 && (
          <section className="space-y-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
                {t('doctorPage.linkedLibrary')}
              </h2>
              <div aria-hidden="true" className="flex items-center gap-1.5 mt-2">
                <span className="h-[3px] w-10 rounded-full bg-gradient-to-r from-[#5FA8D3] to-[#1B4965]" />
                <span className="w-1.5 h-1.5 rotate-45 rounded-[1px] bg-[#D4A843]" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {linkedLibrary.map((item) => (
                <Link
                  key={item.id}
                  to={`/library/${item.slug}`}
                  className="btn-interactive group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] hover:shadow-md overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-5 space-y-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3176A6] dark:text-[#97CDE9]">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{item.typeLabel}</span>
                    </span>
                    <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#1E293B] group-hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] group-hover:text-white border border-[#E2E8F0] dark:border-[#334155] group-hover:border-transparent text-xs font-bold shadow-2xs transition-all duration-200 whitespace-nowrap">
                      <span>{t('common.readMore')}</span>
                      <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </MotionConfig>
  );
};

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { patientJourneySteps } from '../data/clinicExtendedData';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookActionButton } from '../components/BookActionLink';
import { EmergencyRedFlagsSection } from '../components/EmergencyRedFlagsSection';

export const PatientJourneyPage: React.FC = () => {
  const { lang, isRTL, t, library } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const faqs = library.filter((l) => l.type === 'faq').slice(0, 4);

  const prepChecklist =
    lang === 'ar'
      ? [
          {
            id: 'prep-mri',
            title: 'أفلام أو قرص CD لأشعة الرنين المغناطيسي (MRI) أو المقطعية (CT)',
            note: 'يفضل إحضار أحدث الفحوصات التصويرية والتقارير المرفقة بها إن وجدت.',
          },
          {
            id: 'prep-meds',
            title: 'قائمة الأدوية والمسكنات المستخدمة حاليًا',
            note: 'تشمل أدوية الأمراض المزمنة أو مميعات الدم لتفادي أي تعارض دوائي.',
          },
          {
            id: 'prep-history',
            title: 'ملخص التاريخ المرضي أو تقارير العمليات السابقة',
            note: 'يساعد الاستشاري في تقييم تطور الحالة دون تكرار فحوصات سابقة.',
          },
          {
            id: 'prep-time',
            title: 'الحضور قبل الموعد بـ 15 دقيقة مع مرافق عند الحاجة',
            note: 'لتسهيل استكمال التسجيل في الاستقبال وترتيب ملف الأشعة.',
          },
        ]
      : [
          {
            id: 'prep-mri',
            title: 'Recent MRI / CT films and digital CD/USB discs',
            note: 'Bring your latest imaging films alongside any radiology reports.',
          },
          {
            id: 'prep-meds',
            title: 'Complete list of current medications & pain relievers',
            note: 'Include blood thinners or chronic condition prescriptions.',
          },
          {
            id: 'prep-history',
            title: 'Previous discharge notes or surgical summaries',
            note: 'Helps the consultant track symptom progression accurately.',
          },
          {
            id: 'prep-time',
            title: 'Arrive 15 minutes early (with a companion if mobility is limited)',
            note: 'Allows smooth registration at Ibn Sina Diagnostic Center reception.',
          },
        ];

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-12">
      {/* Header Banner */}
      <div className="space-y-6">
        <Breadcrumbs
          items={[{ label: lang === 'ar' ? 'رحلة المريض ودليل الزيارة' : 'Patient Journey & Visit Guide' }]}
        />

        <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/35 to-[#D4A843]/35 shadow-sm">
          <div className="rounded-[22.5px] bg-white dark:bg-[#1E293B] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B7125] dark:text-[#E0C279]">
                <ClipboardCheck className="w-4 h-4 text-[#D4A843]" />
                <span>{lang === 'ar' ? 'من الطلب حتى التعافي الكامل' : 'From Request to Recovery'}</span>
              </span>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                {lang === 'ar'
                  ? 'رحلة المريض ودليل التحضير للزيارة في نوديسك'
                  : 'NODISC Patient Journey & Visit Preparation Guide'}
              </h1>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                {lang === 'ar'
                  ? 'دليل عملي من 8 خطوات واضحة يوضح كيفية حجز الموعد، وماذا تحضر معك من أشعة وتقارير، وكيف نبدأ بالمسار التحفظي غير الجراحي أولًا.'
                  : 'An 8-step patient pathway detailing booking confirmation, what MRI/CT records to bring, and our conservative-first neurological evaluation.'}
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
              <BookActionButton
                sourceLabel={lang === 'ar' ? 'دليل رحلة المريض' : 'Patient Journey'}
                className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1B4965] to-[#143344] text-white text-sm font-bold shadow-sm"
              >
                <Calendar className="w-4 h-4 text-[#D4A843]" />
                <span>{t('common.bookNow')}</span>
              </BookActionButton>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-interactive inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9]"
              >
                <Printer className="w-4 h-4" />
                <span>{lang === 'ar' ? 'طباعة دليل الزيارة' : 'Print Visit Guide'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Pre-Visit Preparation Checklist */}
      <section className="rounded-2xl border border-[#BCE0EF] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#1E293B] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#1B4965] dark:text-[#D4A843]" />
            <div>
              <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'قائمة التجهيز السريع قبل الزيارة' : 'Pre-Visit Preparation Checklist'}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                {lang === 'ar'
                  ? 'اضغط لتحديد البنود الجاهزة لديك قبل التوجه إلى العيادة'
                  : 'Check off each item as you prepare your medical records'}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] tabular-nums">
            {Object.values(checkedItems).filter(Boolean).length} / {prepChecklist.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prepChecklist.map((item) => {
            const checked = Boolean(checkedItems[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleCheck(item.id)}
                className={`text-start rounded-xl p-4 border transition-all flex items-start gap-3 ${
                  checked
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700'
                    : 'bg-white dark:bg-[#0B1F2B] border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                    checked
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                </span>
                <div className="space-y-1">
                  <p className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {item.note}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 8-Step Patient Journey Timeline */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'المراحل الثماني لمسارك الطبي' : 'Your 8-Step Clinical Pathway'}
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-1">
            {lang === 'ar'
              ? 'ترابط منظم بين الاستشارة السريرية والأشعة وعلاج الألم والتأهيل الحركي والصيدلية.'
              : 'Coordinated continuity uniting consultation, imaging review, pain management, physiotherapy, and pharmacy.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {patientJourneySteps.map((step) => (
            <article
              key={step.id}
              className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1B4965] text-[#D4A843] font-mono text-sm font-extrabold tabular-nums">
                    0{step.stepNumber}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#5FA8D3]" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? step.titleAr : step.titleEn}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                  {lang === 'ar' ? step.summaryAr : step.summaryEn}
                </p>
                <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-700/70">
                  {(lang === 'ar' ? step.checklistAr : step.checklistEn).map((chk, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[#1E293B] dark:text-[#CBD5E1]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <Link
                  to={step.ctaTo}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                >
                  <span>{lang === 'ar' ? step.ctaLabelAr : step.ctaLabelEn}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Patient Journey FAQs */}
      {faqs.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'أسئلة شائعة قبل الزيارة' : 'Pre-Visit Frequently Asked Questions'}
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 text-start flex items-center justify-between gap-4"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#1E293B] dark:text-[#F8FAFC]">
                      {faq.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#64748B] dark:text-[#CBD5E1] border-t border-slate-100 dark:border-slate-700/70 pt-3">
                      {faq.faqAnswer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <EmergencyRedFlagsSection />
    </div>
  );
};

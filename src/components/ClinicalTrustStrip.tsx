import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Layers,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

interface TrustItem {
  id: string;
  metric: string;
  title: string;
  subtitle: string;
  detail: string;
  ctaLabel: string;
  ctaTo: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  badgeBg: string;
  metricColor: string;
  ctaBg: string;
}

export const ClinicalTrustStrip: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang, isRTL } = useLanguage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const items: TrustItem[] = [
    {
      id: 'conservative',
      metric: lang === 'ar' ? 'تحفظي أولاً' : 'Non-Surgical',
      title: lang === 'ar' ? 'الشد الرقمي والعلاج التحفظي' : 'Decompression & Rehab',
      subtitle: lang === 'ar' ? 'تأهيل قبل الجراحة' : 'Conservative-First Care',
      detail:
        lang === 'ar'
          ? 'نبدأ دائمًا بالتقييم الدقيق والعلاج الدوائي الموجه، والعلاج الطبيعي والشد الرقمي للعمود الفقري وعلاج الألم التداخلي لتجنب الجراحة متى أمكن ذلك طبيًا.'
          : 'We prioritize thorough assessment, targeted medical therapy, computerized spinal decompression, and interventional pain care whenever non-surgical recovery is medically appropriate.',
      ctaLabel: lang === 'ar' ? 'احجز تقييم حالتك' : 'Evaluate Your Case',
      ctaTo: '/book',
      icon: Activity,
      accentColor: 'border-t-emerald-600 dark:border-t-emerald-400',
      badgeBg: 'bg-[#059669] text-white',
      metricColor: 'text-[#059669] dark:text-emerald-400',
      ctaBg: 'bg-[#059669] hover:bg-emerald-700 text-white',
    },
    {
      id: 'specialties',
      metric: lang === 'ar' ? '13 تخصصًا' : '13 Specialties',
      title: lang === 'ar' ? 'المخ والأعصاب والعمود الفقري' : 'Brain, Spine & Pain',
      subtitle: lang === 'ar' ? 'تغطية جراحية وعلاجية شاملة' : 'Comprehensive Scope',
      detail:
        lang === 'ar'
          ? 'رعاية تخصصية تغطي 13 مسارًا دقيقًا في جراحة المخ والأعصاب والعمود الفقري، الانزلاق الغضروفي، تضيق القناة الشوكية، والأعصاب الطرفية بالتعاون مع الصيدلية.'
          : 'Specialized care spanning 13 clinical pathways across brain surgery, disc herniation, spinal stenosis, peripheral nerves, pain management, and clinical pharmacy.',
      ctaLabel: lang === 'ar' ? 'استعراض 13 تخصصًا' : 'View 13 Subspecialties',
      ctaTo: '/specializations',
      icon: Layers,
      accentColor: 'border-t-[#1B4965] dark:border-t-[#5FA8D3]',
      badgeBg: 'bg-[#1B4965] dark:bg-[#5FA8D3] text-white dark:text-[#0B1F2B]',
      metricColor: 'text-[#1B4965] dark:text-[#97CDE9]',
      ctaBg: 'bg-[#1B4965] hover:bg-[#143344] text-white',
    },
    {
      id: 'standards',
      metric: 'Mayo Clinic',
      title: lang === 'ar' ? 'معايير علاج الألم والقرار المشترك' : 'Evidence-Based Protocols',
      subtitle: lang === 'ar' ? 'بإشراف د. محمد الجرباني' : 'Led by Dr. Al-Jurbani',
      detail:
        lang === 'ar'
          ? 'تطبيق بروتوكولات علاج الألم المعتمدة على معايير Mayo Clinic ومراجعة مقاطع الرنين المغناطيسي مع المريض بشفافية تامة لاختيار المسار العلاجي الأنسب.'
          : 'Applying Mayo Clinic-aligned pain rehabilitation protocols and transparent MRI walkthroughs so every patient understands and participates in their treatment decision.',
      ctaLabel: lang === 'ar' ? 'السيرة المهنية للاستشاري' : 'Consultant Profile',
      ctaTo: '/doctors',
      icon: Stethoscope,
      accentColor: 'border-t-[#D4A843]',
      badgeBg: 'bg-[#D4A843] text-[#0B1F2B]',
      metricColor: 'text-[#9B7125] dark:text-[#E0C279]',
      ctaBg: 'bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B]',
    },
  ];

  const activeItem = items.find((i) => i.id === activeId) || null;

  return (
    <div
      className={
        compact
          ? 'space-y-2.5'
          : 'space-y-3 pt-4 border-t border-[#E2E8F0] dark:border-[#334155]'
      }
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B] dark:text-[#CBD5E1]">
        <span className="inline-flex items-center gap-1.5 text-[#1B4965] dark:text-[#97CDE9]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4A843]" />
          <span>
            {lang === 'ar'
              ? 'ركائز الرعاية الطبية المعتمدة (اضغط لعرض التفاصيل)'
              : 'Clinical Care Pillars (Tap to inspect details)'}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActiveId(isActive ? null : item.id)}
              aria-expanded={isActive}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
              className={`group relative rounded-xl border border-t-[3px] ${item.accentColor} bg-white dark:bg-[#1E293B] p-3.5 text-start flex flex-col justify-between gap-2.5 transition-all duration-200 ${
                isActive
                  ? 'border-[#1B4965] dark:border-[#5FA8D3] ring-2 ring-[#5FA8D3]/25 shadow-md'
                  : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <span
                    className={`font-display text-sm sm:text-base font-extrabold block tracking-tight ${item.metricColor}`}
                  >
                    {item.metric}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] dark:text-[#CBD5E1] block truncate">
                    {item.subtitle}
                  </span>
                </div>

                <span
                  className={`w-8 h-8 rounded-lg ${item.badgeBg} inline-flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]">
                <span className="text-xs font-bold text-[#1E293B] dark:text-[#F8FAFC] leading-snug">
                  {item.title}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    item.metricColor
                  } ${isActive ? 'rotate-180' : 'opacity-75 group-hover:opacity-100'}`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeItem && (
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="rounded-xl border border-[#BCE0EF] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                className={`w-9 h-9 rounded-lg ${activeItem.badgeBg} inline-flex items-center justify-center shrink-0 mt-0.5`}
              >
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-extrabold ${activeItem.metricColor}`}>
                    {activeItem.metric}
                  </span>
                  <span className="text-sm font-bold text-[#1E293B] dark:text-[#F8FAFC]">
                    {activeItem.title}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                  {activeItem.detail}
                </p>
              </div>
            </div>

            <div className="flex items-center shrink-0">
              <Link
                to={activeItem.ctaTo}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${activeItem.ctaBg}`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{activeItem.ctaLabel}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

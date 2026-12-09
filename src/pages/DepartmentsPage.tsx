import React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Phone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { BookActionButton } from '../components/BookActionLink';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const DepartmentsPage: React.FC = () => {
  const { lang, isRTL, t, departments, services } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
        <div>
          <Breadcrumbs items={[{ label: t('nav.departmentsHub') }]} />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
            className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/40 to-[#D4A843]/35 shadow-sm"
          >
            <div className="relative overflow-hidden rounded-[22.5px] bg-white dark:bg-[#1E293B] p-6 sm:p-10 space-y-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #1B4965 1px, transparent 1px), linear-gradient(to bottom, #1B4965 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    <Layers className="w-4 h-4 text-[#D4A843]" />
                    <span>
                      {lang === 'ar'
                        ? '4 وحدات طبية وعلاجية مترابطة تحت إشراف مباشر'
                        : '4 Integrated Clinical & Therapeutic Units'}
                    </span>
                  </div>
                  <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC]">
                    {t('nav.departmentsHub')}
                  </h1>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {lang === 'ar'
                      ? 'تتكامل أقسام نوديسك كلينك لتأمين رحلة علاجية سلسة من التشخيص الاستشاري وجراحة المخ والأعصاب إلى علاج الألم، والتأهيل الحركي بالشد الرقمي، والصيدلية التخصصية.'
                      : 'NODISC Clinic integrates Consultant Neurosurgery & Spine Care, Pain Management, Digital Spinal Rehabilitation, and Clinical Pharmacy for coordinated end-to-end recovery.'}
                  </p>
                </div>

                <Link
                  to="/specializations"
                  className="btn-interactive inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-bold shadow-sm shrink-0 self-start lg:self-center"
                >
                  <Sparkles className="w-4 h-4 text-[#D4A843]" />
                  <span>{t('nav.specializations')}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4 Departments Detailed Cards */}
        <div className="space-y-6">
          {departments.map((dept, idx) => {
            const deptServicesCount = services.filter((s) => s.departmentId === dept.id).length;
            return (
              <motion.section
                key={dept.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                className="rounded-3xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] overflow-hidden shadow-xs hover:border-[#5FA8D3] transition-colors"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative">
                    <SafeImage
                      src={dept.image}
                      alt={dept.nameAr}
                      aspectClass="aspect-[16/10] lg:h-full lg:aspect-auto min-h-[240px]"
                    />
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3176A6] dark:text-[#97CDE9]" dir="ltr">
                          {dept.nameEn}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#D4A843] tabular-nums">
                          0{idx + 1} · {deptServicesCount}{' '}
                          {lang === 'ar' ? 'خدمات مرتبطة' : 'Services'}
                        </span>
                      </div>

                      <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
                        <Link
                          to={`/departments/${dept.slug}`}
                          className="hover:text-[#1B4965] dark:hover:text-[#97CDE9] transition-colors"
                        >
                          {dept.nameAr}
                        </Link>
                      </h2>

                      <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                        {dept.fullOverview}
                      </p>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                        {dept.scopeItems.slice(0, 4).map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-[#1E293B] dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#0B1F2B]/70 border border-[#E2E8F0] dark:border-[#334155] rounded-xl p-3"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700/70 space-y-4">
                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#5FA8D3]" />
                          {dept.workingHoursNote}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#D4A843]" />
                          {dept.contactNote}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/departments/${dept.slug}`}
                          className="btn-interactive inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs sm:text-sm font-bold shadow-2xs"
                        >
                          <span>{t('common.readMore')}</span>
                          <ArrowIcon className="w-4 h-4" />
                        </Link>

                        {dept.isPharmacy ? (
                          <Link
                            to="/store"
                            className="btn-interactive inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4A843]/60 bg-[#FBF8EE] dark:bg-[#0B1F2B] text-[#7A5420] dark:text-[#E0C279] text-xs sm:text-sm font-bold"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>{t('departmentPage.openStoreCta')}</span>
                          </Link>
                        ) : (
                          <BookActionButton
                            departmentId={dept.id}
                            sourceLabel={dept.nameAr}
                            className="btn-interactive inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC] text-xs sm:text-sm font-bold"
                          >
                            <Calendar className="w-4 h-4 text-[#D4A843]" />
                            <span>{t('common.bookNow')}</span>
                          </BookActionButton>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          })}
        </div>

        {/* Bridge CTA to 13 Subspecialties */}
        <section className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE] dark:bg-[#243449] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#1B4965] text-[#D4A843] inline-flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar'
                  ? 'هل تبحث عن حالة محددة ضمن الـ 13 تخصصًا دقيقًا؟'
                  : 'Looking for a Specific Condition Across Our 13 Subspecialties?'}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1]">
                {lang === 'ar'
                  ? 'استعرض الدليل الكامل لتخصصات جراحة المخ والأعصاب والعمود الفقري وعلاج الألم.'
                  : 'Browse our complete directory of brain, spine, pediatric, and nerve subspecialties.'}
              </p>
            </div>
          </div>
          <Link
            to="/specializations"
            className="btn-interactive inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-bold whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <span>{t('nav.specializations')}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </section>
      </div>
    </MotionConfig>
  );
};

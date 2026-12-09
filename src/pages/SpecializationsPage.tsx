import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookActionButton } from '../components/BookActionLink';
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';
import {
  getLocalizedSpecializations,
  SPECIALIZATION_ICONS,
  type SpecializationCategoryKey,
} from '../data/specializations';
import { matchesNormalizedQuery } from '../utils/arabicText';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const SpecializationsPage: React.FC = () => {
  const { lang, isRTL, t, departments } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const initialCat = (searchParams.get('category') as SpecializationCategoryKey | 'all') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<'all' | SpecializationCategoryKey>(
    ['all', 'spine', 'brain', 'pain_nerves', 'pediatric'].includes(initialCat) ? initialCat : 'all'
  );
  const [query, setQuery] = useState<string>(searchParams.get('q') || '');
  const [expandedId, setExpandedId] = useState<string | null>(searchParams.get('highlight') || null);

  const specializations = useMemo(() => getLocalizedSpecializations(lang), [lang]);

  const categories: { key: 'all' | SpecializationCategoryKey; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'spine', label: lang === 'ar' ? 'العمود الفقري والديسك' : 'Spine & Discs' },
    { key: 'brain', label: lang === 'ar' ? 'جراحات الدماغ' : 'Brain & Vascular' },
    { key: 'pain_nerves', label: lang === 'ar' ? 'الألم والأعصاب الطرفية' : 'Pain & Peripheral Nerves' },
    { key: 'pediatric', label: lang === 'ar' ? 'الأطفال والتشوهات الخلقية' : 'Pediatric & Congenital' },
  ];

  const handleCategoryChange = (key: 'all' | SpecializationCategoryKey) => {
    setSelectedCategory(key);
    const next = new URLSearchParams(searchParams);
    if (key === 'all') {
      next.delete('category');
    } else {
      next.set('category', key);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    return specializations.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryKey !== selectedCategory) return false;
      if (!query.trim()) return true;
      return (
        matchesNormalizedQuery(item.title, query) ||
        matchesNormalizedQuery(item.shortDescription, query) ||
        matchesNormalizedQuery(item.fullDescription, query) ||
        item.treatmentTypes.some((tr) => matchesNormalizedQuery(tr, query))
      );
    });
  }, [specializations, selectedCategory, query]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
        <div>
          <Breadcrumbs
            items={[
              { label: t('nav.departmentsHub'), to: '/departments' },
              { label: t('nav.specializations') },
            ]}
          />

          {/* Framed Header Banner */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
            className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/40 to-[#D4A843]/40 shadow-sm"
          >
            <div className="relative overflow-hidden rounded-[22.5px] bg-white dark:bg-[#1E293B] p-6 sm:p-10 space-y-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #1B4965 1px, transparent 1px), linear-gradient(to bottom, #1B4965 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    <Sparkles className="w-4 h-4 text-[#D4A843]" />
                    <span>
                      {lang === 'ar'
                        ? '13 تخصصًا دقيقًا في جراحة المخ والأعصاب والعمود الفقري وعلاج الألم'
                        : '13 Neurosurgery, Spine & Pain Clinical Subspecialties'}
                    </span>
                  </div>
                  <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                    {t('nav.specializations')}
                  </h1>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {lang === 'ar'
                      ? 'دليل التخصصات والحالات العصبية والفقرية التي يُشرف عليها د. محمد عبدالله الجرباني ومركز نوديسك، بدءًا من التقييم التحفظي وعلاج الألم وصولًا للجراحات المجهرية الدقيقة.'
                      : 'Explore the specialized neurological, spinal, and pain conditions evaluated by Dr. Mohammed Abdullah Al-Jurbani and NODISC Clinic—prioritizing non-surgical relief before precision microsurgery.'}
                  </p>
                </div>

                {/* Search Input */}
                <div className="w-full lg:w-80 shrink-0">
                  <label htmlFor="spec-search" className="sr-only">
                    {lang === 'ar' ? 'ابحث عن تخصص أو حالة مرضية' : 'Search specializations'}
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#64748B] dark:text-[#CBD5E1] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                    <input
                      id="spec-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'ابحث (مثل: الديسك، عرق النسا، الصرع)...'
                          : 'Search (e.g., Disc, Sciatica, Nerve)...'
                      }
                      className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#5FA8D3]"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                        className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Clinical First Approach Notice */}
              <div className="relative rounded-2xl border border-[#5FA8D3]/30 dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#0B1F2B]/70 px-4 py-3 flex items-start gap-2.5">
                <ShieldCheck className="w-4.5 h-4.5 text-[#1B4965] dark:text-[#D4A843] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                  {lang === 'ar'
                    ? 'فلسفة الرعاية في نوديسك: نبدأ بالتشخيص السريري وقراءة الرنين المغناطيسي واستنفاد بدائل العلاج التحفظي وتقنيات التأهيل وعلاج الألم، ولا نقرر الجراحة المجهرية إلا للحالات المستدعية طبيًا.'
                    : 'NODISC Care Philosophy: Every case starts with thorough clinical & MRI evaluation, exhausting conservative therapy and targeted pain relief before recommending microsurgery.'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Category Filter Tabs */}
        <ScrollableFilterBar
          ariaLabel={lang === 'ar' ? 'تصنيف التخصصات الدقيقة' : 'Filter subspecialties'}
        >
          {categories.map((cat) => {
            const count =
              cat.key === 'all'
                ? specializations.length
                : specializations.filter((s) => s.categoryKey === cat.key).length;
            const isActive = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleCategoryChange(cat.key)}
                className={getFilterTabClass(isActive)}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? 'text-[#97CDE9]' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </ScrollableFilterBar>

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-12 text-center space-y-3">
            <p className="text-base font-bold text-[#1E293B] dark:text-[#F8FAFC]">
              {t('common.noResults')}
            </p>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{t('common.tryAgain')}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
              }}
              className="btn-interactive inline-flex px-4 py-2 rounded-xl bg-[#1B4965] text-white text-xs font-bold"
            >
              {t('common.all')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((spec, idx) => {
              const IconComp = SPECIALIZATION_ICONS[spec.iconKey];
              const dept = departments.find((d) => d.id === spec.departmentId);
              const isExpanded = expandedId === spec.id;

              return (
                <motion.article
                  key={spec.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: Math.min(idx, 5) * 0.04, ease: EASE_OUT_EXPO }}
                  className="group relative overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] dark:hover:border-[#5FA8D3]/70 hover:shadow-md flex flex-col justify-between transition-all"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 inset-x-5 h-[3px] rounded-b-full ${
                      spec.featured
                        ? 'bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843]'
                        : 'bg-gradient-to-r from-[#5FA8D3] to-[#1B4965]'
                    } opacity-80 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="p-6 pt-7 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="w-11 h-11 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#5FA8D3] inline-flex items-center justify-center shrink-0">
                        <IconComp className="w-5 h-5" />
                      </span>
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        {spec.featured && (
                          <span className="text-[#9B7125] dark:text-[#E0C279]">
                            {lang === 'ar' ? 'تخصص محوري' : 'Core Focus'}
                          </span>
                        )}
                        <span className="font-mono text-[#64748B] dark:text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {dept && (
                        <Link
                          to={`/departments/${dept.slug}`}
                          className="text-xs font-semibold text-[#3176A6] dark:text-[#97CDE9] hover:underline inline-block"
                        >
                          {dept.nameAr}
                        </Link>
                      )}
                      <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC] leading-snug">
                        {spec.title}
                      </h2>
                      <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                        {spec.shortDescription}
                      </p>
                    </div>

                    {/* Treatment Procedures List */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700/70">
                      <p className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                        {lang === 'ar' ? 'نطاق التدخلات والإجراءات:' : 'Care & Interventions:'}
                      </p>
                      <ul className="space-y-1.5">
                        {spec.treatmentTypes.map((tr, tIdx) => (
                          <li
                            key={tIdx}
                            className="flex items-start gap-2 text-xs text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#D4A843] shrink-0 mt-0.5" />
                            <span>{tr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Expandable Detailed Overview */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : spec.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3] hover:underline"
                      >
                        <span>
                          {isExpanded
                            ? lang === 'ar'
                              ? 'إخفاء التفاصيل السريرية'
                              : 'Hide Clinical Overview'
                            : lang === 'ar'
                            ? 'عرض التفاصيل السريرية'
                            : 'Clinical Overview'}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="mt-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] p-3.5 text-xs text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                          {spec.fullDescription}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-6 py-3.5 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex items-center justify-between gap-2">
                    <Link
                      to={`/specializations/${spec.slug}`}
                      className="btn-interactive inline-flex items-center gap-1 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                    >
                      <span>{lang === 'ar' ? 'التفاصيل الكاملة' : 'Full Details'}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </Link>
                    <BookActionButton
                      departmentId={spec.departmentId}
                      sourceLabel={spec.title}
                      className="btn-interactive btn-sheen inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-bold shadow-2xs"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#E0C279]" />
                      <span>{t('common.bookNow')}</span>
                    </BookActionButton>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Bottom CTA to Doctors & Services */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#334155]">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-bold text-xl sm:text-2xl">
              {lang === 'ar'
                ? 'هل تحتاج إلى تقييم متخصص لحالتك أو مراجعة أشعة MRI؟'
                : 'Need a Specialist Assessment or Spine MRI Review?'}
            </h2>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              {lang === 'ar'
                ? 'احجز استشارتك مع الدكتور محمد عبدالله الجرباني أو تواصل مع فريق التنسيق الطبي لتوجيهك للقسم والتخصص المناسب.'
                : 'Book an evaluation with Dr. Mohammed Abdullah Al-Jurbani or reach our clinical coordination desk for proper routing.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <BookActionButton
              departmentId="neurosurgery"
              sourceLabel={t('nav.specializations')}
              className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-sm font-bold shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              <span>{t('common.bookNow')}</span>
            </BookActionButton>
            <Link
              to="/doctors/dr-mohammed-aljurbani"
              className="btn-interactive inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-semibold"
            >
              <span>{t('home.doctorProfileCta')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
};

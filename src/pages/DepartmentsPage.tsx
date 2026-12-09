import React, { useMemo, useState } from 'react';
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
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { resolveDepartmentAccent } from '../theme/tokens';
import { getDepartmentIcon } from '../hooks/useDepartmentTheme';
import { clinicLocationsData } from '../data/locations';
import { specializationsData } from '../data/specializations';
import {
  getBranchesForDepartment,
  matchesDepartment,
} from '../utils/departmentRelations';
import { matchesNormalizedQuery } from '../utils/arabicText';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { BookActionButton } from '../components/BookActionLink';
import { HighlightText } from '../components/HighlightText';
import { CustomSelect } from '../components/ui/select';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const DepartmentsPage: React.FC = () => {
  const { lang, isRTL, t, departments, services, doctors } = useLanguage();
  const { isDark } = useTheme();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const [query, setQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'clinical' | 'pharmacy'>('all');

  const filteredDepartments = useMemo(() => {
    return departments.filter((dept) => {
      if (scopeFilter === 'clinical' && dept.isPharmacy) return false;
      if (scopeFilter === 'pharmacy' && !dept.isPharmacy) return false;
      if (!query.trim()) return true;
      const haystack = [
        dept.nameAr,
        dept.nameEn,
        dept.shortDesc,
        dept.fullOverview,
        ...dept.scopeItems,
      ].join(' ');
      return matchesNormalizedQuery(haystack, query);
    });
  }, [departments, scopeFilter, query]);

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

              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    <Layers className="w-4 h-4 text-[#D4A843]" />
                    <span className="tabular-nums">
                      {lang === 'ar'
                        ? `${departments.length} وحدات طبية وعلاجية مترابطة تحت إشراف مباشر`
                        : `${departments.length} Integrated Clinical & Therapeutic Units`}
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

              {/* Hub Search & Type Filter */}
              <div className="relative grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]">
                <div className="md:col-span-8 relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'ابحث باسم القسم أو الخدمة أو نطاق الرعاية...'
                        : 'Search departments, scope, or clinical care...'
                    }
                    className="w-full min-h-[44px] ps-10 pe-9 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] text-sm text-[#1E293B] dark:text-[#F8FAFC] outline-none focus:border-[#5FA8D3]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded text-[#64748B] hover:text-[#1E293B]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="md:col-span-4">
                  <CustomSelect
                    value={scopeFilter}
                    onChange={(val) => setScopeFilter(val as 'all' | 'clinical' | 'pharmacy')}
                    ariaLabel={lang === 'ar' ? 'تصنيف الأقسام' : 'Department category'}
                    options={[
                      { value: 'all', label: lang === 'ar' ? 'جميع الأقسام' : 'All Departments' },
                      {
                        value: 'clinical',
                        label: lang === 'ar' ? 'الأقسام الطبية والعلاجية' : 'Clinical & Therapy Units',
                      },
                      { value: 'pharmacy', label: lang === 'ar' ? 'الصيدلية والمتجر' : 'Pharmacy & Store' },
                    ]}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Departments Cards */}
        {filteredDepartments.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-10 text-center space-y-3">
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
              {lang === 'ar'
                ? 'لا توجد أقسام مطابقة لمعايير البحث الحالية.'
                : 'No departments matched your current search criteria.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setScopeFilter('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#1B4965] text-white text-xs font-bold"
            >
              {lang === 'ar' ? 'إظهار جميع الأقسام' : 'Show All Departments'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredDepartments.map((dept, idx) => {
              const accent = resolveDepartmentAccent(dept.id, dept.theme);
              const DeptIcon = getDepartmentIcon(dept);
              const textColor = isDark ? accent.darkText : accent.lightText;
              const tintBg = isDark ? accent.darkTint : accent.lightTint;
              const tintBorder = isDark ? accent.darkBorder : accent.lightBorder;

              const deptServicesCount = services.filter((s) => matchesDepartment(s, dept.id)).length;
              const deptDoctorsCount = doctors.filter((d) => matchesDepartment(d, dept.id)).length;
              const deptSpecsCount = specializationsData.filter((sp) => matchesDepartment(sp, dept.id)).length;
              const deptBranchesCount = getBranchesForDepartment(clinicLocationsData, dept).length;

              return (
                <motion.section
                  key={dept.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                  className="rounded-3xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] overflow-hidden shadow-xs hover:border-[#5FA8D3] transition-colors"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full"
                    style={{
                      background: `linear-gradient(90deg, ${accent.primary}, ${accent.accent})`,
                    }}
                  />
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
                          <div className="flex items-center gap-2">
                            <span
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center border"
                              style={{
                                backgroundColor: tintBg,
                                borderColor: tintBorder,
                                color: textColor,
                              }}
                            >
                              <DeptIcon className="w-4 h-4" />
                            </span>
                            <span className="text-xs font-bold" dir="ltr" style={{ color: textColor }}>
                              <HighlightText text={dept.nameEn} query={query} />
                            </span>
                          </div>

                          {/* Zero-pill editorial counters */}
                          <span className="font-mono text-xs font-bold text-[#64748B] dark:text-[#CBD5E1] tabular-nums">
                            <span className="text-[#D4A843]">0{idx + 1}</span>
                            {' · '}
                            {deptServicesCount} {lang === 'ar' ? 'خدمات' : 'Services'}
                            {deptSpecsCount > 0 &&
                              ` · ${deptSpecsCount} ${lang === 'ar' ? 'تخصصات' : 'Specs'}`}
                            {deptDoctorsCount > 0 &&
                              ` · ${deptDoctorsCount} ${lang === 'ar' ? 'أطباء' : 'Doctors'}`}
                            {deptBranchesCount > 0 &&
                              ` · ${deptBranchesCount} ${lang === 'ar' ? 'فروع' : 'Branches'}`}
                          </span>
                        </div>

                        <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
                          <Link
                            to={`/departments/${dept.slug}`}
                            className="hover:underline"
                          >
                            <HighlightText text={dept.nameAr} query={query} />
                          </Link>
                        </h2>

                        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                          <HighlightText text={dept.fullOverview} query={query} />
                        </p>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                          {dept.scopeItems.slice(0, 4).map((item, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-[#1E293B] dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#0B1F2B]/70 border border-[#E2E8F0] dark:border-[#334155] rounded-xl p-3"
                            >
                              <CheckCircle2
                                className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                style={{ color: textColor }}
                              />
                              <span>
                                <HighlightText text={item} query={query} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-700/70 space-y-4">
                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1] tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" style={{ color: accent.accent }} />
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
                            className="btn-interactive inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold shadow-2xs"
                            style={{ backgroundColor: accent.primary }}
                          >
                            <span>
                              {lang === 'ar' ? 'دخول القسم الطبي' : 'Explore Department'}
                            </span>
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
                              branchId={dept.branchIds?.[0]}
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
        )}

        {/* Bridge CTA to Subspecialties */}
        <section className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE] dark:bg-[#243449] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#1B4965] text-[#D4A843] inline-flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar'
                  ? 'هل تبحث عن حالة محددة ضمن التخصصات الدقيقة؟'
                  : 'Looking for a Specific Condition Across Our Subspecialties?'}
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

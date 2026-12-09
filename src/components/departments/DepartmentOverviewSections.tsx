import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Department } from '../../types/clinic';
import { LocalizedSpecialization } from '../../data/specializations';
import { ResolvedDepartmentVisualTheme } from '../../hooks/useDepartmentTheme';

interface OverviewProps {
  department: Department;
  theme: ResolvedDepartmentVisualTheme;
}

export const DepartmentOverviewSection: React.FC<OverviewProps> = ({ department, theme }) => {
  const { t } = useLanguage();

  return (
    <section
      id="dept-sec-overview"
      className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-5 space-y-3">
        <span
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: theme.foregroundText }}
        >
          {department.nameEn}
        </span>
        <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {t('departmentPage.scopeHeading')}
        </h2>
        <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
          {department.fullOverview}
        </p>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {department.scopeItems.map((item, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed"
          >
            <span
              className="text-xs font-bold block mb-1.5 font-mono tabular-nums"
              style={{ color: theme.gold }}
            >
              0{idx + 1}.
            </span>
            {item}
          </div>
        ))}
      </div>
    </section>
  );
};

interface SpecializationsProps {
  specializations: LocalizedSpecialization[];
  theme: ResolvedDepartmentVisualTheme;
}

export const DepartmentSpecializationsSection: React.FC<SpecializationsProps> = ({
  specializations,
  theme,
}) => {
  const { lang, isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  if (specializations.length === 0) return null;

  return (
    <section
      id="dept-sec-specializations"
      className="scroll-mt-32 rounded-2xl border p-6 sm:p-7 space-y-4"
      style={{
        backgroundColor: theme.tintBg,
        borderColor: theme.tintBorder,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5" style={{ color: theme.gold }} />
          <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] dark:text-[#F8FAFC] tabular-nums">
            {lang === 'ar'
              ? `التخصصات الدقيقة المرتبطة بالقسم (${specializations.length})`
              : `Subspecialties Managed in This Department (${specializations.length})`}
          </h2>
        </div>
        <Link
          to="/specializations"
          className="text-xs font-bold hover:underline inline-flex items-center gap-1"
          style={{ color: theme.foregroundText }}
        >
          <span>{t('nav.specializations')}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {specializations.map((sp) => (
          <Link
            key={sp.id}
            to={`/specializations/${sp.slug}`}
            className="rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-4 space-y-1.5 transition-colors"
          >
            <p className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
              {sp.title}
            </p>
            <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">
              {sp.shortDescription}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};

interface WorkAreasProps {
  department: Department;
  theme: ResolvedDepartmentVisualTheme;
}

export const DepartmentWorkAreasSection: React.FC<WorkAreasProps> = ({ department, theme }) => {
  const { lang, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const areas = department.workAreas || [];

  if (areas.length === 0) return null;

  return (
    <section id="dept-sec-workAreas" className="scroll-mt-32 space-y-5">
      <div className="space-y-1">
        <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'مجالات العمل السريرية' : 'Core Clinical Focus Areas'}
        </h2>
        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
          {lang === 'ar'
            ? 'المحاور الرئيسية التي يغطيها القسم وفق التقييم الطبي المعتمد.'
            : 'Primary clinical tracks covered by this department.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {areas.map((area, idx) => (
          <div
            key={area.id || idx}
            className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: theme.primary }}
                />
                <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? area.titleAr : area.titleEn}
                </h3>
              </div>
              <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                {lang === 'ar' ? area.summaryAr : area.summaryEn}
              </p>
            </div>
            {area.relatedSpecializationSlug && (
              <Link
                to={`/specializations/${area.relatedSpecializationSlug}`}
                className="inline-flex items-center gap-1 text-xs font-bold hover:underline self-start"
                style={{ color: theme.foregroundText }}
              >
                <span>{lang === 'ar' ? 'عرض تفاصيل التخصص' : 'View Subspecialty Details'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

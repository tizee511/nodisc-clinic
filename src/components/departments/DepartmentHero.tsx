import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, FileUp, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Department } from '../../types/clinic';
import { ResolvedDepartmentVisualTheme } from '../../hooks/useDepartmentTheme';
import { Breadcrumbs } from '../Breadcrumbs';
import { SafeImage } from '../SafeImage';
import { BookActionButton } from '../BookActionLink';

interface DepartmentHeroProps {
  department: Department;
  theme: ResolvedDepartmentVisualTheme;
  counts: {
    services: number;
    doctors: number;
    branches: number;
    specializations: number;
  };
  isDraftPreview?: boolean;
}

export const DepartmentHero: React.FC<DepartmentHeroProps> = ({
  department,
  theme,
  counts,
  isDraftPreview = false,
}) => {
  const { lang, isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const Icon = theme.IconComponent;

  const badgeText =
    lang === 'ar'
      ? department.heroConfig?.badgeAr || department.nameEn
      : department.heroConfig?.badgeEn || department.nameEn;

  const subtitleText =
    lang === 'ar'
      ? department.heroConfig?.subtitleAr || department.shortDesc
      : department.heroConfig?.subtitleEn || department.shortDesc;

  const secondaryLabel =
    lang === 'ar'
      ? department.heroConfig?.secondaryCtaLabelAr
      : department.heroConfig?.secondaryCtaLabelEn;

  const secondaryTo = department.heroConfig?.secondaryCtaTo || (department.isPharmacy ? '/store/prescription' : '/specializations');

  return (
    <section className="space-y-4">
      <Breadcrumbs
        items={[
          { label: t('nav.departmentsHub'), to: '/departments' },
          { label: department.nameAr },
        ]}
      />

      {isDraftPreview && (
        <div className="rounded-xl border border-[#D4A843]/50 bg-[#FBF8EE] dark:bg-[#243449] px-4 py-2.5 text-xs font-semibold text-[#7A5420] dark:text-[#E0C279] flex flex-wrap items-center justify-between gap-2">
          <span>
            {lang === 'ar'
              ? 'وضع معاينة المسودة — التعديلات غير المنشورة مرئية هنا للمراجعة فقط.'
              : 'Draft Preview Mode — Unpublished edits are displayed for editorial review only.'}
          </span>
          <Link to="/admin/departments" className="underline font-bold">
            {lang === 'ar' ? 'العودة إلى لوحة الأقسام' : 'Back to Admin CMS'}
          </Link>
        </div>
      )}

      <div className="relative bg-white dark:bg-[#1E293B] rounded-3xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden shadow-xs">
        <div
          aria-hidden="true"
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent}, ${theme.gold})`,
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: theme.tintBg,
                    borderColor: theme.tintBorder,
                    color: theme.foregroundText,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <span
                    className="block text-xs font-bold tracking-wide"
                    style={{ color: theme.foregroundText }}
                  >
                    {badgeText}
                  </span>
                  <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
                    {department.nameEn}
                  </span>
                </div>
              </div>

              <h1
                className="font-display font-bold text-[#1E293B] dark:text-[#F8FAFC] leading-tight"
                style={{ fontSize: 'clamp(1.65rem, 3vw, 2.5rem)' }}
              >
                {department.nameAr}
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
                {subtitleText}
              </p>
            </div>

            {/* Clean unboxed editorial metadata strip (Zero-Pill discipline) */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#64748B] dark:text-[#CBD5E1] border-y border-[#E2E8F0] dark:border-[#334155] py-3 tabular-nums">
              {counts.services > 0 && (
                <span>
                  <strong className="text-[#1E293B] dark:text-[#F8FAFC] font-bold">{counts.services}</strong>{' '}
                  {lang === 'ar' ? 'خدمات طبية' : 'Services'}
                </span>
              )}
              {counts.specializations > 0 && (
                <span>
                  · <strong className="text-[#1E293B] dark:text-[#F8FAFC] font-bold">{counts.specializations}</strong>{' '}
                  {lang === 'ar' ? 'تخصصات دقيقة' : 'Subspecialties'}
                </span>
              )}
              {counts.doctors > 0 && (
                <span>
                  · <strong className="text-[#1E293B] dark:text-[#F8FAFC] font-bold">{counts.doctors}</strong>{' '}
                  {lang === 'ar' ? 'فريق/أطباء' : 'Specialists'}
                </span>
              )}
              {counts.branches > 0 && (
                <span>
                  · <strong className="text-[#1E293B] dark:text-[#F8FAFC] font-bold">{counts.branches}</strong>{' '}
                  {lang === 'ar' ? 'فروع متاحة' : 'Branches'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {department.isPharmacy ? (
                <>
                  <Link
                    to="/store"
                    className="btn-interactive inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold shadow-xs"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <ShoppingBag className="w-4 h-4 text-[#D4A843]" />
                    <span>{t('departmentPage.openStoreCta')}</span>
                  </Link>
                  <Link
                    to="/store/prescription"
                    className="btn-interactive inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] hover:border-[#5FA8D3] text-[#1E293B] dark:text-[#F8FAFC] text-sm font-semibold"
                  >
                    <FileUp className="w-4 h-4" style={{ color: theme.foregroundText }} />
                    <span>{secondaryLabel || t('departmentPage.uploadPrescriptionCta')}</span>
                  </Link>
                </>
              ) : (
                <>
                  <BookActionButton
                    departmentId={department.id}
                    branchId={department.branchIds?.[0]}
                    sourceLabel={department.nameAr}
                    className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold shadow-xs"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Calendar className="w-4 h-4 text-[#D4A843]" />
                    <span>{department.ctaLabel}</span>
                  </BookActionButton>

                  {secondaryLabel && (
                    secondaryTo.startsWith('#') ? (
                      <a
                        href={secondaryTo}
                        className="btn-interactive inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#F8FAFC] text-sm font-semibold"
                      >
                        <span>{secondaryLabel}</span>
                        <ArrowIcon className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        to={secondaryTo}
                        className="btn-interactive inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#F8FAFC] text-sm font-semibold"
                      >
                        <span>{secondaryLabel}</span>
                        <ArrowIcon className="w-4 h-4" />
                      </Link>
                    )
                  )}
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <SafeImage
              src={department.image}
              alt={department.nameAr}
              aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto min-h-[250px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

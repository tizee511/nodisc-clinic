import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedSpecializations, SPECIALIZATION_ICONS } from '../data/specializations';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookActionButton } from '../components/BookActionLink';
import { DoctorPortraitFrame } from '../components/ClinicLogoMark';

export const SpecializationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, isRTL, t, departments, doctors, services, library } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const specializations = useMemo(() => getLocalizedSpecializations(lang), [lang]);
  const spec = specializations.find((sp) => sp.slug === slug || sp.id === slug);

  if (!spec) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'التخصص غير موجود' : 'Subspecialty not found'}
        </h1>
        <Link
          to="/specializations"
          className="btn-interactive inline-flex px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-semibold"
        >
          {t('nav.specializations')}
        </Link>
      </div>
    );
  }

  const IconComp = SPECIALIZATION_ICONS[spec.iconKey];
  const dept = departments.find((d) => d.id === spec.departmentId);
  const deptDoctors = doctors.filter((d) => d.departmentId === spec.departmentId);
  const relatedServices = services.filter((s) => s.departmentId === spec.departmentId).slice(0, 4);
  const relatedLibrary = library
    .filter((l) => l.departmentId === spec.departmentId && l.type !== 'faq')
    .slice(0, 3);
  const peerSpecs = specializations
    .filter((sp) => sp.departmentId === spec.departmentId && sp.id !== spec.id)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.specializations'), to: '/specializations' },
            { label: spec.title },
          ]}
        />

        {/* Hero Card */}
        <section className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/35 to-[#D4A843]/35 shadow-sm">
          <div className="relative overflow-hidden rounded-[22.5px] bg-white dark:bg-[#1E293B] p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4 max-w-3xl">
                <span className="w-14 h-14 rounded-2xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#5FA8D3] inline-flex items-center justify-center shrink-0">
                  <IconComp className="w-7 h-7" />
                </span>
                <div className="space-y-2">
                  {dept && (
                    <Link
                      to={`/departments/${dept.slug}`}
                      className="text-xs font-bold text-[#3176A6] dark:text-[#97CDE9] hover:underline inline-block"
                    >
                      {lang === 'ar' ? dept.nameAr : dept.nameEn}
                    </Link>
                  )}
                  <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                    {spec.title}
                  </h1>
                  <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {spec.shortDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <BookActionButton
                  departmentId={spec.departmentId}
                  sourceLabel={spec.title}
                  className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1B4965] to-[#143344] hover:from-[#143344] hover:to-[#0B1F2B] text-white text-sm font-bold shadow-sm"
                >
                  <Calendar className="w-4 h-4 text-[#D4A843]" />
                  <span>{t('common.bookNow')}</span>
                </BookActionButton>
                <Link
                  to="/patient-journey"
                  className="btn-interactive inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] hover:border-[#5FA8D3] text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9]"
                >
                  <span>{lang === 'ar' ? 'دليل التحضير والزيارة' : 'Visit Preparation Guide'}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] p-5 space-y-2">
              <h2 className="font-display font-bold text-base text-[#1B4965] dark:text-[#97CDE9]">
                {lang === 'ar' ? 'الوصف الإكلينيكي ومسار التقييم' : 'Clinical Overview & Assessment'}
              </h2>
              <p className="text-sm sm:text-base text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                {spec.fullDescription}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Interventions & Conservative Philosophy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="w-5 h-5 text-[#1B4965] dark:text-[#5FA8D3]" />
            <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar' ? 'نطاق التدخلات والعلاجات' : 'Care Pathways & Interventions'}
            </h2>
          </div>
          <ul className="space-y-3">
            {spec.treatmentTypes.map((tr, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#CBD5E1]"
              >
                <CheckCircle2 className="w-4.5 h-4.5 text-[#1B4965] dark:text-[#D4A843] shrink-0 mt-0.5" />
                <span>{tr}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE]/70 dark:bg-[#0B1F2B] p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#9B7125] dark:text-[#D4A843]" />
              <h2 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'الأولوية للعلاج الآمن غير الجراحي' : 'Conservative Care Priority'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
              {lang === 'ar'
                ? 'تبدأ الخطة بمراجعة صور الرنين المغناطيسي والفحص العصبي السريري لاستنفاد العلاج التحفظي وعلاج الألم قبل اتخاذ أي قرار جراحي ميكروسكوبي.'
                : 'Every assessment correlates MRI findings with neurological exam to exhaust conservative and interventional relief before recommending microsurgery.'}
            </p>
          </div>

          {deptDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 flex items-center gap-4"
            >
              <div className="w-20 shrink-0">
                <DoctorPortraitFrame
                  imageUrl={doc.imageUrl}
                  name={doc.nameAr}
                  placeholderNote={doc.imagePlaceholderNote}
                  size="md"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <Link
                  to={`/doctors/${doc.slug}`}
                  className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC] hover:text-[#1B4965] dark:hover:text-[#97CDE9] block"
                >
                  {lang === 'ar' ? doc.nameAr : doc.nameEn}
                </Link>
                <p className="text-xs text-[#3176A6] dark:text-[#E0C279]">{doc.roleTitle}</p>
                <Link
                  to={`/doctors/${doc.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3] hover:underline pt-1"
                >
                  <span>{t('home.doctorProfileCta')}</span>
                  <ArrowIcon className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </aside>
      </div>

      {/* Linked Services & Library */}
      {(relatedServices.length > 0 || relatedLibrary.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {relatedServices.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'الخدمات العلاجية ذات الصلة' : 'Related Clinical Services'}
              </h2>
              <div className="space-y-3">
                {relatedServices.map((srv) => (
                  <Link
                    key={srv.id}
                    to={`/services/${srv.slug}`}
                    className="block rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-4 space-y-1 transition-colors"
                  >
                    <p className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
                      {srv.title}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">
                      {srv.shortDesc}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {relatedLibrary.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'قراءات ومواد من المكتبة الطبية' : 'Educational Library Resources'}
              </h2>
              <div className="space-y-3">
                {relatedLibrary.map((lib) => (
                  <Link
                    key={lib.id}
                    to={`/library/${lib.slug}`}
                    className="block rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-4 space-y-1 transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3176A6] dark:text-[#97CDE9]">
                      <BookOpen className="w-3 h-3" />
                      <span>{lib.typeLabel}</span>
                    </span>
                    <p className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
                      {lib.title}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Peer Subspecialties */}
      {peerSpecs.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar' ? 'تخصصات دقيقة مرتبطة' : 'Related Subspecialties'}
            </h2>
            <Link
              to="/specializations"
              className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline inline-flex items-center gap-1"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {peerSpecs.map((peer) => (
              <Link
                key={peer.id}
                to={`/specializations/${peer.slug}`}
                className="rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-4 space-y-1.5 transition-colors"
              >
                <p className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
                  {peer.title}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">
                  {peer.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

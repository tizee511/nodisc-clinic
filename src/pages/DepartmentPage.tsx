import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  FileUp,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DoctorPortraitFrame } from '../components/ClinicLogoMark';
import { BookActionButton } from '../components/BookActionLink';
import { getLocalizedSpecializations } from '../data/specializations';
import { departmentAccents } from '../theme/tokens';

export const DepartmentPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    lang,
    isRTL,
    t,
    localizedConfig,
    departments,
    services,
    doctors,
    library,
    stories,
    productCategories,
  } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const dept = departments.find((d) => d.slug === slug || d.id === slug);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  if (!dept) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'القسم غير متاح في البيانات الحالية' : 'Department not found'}
        </h1>
        <Link
          to="/departments"
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#1B4965] text-white text-sm font-semibold"
        >
          {t('nav.departmentsHub')}
        </Link>
      </div>
    );
  }

  const deptServices = services.filter((s) => s.departmentId === dept.id);
  const deptDoctors = doctors.filter((d) => d.departmentId === dept.id);
  const deptTopics = library.filter((l) => l.departmentId === dept.id && l.type !== 'faq' && l.type !== 'video');
  const deptVideos = library.filter((l) => l.departmentId === dept.id && l.type === 'video');
  const deptStories = stories.filter((s) => s.departmentId === dept.id);
  const deptFaqs = library.filter((l) => l.departmentId === dept.id && l.type === 'faq');
  const deptSpecializations = getLocalizedSpecializations(lang).filter(
    (sp) => sp.departmentId === dept.id
  );

  const deptAccent =
    departmentAccents[dept.id as keyof typeof departmentAccents] || departmentAccents.neurosurgery;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-12">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.departmentsHub'), to: '/departments' },
            { label: dept.nameAr },
          ]}
        />

        {/* 1. Department Intro */}
        <div className="relative bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden shadow-xs">
          <div
            aria-hidden="true"
            className="h-1.5 w-full"
            style={{
              background: `linear-gradient(90deg, ${deptAccent.primary}, ${deptAccent.accent})`,
            }}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
              <div className="space-y-2">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-[11px] font-bold ${deptAccent.badgeLight} ${deptAccent.badgeDark}`}
                  dir="ltr"
                >
                  {dept.nameEn}
                </span>
                <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC]">
                  {dept.nameAr}
                </h1>
              </div>
              <p className="text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">{dept.shortDesc}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {dept.isPharmacy ? (
                  <>
                    <Link
                      to="/store"
                      className="btn-interactive inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#D4A843]" />
                      <span>{t('departmentPage.openStoreCta')}</span>
                    </Link>
                    <Link
                      to="/store/prescription"
                      className="btn-interactive inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] text-[#1E293B] dark:text-[#F8FAFC] text-sm font-semibold transition-colors"
                    >
                      <FileUp className="w-4 h-4 text-[#5FA8D3]" />
                      <span>{t('departmentPage.uploadPrescriptionCta')}</span>
                    </Link>
                  </>
                ) : (
                  <BookActionButton
                    departmentId={dept.id}
                    sourceLabel={dept.nameAr}
                    className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-[#D4A843]" />
                    <span>{dept.ctaLabel}</span>
                  </BookActionButton>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <SafeImage
                src={dept.image}
                alt={dept.nameAr}
                aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto min-h-[240px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Overview & Scope */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC] mb-3">
            {t('departmentPage.scopeHeading')}
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
            {dept.fullOverview}
          </p>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {dept.scopeItems.map((item, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] p-5 text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed"
            >
              <span className="text-xs font-semibold text-[#D4A843] block mb-1.5 font-mono">
                0{idx + 1}.
              </span>
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* Related 13 Subspecialties Cross-Link */}
      {deptSpecializations.length > 0 && (
        <section className="rounded-2xl border border-[#BCE0EF] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#1E293B] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-[#D4A843]" />
              <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar'
                  ? `التخصصات الدقيقة المرتبطة بالقسم (${deptSpecializations.length})`
                  : `Subspecialties Managed in This Department (${deptSpecializations.length})`}
              </h2>
            </div>
            <Link
              to="/specializations"
              className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline inline-flex items-center gap-1"
            >
              <span>{t('nav.specializations')}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {deptSpecializations.slice(0, 6).map((sp) => (
              <Link
                key={sp.id}
                to={`/specializations/${sp.slug}`}
                className="rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-3.5 space-y-1 transition-colors"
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
      )}

      {/* Pharmacy-specific: Safety & Pharmacist Verification Note */}
      {dept.isPharmacy && (
        <section className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE]/80 dark:bg-[#0B1F2B] p-5 sm:p-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#9B7125] dark:text-[#D4A843] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar'
                ? 'سلامة الصرف الدوائي واختيار الدعامات الطبية'
                : 'Prescription Verification & Orthopedic Brace Sizing'}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
              {lang === 'ar'
                ? 'لا تُصرف الأدوية العصبية أو المسكنات الموصوفة إلا بعد مراجعة الوصفة الطبية المعتمدة، مع إشراف مباشر لاختيار مقاس المشدات القطنية والأطواق العنقية بما يناسب حالتك.'
                : 'Neurological prescriptions are reviewed by our clinical pharmacist prior to dispensing, alongside guided sizing for lumbar corsets and cervical collars.'}
            </p>
          </div>
        </section>
      )}

      {/* Pharmacy-specific: Categories & Store Entry */}
      {dept.isPharmacy && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('departmentPage.pharmacyCategoriesHeading')}
            </h2>
            <Link
              to="/store"
              className="text-sm font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline inline-flex items-center gap-1"
            >
              <span>{t('departmentPage.openStoreCta')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {productCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/store/category/${cat.slug}`}
                className="group bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden hover:border-[#5FA8D3] transition-colors"
              >
                <SafeImage src={cat.image} alt={cat.nameAr} aspectClass="aspect-[4/3]" />
                <div className="p-4 space-y-1.5">
                  <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                    {cat.nameAr}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Rehabilitation-specific: Facility Gallery & Equipment */}
      {dept.equipmentList && dept.equipmentList.length > 0 && (
        <section className="space-y-8 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 sm:p-8">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('departmentPage.equipmentHeading')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {dept.equipmentList.map((eq, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155]">
                <h3 className="font-display font-semibold text-base text-[#1E293B] dark:text-[#F8FAFC]">{eq.name}</h3>
                <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">{eq.purpose}</p>
              </div>
            ))}
          </div>

          {dept.gallery && dept.gallery.length > 0 && (
            <div className="space-y-4 pt-2">
              <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                {t('departmentPage.galleryHeading')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dept.gallery.map((g, idx) => (
                  <figure key={idx} className="space-y-2">
                    <SafeImage
                      src={g.url}
                      alt={g.caption}
                      aspectClass="aspect-[16/10]"
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#334155]"
                    />
                    <figcaption className="text-xs text-[#64748B] dark:text-[#CBD5E1]">{g.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. Services List */}
      {deptServices.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.servicesHeading')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {deptServices.map((srv) => (
              <div
                key={srv.id}
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 space-y-2">
                  <span className="text-xs text-[#64748B] dark:text-slate-400">{srv.durationNote}</span>
                  <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                    <Link to={`/services/${srv.slug}`} className="hover:text-[#1B4965] dark:hover:text-[#97CDE9]">
                      {srv.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">{srv.shortDesc}</p>
                </div>
                <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/services/${srv.slug}`}
                    className="btn-interactive inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E293B] hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:text-white border border-[#E2E8F0] dark:border-[#334155] hover:border-transparent text-xs font-bold shadow-2xs transition-all duration-200 whitespace-nowrap"
                  >
                    <span>{t('common.readMore')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                  <BookActionButton
                    departmentId={dept.id}
                    serviceId={srv.id}
                    doctorId={srv.doctorId || undefined}
                    sourceLabel={srv.title}
                    className="btn-interactive px-3.5 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold transition-colors"
                  >
                    {t('common.bookService')}
                  </BookActionButton>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Linked Doctor / Team */}
      {deptDoctors.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.teamHeading')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {deptDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
              >
                <div className="sm:col-span-5">
                  <DoctorPortraitFrame
                    imageUrl={doc.imageUrl}
                    name={doc.nameAr}
                    placeholderNote={doc.imagePlaceholderNote}
                  />
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">{doc.nameAr}</h3>
                    <p className="text-xs font-medium text-[#1B4965] dark:text-[#E0C279] mt-0.5">{doc.roleTitle}</p>
                  </div>
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-3">{doc.bio}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to={`/doctors/${doc.slug}`}
                      className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline px-2 py-1.5"
                    >
                      {t('home.doctorProfileCta')}
                    </Link>
                    <BookActionButton
                      departmentId={dept.id}
                      doctorId={doc.id}
                      sourceLabel={doc.nameAr}
                      className="px-3.5 py-1.5 rounded-lg bg-[#F0F7FB] dark:bg-[#0B1F2B] hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:text-white text-xs font-semibold transition-colors"
                    >
                      {t('common.bookNow')}
                    </BookActionButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Linked Topics & Procedures */}
      {deptTopics.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.libraryHeading')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deptTopics.map((item) => (
              <Link
                key={item.id}
                to={`/library/${item.slug}`}
                className="group bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2.5 hover:border-[#5FA8D3] transition-colors"
              >
                <span className="text-xs font-medium text-[#3176A6] dark:text-[#97CDE9]">{item.typeLabel}</span>
                <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. Related Stories & Videos */}
      {(deptStories.length > 0 || deptVideos.length > 0) && (
        <section className="space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.storiesVideosHeading')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {deptStories.map((st) => (
              <Link
                key={st.id}
                to={`/stories/${st.slug}`}
                className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2 hover:border-[#5FA8D3]"
              >
                <span className="text-xs text-[#64748B] dark:text-slate-400">{t('nav.stories')}</span>
                <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">{st.title}</h3>
                <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{st.summary}</p>
              </Link>
            ))}
            {deptVideos.map((vid) => (
              <Link
                key={vid.id}
                to={`/library/${vid.slug}`}
                className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2 hover:border-[#5FA8D3]"
              >
                <span className="text-xs text-[#3176A6] dark:text-[#97CDE9] font-medium">
                  {vid.typeLabel} · {vid.videoDuration}
                </span>
                <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">{vid.title}</h3>
                <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{vid.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 7. Department FAQs */}
      {deptFaqs.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.faqHeading')}
          </h2>
          <div className="space-y-3">
            {deptFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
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

      {/* 8. Location, Hours & Final CTA */}
      <section className="bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#334155]">
        <div className="space-y-3 max-w-2xl">
          <h2 className="font-display font-bold text-xl sm:text-2xl">
            {t('departmentPage.ctaBannerTitle')}
          </h2>
          <p className="text-sm text-[#CBD5E1]">{t('departmentPage.ctaBannerDesc')}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#97CDE9] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D4A843]" />
              {dept.workingHoursNote}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#D4A843]" />
              {dept.contactNote}
            </span>
            <span>{localizedConfig.contact.city}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          {dept.isPharmacy ? (
            <Link
              to="/store"
              className="px-5 py-3 rounded-xl bg-[#D4A843] text-[#0B1F2B] hover:bg-[#E0C279] text-sm font-bold"
            >
              {t('departmentPage.openStoreCta')}
            </Link>
          ) : (
            <BookActionButton
              departmentId={dept.id}
              sourceLabel={dept.nameAr}
              className="px-5 py-3 rounded-xl bg-[#D4A843] text-[#0B1F2B] hover:bg-[#E0C279] text-sm font-bold"
            >
              {t('common.bookNow')}
            </BookActionButton>
          )}
          <Link
            to="/locations"
            className="px-5 py-3 rounded-xl border border-white/30 hover:bg-white/10 text-white text-sm font-medium"
          >
            {t('nav.locations')}
          </Link>
        </div>
      </section>
    </div>
  );
};

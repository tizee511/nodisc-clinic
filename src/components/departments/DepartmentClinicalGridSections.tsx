import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileUp,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import {
  Department,
  Doctor,
  MedicalService,
  Product,
  ProductCategory,
} from '../../types/clinic';
import { ResolvedDepartmentVisualTheme } from '../../hooks/useDepartmentTheme';
import { DoctorPortraitFrame } from '../ClinicLogoMark';
import { BookActionButton } from '../BookActionLink';
import { SafeImage } from '../SafeImage';

export const DepartmentServicesSection: React.FC<{
  department: Department;
  services: MedicalService[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, services, theme }) => {
  const { isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  if (services.length === 0) return null;

  return (
    <section id="dept-sec-services" className="scroll-mt-32 space-y-6">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {t('departmentPage.servicesHeading')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden flex flex-col justify-between"
          >
            <div className="p-6 space-y-2.5">
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                {srv.durationNote}
              </span>
              <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                <Link
                  to={`/services/${srv.slug}`}
                  className="hover:underline"
                  style={{ color: undefined }}
                >
                  {srv.title}
                </Link>
              </h3>
              <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                {srv.shortDesc}
              </p>
            </div>
            <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B]/80 flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/services/${srv.slug}`}
                className="btn-interactive inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-bold whitespace-nowrap"
                style={{ color: theme.foregroundText }}
              >
                <span>{t('common.readMore')}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
              <BookActionButton
                departmentId={department.id}
                serviceId={srv.id}
                doctorId={srv.doctorId || undefined}
                branchId={department.branchIds?.[0]}
                sourceLabel={srv.title}
                className="btn-interactive px-3.5 py-2 rounded-xl text-white text-xs font-semibold transition-opacity hover:opacity-95"
                style={{ backgroundColor: theme.primary }}
              >
                {t('common.bookService')}
              </BookActionButton>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentDoctorsSection: React.FC<{
  department: Department;
  doctors: Doctor[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, doctors, theme }) => {
  const { t } = useLanguage();

  if (doctors.length === 0) return null;

  return (
    <section id="dept-sec-doctors" className="scroll-mt-32 space-y-6">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {t('departmentPage.teamHeading')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {doctors.map((doc) => (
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
                <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                  {doc.nameAr}
                </h3>
                <p className="text-xs font-medium mt-0.5" style={{ color: theme.foregroundText }}>
                  {doc.roleTitle}
                </p>
              </div>
              <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-3">{doc.bio}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={`/doctors/${doc.slug}`}
                  className="text-xs font-semibold hover:underline px-2 py-1.5"
                  style={{ color: theme.foregroundText }}
                >
                  {t('home.doctorProfileCta')}
                </Link>
                <BookActionButton
                  departmentId={department.id}
                  doctorId={doc.id}
                  branchId={doc.branchIds?.[0] || department.branchIds?.[0]}
                  sourceLabel={doc.nameAr}
                  className="px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold transition-opacity hover:opacity-95"
                  style={{ backgroundColor: theme.primary }}
                >
                  {t('common.bookNow')}
                </BookActionButton>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentPatientJourneySection: React.FC<{
  department: Department;
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, theme }) => {
  const { lang } = useLanguage();
  const steps = department.patientJourneySteps || [];

  if (steps.length === 0) return null;

  return (
    <section
      id="dept-sec-patientJourney"
      className="scroll-mt-32 rounded-3xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1">
        <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'رحلة المريض داخل القسم' : 'Patient Care Journey in This Department'}
        </h2>
        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
          {lang === 'ar'
            ? 'تسلسل منظم يوضح خطوات التقييم والرعاية والمتابعة.'
            : 'Structured pathway from initial evaluation to coordinated recovery.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div
            key={step.stepNumber}
            className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] p-5 space-y-2.5"
          >
            <span
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-xs font-bold text-white tabular-nums"
              style={{ backgroundColor: theme.primary }}
            >
              0{step.stepNumber}
            </span>
            <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'ar' ? step.titleAr : step.titleEn}
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
              {lang === 'ar' ? step.descriptionAr : step.descriptionEn}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentEquipmentSection: React.FC<{
  department: Department;
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, theme }) => {
  const { lang, t } = useLanguage();
  const list = department.equipmentList || [];
  if (list.length === 0) return null;

  return (
    <section
      id="dept-sec-equipment"
      className="scroll-mt-32 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-center gap-2">
        <Cpu className="w-5 h-5" style={{ color: theme.foregroundText }} />
        <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {t('departmentPage.equipmentHeading')}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((eq, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155]"
          >
            <h3 className="font-display font-semibold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {lang === 'en' && eq.nameEn ? eq.nameEn : eq.name}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
              {lang === 'en' && eq.purposeEn ? eq.purposeEn : eq.purpose}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentGallerySection: React.FC<{
  department: Department;
}> = ({ department }) => {
  const { lang, isRTL, t } = useLanguage();
  const gallery = department.gallery || [];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (gallery.length === 0) return null;

  const activeItem = lightboxIdx !== null ? gallery[lightboxIdx] : null;

  return (
    <section id="dept-sec-gallery" className="scroll-mt-32 space-y-4">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {t('departmentPage.galleryHeading')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {gallery.map((g, idx) => {
          const cap = lang === 'en' && g.captionEn ? g.captionEn : g.caption;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-start space-y-2 focus-visible:outline-none"
            >
              <SafeImage
                src={g.url}
                alt={cap}
                aspectClass="aspect-[16/10]"
                className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] group-hover:border-[#5FA8D3] transition-colors"
              />
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">{cap}</p>
            </button>
          );
        })}
      </div>

      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('departmentPage.galleryHeading')}
          className="fixed inset-0 z-[95] bg-[#0B1F2B]/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl w-full bg-white dark:bg-[#1E293B] rounded-3xl border border-[#334155] overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="absolute top-3 end-3 z-10 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-black/70 inline-flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeItem.url}
              alt={lang === 'en' && activeItem.captionEn ? activeItem.captionEn : activeItem.caption}
              className="w-full max-h-[70vh] object-contain bg-[#0B1F2B]"
            />
            <div className="p-4 flex items-center justify-between gap-4 border-t border-[#E2E8F0] dark:border-[#334155]">
              <p className="text-xs sm:text-sm text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'en' && activeItem.captionEn ? activeItem.captionEn : activeItem.caption}
              </p>
              {gallery.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length)}
                    aria-label={lang === 'ar' ? 'السابق' : 'Previous'}
                    className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] inline-flex items-center justify-center"
                  >
                    {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % gallery.length)}
                    aria-label={lang === 'ar' ? 'التالي' : 'Next'}
                    className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#334155] inline-flex items-center justify-center"
                  >
                    {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const DepartmentPharmacyShowcaseSection: React.FC<{
  categories: ProductCategory[];
  featuredProducts: Product[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ categories, featuredProducts, theme }) => {
  const { lang, isRTL, t } = useLanguage();
  const { formatPrice } = useClinic();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section id="dept-sec-pharmacyShowcase" className="scroll-mt-32 space-y-8">
      <div className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE]/80 dark:bg-[#0B1F2B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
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
        </div>
        <Link
          to="/store/prescription"
          className="btn-interactive inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-bold whitespace-nowrap shrink-0"
          style={{ backgroundColor: theme.primary }}
        >
          <FileUp className="w-4 h-4 text-[#D4A843]" />
          <span>{t('departmentPage.uploadPrescriptionCta')}</span>
        </Link>
      </div>

      {categories.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('departmentPage.pharmacyCategoriesHeading')}
            </h3>
            <Link
              to="/store"
              className="text-sm font-semibold hover:underline inline-flex items-center gap-1"
              style={{ color: theme.foregroundText }}
            >
              <span>{t('departmentPage.openStoreCta')}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/store/category/${cat.slug}`}
                className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden hover:border-[#5FA8D3] transition-colors"
              >
                <SafeImage src={cat.image} alt={cat.nameAr} aspectClass="aspect-[4/3]" />
                <div className="p-4 space-y-1.5">
                  <h4 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                    {cat.nameAr}
                  </h4>
                  <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {featuredProducts.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'مستلزمات ومنتجات مختارة من المتجر' : 'Featured Pharmacy & Support Supplies'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((prod) => (
              <Link
                key={prod.id}
                to={`/store/product/${prod.slug}`}
                className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden hover:border-[#5FA8D3] transition-colors flex flex-col justify-between"
              >
                <div>
                  <SafeImage src={prod.image} alt={prod.name} aspectClass="aspect-[4/3]" />
                  <div className="p-4 space-y-1">
                    <h4 className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC] line-clamp-2">
                      {prod.name}
                    </h4>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2">
                      {prod.shortDesc}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold tabular-nums" style={{ color: theme.foregroundText }}>
                    {formatPrice(prod.priceYER)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-[#CBD5E1]">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {lang === 'ar' ? 'التفاصيل' : 'Details'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

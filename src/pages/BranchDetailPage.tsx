import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { clinicLocationsData, ClinicLocationItem } from '../data/locations';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ClinicLocationMap } from '../components/ClinicLocationMap';
import { BookActionButton } from '../components/BookActionLink';
import { EmergencyRedFlagsSection } from '../components/EmergencyRedFlagsSection';

export const BranchDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const branch = clinicLocationsData.find((b) => b.slug === slug || b.id === slug);

  if (!branch) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'الفرع غير موجود' : 'Branch not found'}
        </h1>
        <Link
          to="/locations"
          className="btn-interactive inline-flex px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-semibold"
        >
          {t('nav.locations')}
        </Link>
      </div>
    );
  }

  const scheduleLabels: Record<ClinicLocationItem['scheduleType'], { ar: string; en: string }> = {
    daily: { ar: 'فرع رئيسي يومي', en: 'Primary Daily Clinic' },
    scheduled: { ar: 'مواعيد مجدولة', en: 'Scheduled Sessions' },
    outreach: { ar: 'زيارات دورية', en: 'Periodic Outreach' },
  };

  const badge = scheduleLabels[branch.scheduleType];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.locations'), to: '/locations' },
            { label: lang === 'ar' ? branch.nameAr : branch.nameEn },
          ]}
        />

        <section className="rounded-3xl p-[1.5px] bg-gradient-to-br from-[#1B4965]/35 via-[#5FA8D3]/35 to-[#D4A843]/35 shadow-sm">
          <div className="rounded-[22.5px] bg-white dark:bg-[#1E293B] p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] text-[#1B4965] dark:text-[#97CDE9] inline-flex items-center justify-center">
                    <Building2 className="w-4.5 h-4.5" />
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      branch.isPrimary
                        ? 'bg-[#D4A843]/20 text-[#9B7125] dark:text-[#E0C279] border border-[#D4A843]/40'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? badge.ar : badge.en}
                  </span>
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1E293B] dark:text-[#F8FAFC] leading-tight">
                  {lang === 'ar' ? branch.nameAr : branch.nameEn}
                </h1>
                <p className="text-sm font-semibold text-[#3176A6] dark:text-[#97CDE9]">
                  {lang === 'ar' ? branch.cityAr : branch.cityEn} ·{' '}
                  {lang === 'ar' ? branch.districtAr : branch.districtEn}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <BookActionButton
                  sourceLabel={lang === 'ar' ? branch.nameAr : branch.nameEn}
                  className="btn-interactive btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1B4965] to-[#143344] text-white text-sm font-bold shadow-sm"
                >
                  <Calendar className="w-4 h-4 text-[#D4A843]" />
                  <span>{t('common.bookNow')}</span>
                </BookActionButton>
                <a
                  href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                  className="btn-interactive inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1F2B] text-xs sm:text-sm font-bold text-[#1E293B] dark:text-[#F8FAFC]"
                >
                  <Phone className="w-4 h-4 text-[#5FA8D3]" />
                  <span dir="ltr" className="tabular-nums">{branch.phone}</span>
                </a>
                <a
                  href={branch.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-interactive inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t('common.whatsapp')}</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-2">
                <p className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'العنوان والمعلم الدلالي' : 'Address & Landmark'}</span>
                </p>
                <p className="text-sm text-[#1E293B] dark:text-[#F8FAFC] font-medium">
                  {lang === 'ar' ? branch.addressAr : branch.addressEn}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                  {lang === 'ar' ? branch.landmarkAr : branch.landmarkEn}
                </p>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-2">
                <p className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#D4A843]" />
                  <span>{lang === 'ar' ? 'أوقات الاستقبال والدوام' : 'Working Hours'}</span>
                </p>
                <p className="text-sm text-[#1E293B] dark:text-[#F8FAFC] font-medium">
                  {lang === 'ar' ? branch.workingHoursAr : branch.workingHoursEn}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#D4A843] shrink-0 mt-0.5" />
                  <span>{lang === 'ar' ? branch.hoursNoteAr : branch.hoursNoteEn}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-700/70">
              <h2 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'الخدمات المتوفرة في هذا الفرع' : 'Available Services at This Branch'}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(lang === 'ar' ? branch.servicesAr : branch.servicesEn).map((srv, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F0F7FB]/60 dark:bg-[#0B1F2B] border border-[#BCE0EF]/60 dark:border-[#334155] text-xs sm:text-sm text-[#1E293B] dark:text-[#CBD5E1]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Dedicated Branch Map */}
      <ClinicLocationMap
        selectedLocation={{
          id: branch.id,
          name: lang === 'ar' ? branch.nameAr : branch.nameEn,
          landmark: lang === 'ar' ? branch.landmarkAr : branch.landmarkEn,
          address: lang === 'ar' ? branch.addressAr : branch.addressEn,
          queriesAr: branch.mapQueriesAr,
          queriesEn: branch.mapQueriesEn,
        }}
      />

      <div className="flex justify-start">
        <Link
          to="/locations"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
        >
          <span>{lang === 'ar' ? 'عرض جميع الفروع والمحافظات' : 'View All Clinic Branches'}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>
      </div>

      <EmergencyRedFlagsSection />
    </div>
  );
};

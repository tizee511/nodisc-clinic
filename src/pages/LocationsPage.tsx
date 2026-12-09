import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';
import { EmergencyRedFlagsSection } from '../components/EmergencyRedFlagsSection';

export const LocationsPage: React.FC = () => {
  const { lang, isRTL, t } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(clinicLocationsData[0].id);

  const cities = useMemo(() => {
    const unique = Array.from(
      new Set(clinicLocationsData.map((l) => (lang === 'ar' ? l.cityAr : l.cityEn)))
    );
    return unique;
  }, [lang]);

  const filteredLocations = useMemo(() => {
    if (cityFilter === 'all') return clinicLocationsData;
    return clinicLocationsData.filter(
      (loc) => (lang === 'ar' ? loc.cityAr : loc.cityEn) === cityFilter
    );
  }, [cityFilter, lang]);

  const activeLocation: ClinicLocationItem =
    filteredLocations.find((l) => l.id === selectedBranchId) ||
    filteredLocations[0] ||
    clinicLocationsData[0];

  const scheduleLabels: Record<ClinicLocationItem['scheduleType'], { ar: string; en: string }> = {
    daily: { ar: 'فرع رئيسي يومي', en: 'Primary Daily Clinic' },
    scheduled: { ar: 'مواعيد مجدولة', en: 'Scheduled Sessions' },
    outreach: { ar: 'زيارات دورية', en: 'Periodic Outreach' },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <Breadcrumbs items={[{ label: lang === 'ar' ? 'الفروع والمواقع' : 'Locations & Branches' }]} />
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B7125] dark:text-[#E0C279]">
          <MapPin className="w-4 h-4 text-[#D4A843]" />
          <span>{lang === 'ar' ? 'شبكة عيادات نوديسك' : 'NODISC Clinic Locations'}</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
          {lang === 'ar' ? 'الفروع ونقاط التواصل المعتمدة' : 'Clinic Branches & Consultation Locations'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {lang === 'ar'
            ? 'يستقبل د. محمد عبدالله الجرباني المراجعين في المركز الرئيسي بمركز ابن سيناء الطبي التشخيصي بصنعاء، بالإضافة إلى مواعيد مجدولة في فرع شارع الزبيري وزيارات دورية في محافظة الحديدة.'
            : 'Dr. Mohammed Abdullah Al-Jurbani welcomes patients at our primary clinic inside Ibn Sina Medical Diagnostic Center in Sana’a, alongside scheduled consultations on Al-Zubairi Street and periodic visits in Al-Hudaydah.'}
        </p>
      </div>

      {/* City Filter */}
      <ScrollableFilterBar ariaLabel={lang === 'ar' ? 'تصفية الفروع حسب المدينة' : 'Filter branches by city'}>
        <button
          type="button"
          onClick={() => setCityFilter('all')}
          className={getFilterTabClass(cityFilter === 'all')}
        >
          {t('common.all')} ({clinicLocationsData.length})
        </button>
        {cities.map((city) => {
          const active = cityFilter === city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              className={getFilterTabClass(active)}
            >
              {city}
            </button>
          );
        })}
      </ScrollableFilterBar>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filteredLocations.map((loc) => {
          const isSelected = activeLocation.id === loc.id;
          const badge = scheduleLabels[loc.scheduleType];
          return (
            <article
              key={loc.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-[#1B4965] dark:border-[#5FA8D3] ring-2 ring-[#5FA8D3]/25 shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#5FA8D3]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F0F7FB] dark:bg-[#143344] text-[#1B4965] dark:text-[#97CDE9] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      loc.isPrimary
                        ? 'bg-[#D4A843]/20 text-[#9B7125] dark:text-[#E0C279] border border-[#D4A843]/40'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? badge.ar : badge.en}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    {lang === 'ar' ? loc.nameAr : loc.nameEn}
                  </h2>
                  <p className="text-xs font-semibold text-[#1B4965] dark:text-[#5FA8D3]">
                    {lang === 'ar' ? loc.cityAr : loc.cityEn} ·{' '}
                    {lang === 'ar' ? loc.districtAr : loc.districtEn}
                  </p>
                </div>

                <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                    <span>{lang === 'ar' ? loc.addressAr : loc.addressEn}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                    <span>{lang === 'ar' ? loc.workingHoursAr : loc.workingHoursEn}</span>
                  </p>
                </div>

                <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {(lang === 'ar' ? loc.servicesAr : loc.servicesEn).map((srv, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                  <Info className="w-3.5 h-3.5 text-[#D4A843] shrink-0 mt-0.5" />
                  <span>{lang === 'ar' ? loc.hoursNoteAr : loc.hoursNoteEn}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBranchId(loc.id)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#1B4965] text-white'
                      : 'bg-[#F0F7FB] dark:bg-[#143344]/60 text-[#1B4965] dark:text-[#97CDE9] hover:bg-[#E0F0F7] dark:hover:bg-[#143344]'
                  }`}
                >
                  {isSelected
                    ? lang === 'ar'
                      ? 'محدد على الخريطة أدناه'
                      : 'Active on Map Below'
                    : lang === 'ar'
                    ? 'عرض هذا الفرع على الخريطة'
                    : 'Show This Branch on Map'}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${loc.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#5FA8D3] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3]" />
                    <span>{lang === 'ar' ? 'اتصال' : 'Call'}</span>
                  </a>
                  <a
                    href={loc.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-semibold text-emerald-800 dark:text-emerald-300 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                  </a>
                </div>

                <Link
                  to={`/locations/${loc.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] transition-colors"
                >
                  <span>{lang === 'ar' ? 'صفحة الفرع التفصيلية' : 'Branch Full Details'}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Map Bound to Selected Branch */}
      <ClinicLocationMap
        selectedLocation={{
          id: activeLocation.id,
          name: lang === 'ar' ? activeLocation.nameAr : activeLocation.nameEn,
          landmark: lang === 'ar' ? activeLocation.landmarkAr : activeLocation.landmarkEn,
          address: lang === 'ar' ? activeLocation.addressAr : activeLocation.addressEn,
          queriesAr: activeLocation.mapQueriesAr,
          queriesEn: activeLocation.mapQueriesEn,
        }}
      />

      {/* Prior Confirmation & Booking Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#1B4965]/40">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E0C279]">
            <Calendar className="w-4 h-4 text-[#D4A843]" />
            <span>{lang === 'ar' ? 'تنظيم المواعيد المسبق' : 'Pre-Scheduled Consultations'}</span>
          </div>
          <h3 className="font-display font-bold text-xl text-white">
            {lang === 'ar'
              ? 'احجز موعدك مسبقًا لتأكيد الفرع والساعة المناسبة'
              : 'Book Ahead to Confirm Your Preferred Branch & Time Slot'}
          </h3>
          <p className="text-sm text-slate-200">
            {lang === 'ar'
              ? 'للحالات الطارئة في صنعاء أو للاستفسار عن مواعيد زيارة الحديدة، تواصل مباشرة عبر الهاتف 784545908.'
              : 'For urgent inquiries or Al-Hudaydah outreach visit schedules, please call +967 784545908 directly.'}
          </p>
        </div>
        <BookActionButton
          sourceLabel={lang === 'ar' ? 'صفحة الفروع والمواقع' : 'Locations Page'}
          className="px-6 py-3 rounded-xl bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
        >
          {t('common.bookNow')}
        </BookActionButton>
      </section>

      <EmergencyRedFlagsSection />
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { clinicLocationsData } from '../../data/locations';
import { GeometricTitleRule } from './HomeSectionHelpers';

export const HomeBranchesSection: React.FC = () => {
  const { lang, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#E0C279] mb-1">
            <MapPin className="w-3.5 h-3.5 text-[#D4A843]" />
            <span>
              {lang === 'ar' ? 'نقاط استقبال المراجعين المعتمدة' : 'Official Clinic Locations'}
            </span>
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar'
              ? 'فروع نوديسك كلينك ومواعيد الزيارات'
              : 'NODISC Clinic Branches & Consultation Schedule'}
          </h2>
          <GeometricTitleRule />
        </div>

        <Link
          to="/locations"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
        >
          <span>{lang === 'ar' ? 'الخرائط التفاعلية للفروع' : 'View Interactive Branch Maps'}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {clinicLocationsData.map((loc) => (
          <article
            key={loc.id}
            className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] p-5 flex flex-col justify-between space-y-4 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] text-[#1B4965] dark:text-[#5FA8D3] inline-flex items-center justify-center shrink-0">
                  <Building2 className="w-4.5 h-4.5" />
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    loc.isPrimary
                      ? 'bg-[#D4A843]/20 text-[#9B7125] dark:text-[#E0C279]'
                      : 'bg-slate-100 dark:bg-[#0B1F2B] text-[#64748B] dark:text-[#CBD5E1]'
                  }`}
                >
                  {lang === 'ar' ? loc.cityAr : loc.cityEn}
                </span>
              </div>

              <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                <Link
                  to={`/locations/${loc.slug}`}
                  className="hover:text-[#1B4965] dark:hover:text-[#97CDE9]"
                >
                  {lang === 'ar' ? loc.nameAr : loc.nameEn}
                </Link>
              </h3>

              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0 mt-0.5" />
                <span>{lang === 'ar' ? loc.landmarkAr : loc.landmarkEn}</span>
              </p>

              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] flex items-start gap-1.5 leading-relaxed">
                <Clock className="w-3.5 h-3.5 text-[#D4A843] shrink-0 mt-0.5" />
                <span>{lang === 'ar' ? loc.workingHoursAr : loc.workingHoursEn}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between text-xs font-bold">
              <Link
                to={`/locations/${loc.slug}`}
                className="inline-flex items-center gap-1 text-[#1B4965] dark:text-[#97CDE9] hover:underline"
              >
                <span>{lang === 'ar' ? 'تفاصيل الفرع والخريطة' : 'Branch & Map'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
              <a
                href={`tel:${loc.phone.replace(/\s+/g, '')}`}
                dir="ltr"
                className="font-mono text-[#64748B] dark:text-[#CBD5E1] hover:text-[#1B4965]"
              >
                {loc.phone}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

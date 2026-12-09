import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { BookActionButton } from '../components/BookActionLink';
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';
import { matchesNormalizedQuery } from '../utils/arabicText';

export const ServicesPage: React.FC = () => {
  const { lang, isRTL, t, departments, services, doctors } = useLanguage();
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (selectedDept !== 'all' && s.departmentId !== selectedDept) return false;
      if (!searchQuery.trim()) return true;
      return (
        matchesNormalizedQuery(s.title, searchQuery) ||
        matchesNormalizedQuery(s.shortDesc, searchQuery)
      );
    });
  }, [services, selectedDept, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <Breadcrumbs items={[{ label: t('nav.services') }]} />
          <h1 className="font-display font-bold text-3xl text-[#1E293B] dark:text-[#F8FAFC]">{t('nav.services')}</h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2 max-w-2xl">
            {lang === 'ar'
              ? 'تصفح الخدمات الاستشارية والعلاجية والتأهيلية حسب القسم الطبي.'
              : 'Browse diagnostic, therapeutic, rehabilitation, and pharmacy services by department.'}
          </p>
        </div>

        <div className="w-full lg:w-80 shrink-0">
          <label htmlFor="services-search" className="sr-only">
            {lang === 'ar' ? 'ابحث في الخدمات الطبية' : 'Search clinic services'}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] dark:text-[#CBD5E1] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              id="services-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'ar' ? 'ابحث عن خدمة طبية أو علاجية...' : 'Search clinical service...'
              }
              className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#5FA8D3]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Department Filter Tabs */}
      <ScrollableFilterBar ariaLabel={lang === 'ar' ? 'تصفية الخدمات حسب القسم' : 'Filter services by department'}>
        <button
          type="button"
          onClick={() => setSelectedDept('all')}
          className={getFilterTabClass(selectedDept === 'all')}
        >
          <span>{t('common.all')}</span>
          <span
            className={`text-[11px] tabular-nums ${
              selectedDept === 'all' ? 'text-[#97CDE9]' : 'text-slate-400'
            }`}
          >
            ({services.length})
          </span>
        </button>
        {departments.map((dept) => {
          const count = services.filter((s) => s.departmentId === dept.id).length;
          const isActive = selectedDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={getFilterTabClass(isActive)}
            >
              <span>{dept.nameAr}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? 'text-[#97CDE9]' : 'text-slate-400'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </ScrollableFilterBar>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#1E293B] dark:text-[#F8FAFC]">{t('common.noResults')}</p>
          <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{t('common.tryAgain')}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedDept('all');
            }}
            className="btn-interactive inline-flex px-4 py-2 rounded-xl bg-[#1B4965] text-white text-xs font-bold"
          >
            {t('common.all')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv) => {
            const dept = departments.find((d) => d.id === srv.departmentId);
            const doc = doctors.find((d) => d.id === srv.doctorId);
            return (
              <div
                key={srv.id}
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] overflow-hidden flex flex-col justify-between transition-colors"
              >
                <div>
                  <SafeImage src={srv.image} alt={srv.title} aspectClass="aspect-[16/10]" />
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span className="text-[#3176A6] dark:text-[#97CDE9] font-medium">{dept?.nameAr}</span>
                      {doc && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{doc.nameAr}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
                      <Link to={`/services/${srv.slug}`} className="hover:text-[#1B4965] dark:hover:text-[#97CDE9]">
                        {srv.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">{srv.shortDesc}</p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex items-center justify-between gap-2">
                  <Link
                    to={`/services/${srv.slug}`}
                    className="btn-interactive inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E293B] hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:text-white border border-[#E2E8F0] dark:border-[#334155] hover:border-transparent text-xs font-bold shadow-2xs transition-all duration-200 whitespace-nowrap"
                  >
                    <span>{t('common.readMore')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                  <BookActionButton
                    departmentId={srv.departmentId}
                    serviceId={srv.id}
                    doctorId={srv.doctorId || undefined}
                    sourceLabel={srv.title}
                    className="btn-interactive btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-bold shadow-xs"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#D4A843]" />
                    <span>{t('common.bookService')}</span>
                  </BookActionButton>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

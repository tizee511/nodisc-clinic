import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Clock, Play, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';
import { EmergencyRedFlagsSection } from '../components/EmergencyRedFlagsSection';
import { LibraryCategory } from '../types/clinic';
import { matchesNormalizedQuery } from '../utils/arabicText';

export const LibraryPage: React.FC = () => {
  const { lang, isRTL, t, library, departments } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = (searchParams.get('type') as LibraryCategory | 'all') || 'all';
  const [activeType, setActiveType] = useState<LibraryCategory | 'all'>(initialType);
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  useEffect(() => {
    const typeParam = searchParams.get('type') as LibraryCategory | null;
    if (typeParam) setActiveType(typeParam);
  }, [searchParams]);

  const handleSelectType = (type: LibraryCategory | 'all') => {
    setActiveType(type);
    if (type === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ type });
    }
  };

  const tabs: { key: LibraryCategory | 'all'; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'condition', label: t('library.types.condition') },
    { key: 'article', label: t('library.types.article') },
    { key: 'procedure', label: t('library.types.procedure') },
    { key: 'video', label: t('library.types.video') },
    { key: 'faq', label: t('library.types.faq') },
  ];

  const items = useMemo(() => {
    return library.filter((item) => {
      if (activeType !== 'all' && item.type !== activeType) return false;
      if (selectedDept !== 'all' && item.departmentId !== selectedDept) return false;
      if (!searchQuery.trim()) return true;
      return (
        matchesNormalizedQuery(item.title, searchQuery) ||
        matchesNormalizedQuery(item.summary, searchQuery) ||
        matchesNormalizedQuery(item.typeLabel, searchQuery) ||
        item.tags?.some((tag) => matchesNormalizedQuery(tag, searchQuery)) ||
        item.sections?.some(
          (sec) =>
            matchesNormalizedQuery(sec.heading, searchQuery) ||
            matchesNormalizedQuery(sec.body, searchQuery)
        )
      );
    });
  }, [library, activeType, selectedDept, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: t('nav.library') }]} />
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B7125] dark:text-[#E0C279]">
            <BookOpen className="w-4 h-4 text-[#D4A843]" />
            <span>{lang === 'ar' ? 'المعرفة الطبية الموثوقة' : 'Verified Patient Education'}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            {t('library.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {t('library.subtitle')}
          </p>
        </div>

        <Link
          to="/media-center"
          className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-xl bg-[#F0F7FB] dark:bg-[#143344]/70 border border-[#BCE0EF] dark:border-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:border-[#5FA8D3] text-xs font-bold transition-colors shrink-0"
        >
          <span>{lang === 'ar' ? 'انتقل إلى المركز الإعلامي والفيديوهات' : 'Visit Media Center & Videos'}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Search + Department Selector */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث في الحالات المرضية، المقالات، الإجراءات، أو الوسوم الطبية...'
                : 'Search conditions, articles, procedures, or medical tags...'
            }
            className="w-full ps-11 pe-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5FA8D3]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-3 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="md:col-span-4">
          <label htmlFor="lib-dept-filter" className="sr-only">
            {lang === 'ar' ? 'تصفية حسب القسم' : 'Filter by department'}
          </label>
          <select
            id="lib-dept-filter"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#5FA8D3]"
          >
            <option value="all">{lang === 'ar' ? 'جميع الأقسام الطبية' : 'All Clinical Departments'}</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {lang === 'ar' ? dept.nameAr : dept.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <ScrollableFilterBar ariaLabel={lang === 'ar' ? 'تصفية المكتبة الطبية' : 'Filter medical library'}>
        {tabs.map((tab) => {
          const count =
            tab.key === 'all'
              ? library.length
              : library.filter((item) => item.type === tab.key).length;
          const active = activeType === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelectType(tab.key)}
              className={getFilterTabClass(active)}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  active ? 'text-[#E0C279]' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </ScrollableFilterBar>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
          <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {t('common.noResults')}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'ar'
              ? 'جرّب تعديل كلمات البحث أو إعادة تعيين مرشح القسم والنوع.'
              : 'Try adjusting your search keywords or resetting the type and department filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedDept('all');
              handleSelectType('all');
            }}
            className="inline-flex px-4 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold transition-colors"
          >
            {lang === 'ar' ? 'عرض جميع المواد' : 'Show All Materials'}
          </button>
        </div>
      ) : activeType === 'faq' ? (
        <div className="space-y-3 max-w-4xl">
          {items.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-5 py-4 text-start flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    {faq.title}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-3 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 leading-relaxed space-y-3">
                    <p>{faq.faqAnswer}</p>
                    <Link
                      to={`/library/${faq.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3] hover:underline"
                    >
                      <span>{lang === 'ar' ? 'فتح صفحة السؤال المستقلة' : 'Open dedicated FAQ page'}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const dept = departments.find((d) => d.id === item.departmentId);
            return (
              <Link
                key={item.id}
                to={`/library/${item.slug}`}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] dark:hover:border-[#5FA8D3] hover:shadow-md transition-all"
              >
                <div>
                  <div className="relative">
                    <SafeImage src={item.image} alt={item.title} aspectClass="aspect-[4/3]" />
                    {item.type === 'video' && (
                      <div className="absolute inset-0 bg-[#0B1F2B]/35 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-white/95 text-[#1B4965] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                          <Play className="w-5 h-5 fill-current" />
                        </span>
                      </div>
                    )}
                    {(item.readTime || item.videoDuration) && (
                      <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B1F2B]/85 backdrop-blur-xs text-white text-[11px] font-medium tabular-nums">
                        <Clock className="w-3 h-3 text-[#E0C279]" />
                        <span>{item.readTime || item.videoDuration}</span>
                      </span>
                    )}
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">{item.typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lang === 'ar' ? dept?.nameAr : dept?.nameEn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.publishedAt}</span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {item.authorName && (
                  <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="truncate">{item.authorName}</span>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}

      <EmergencyRedFlagsSection />
    </div>
  );
};

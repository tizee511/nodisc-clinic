import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Newspaper } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';

export const NewsPage: React.FC = () => {
  const { lang, isRTL, t, news, departments } = useLanguage();
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const filteredNews =
    selectedDept === 'all'
      ? news
      : news.filter((item) => item.departmentId === selectedDept);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: t('nav.news') }]} />
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B7125] dark:text-[#E0C279]">
            <Newspaper className="w-4 h-4 text-[#D4A843]" />
            <span>{lang === 'ar' ? 'أخبار وفعاليات المركز' : 'Clinic Updates & Announcements'}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            {t('nav.news')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            {lang === 'ar'
              ? 'أرشيف الأخبار والتحديثات الطبية والتجهيزات الحديثة في أقسام نوديسك كلينك.'
              : 'Archive of official announcements, equipment upgrades, and clinic updates across NODISC departments.'}
          </p>
        </div>

        <Link
          to="/media-center?tab=news"
          className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-xl bg-[#F0F7FB] dark:bg-[#143344]/70 border border-[#BCE0EF] dark:border-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:border-[#5FA8D3] text-xs font-bold transition-colors shrink-0"
        >
          <span>{lang === 'ar' ? 'عرض في المركز الإعلامي' : 'Open in Media Center'}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Department Filter Bar */}
      <ScrollableFilterBar ariaLabel={lang === 'ar' ? 'تصفية الأخبار حسب القسم' : 'Filter news by department'}>
        <button
          type="button"
          onClick={() => setSelectedDept('all')}
          className={getFilterTabClass(selectedDept === 'all')}
        >
          <span>{t('common.all')}</span>
          <span
            className={`text-[11px] tabular-nums ${
              selectedDept === 'all' ? 'text-[#E0C279]' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            ({news.length})
          </span>
        </button>
        {departments.map((dept) => {
          const count = news.filter((item) => item.departmentId === dept.id).length;
          if (count === 0) return null;
          const isActive = selectedDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={getFilterTabClass(isActive)}
            >
              <span>{lang === 'ar' ? dept.nameAr : dept.nameEn}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? 'text-[#E0C279]' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </ScrollableFilterBar>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredNews.map((item) => (
          <Link
            key={item.id}
            to={`/news/${item.slug}`}
            className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] hover:shadow-md transition-all"
          >
            <div>
              <SafeImage src={item.image} alt={item.title} aspectClass="aspect-[4/3]" />
              <div className="p-5 space-y-2.5">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                    {item.categoryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.date}</span>
                </div>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] transition-colors">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#F0F7FB]/80 dark:bg-slate-800/40 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                <span>{t('common.readMore')}</span>
                <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, news, departments } = useLanguage();
  const item = news.find((n) => n.slug === slug || n.id === slug);

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          {lang === 'ar' ? 'الخبر غير موجود' : 'News item not found'}
        </h1>
        <Link
          to="/news"
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
        >
          {t('nav.news')}
        </Link>
      </div>
    );
  }

  const dept = departments.find((d) => d.id === item.departmentId);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.news'), to: '/news' },
            { label: item.title },
          ]}
        />
        <div className="space-y-3">
          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">
              {item.categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{item.date}</span>
            {dept && (
              <>
                <span aria-hidden="true">·</span>
                <Link
                  to={`/departments/${dept.slug}`}
                  className="hover:text-[#1B4965] dark:hover:text-[#97CDE9] font-medium"
                >
                  {lang === 'ar' ? dept.nameAr : dept.nameEn}
                </Link>
              </>
            )}
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white">
            {item.title}
          </h1>
        </div>
      </div>

      <SafeImage
        src={item.image}
        alt={item.title}
        aspectClass="aspect-[16/9]"
        className="rounded-2xl border border-slate-200 dark:border-slate-800"
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 space-y-4">
        {item.body.map((paragraph, idx) => (
          <p key={idx} className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
};

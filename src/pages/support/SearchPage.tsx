import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { specializationsData } from '../../data/specializations';
import { clinicLocationsData } from '../../data/locations';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { HighlightText } from '../../components/HighlightText';
import { matchesNormalizedQuery } from '../../utils/arabicText';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('q') || '';
  const [query, setQuery] = useState(initial);
  const { lang, t, departments, doctors, services, library, news, stories, campaigns, products } =
    useLanguage();
  const { formatPrice } = useClinic();

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const list: { id: string; type: string; title: string; desc: string; to: string }[] = [];

    departments.forEach((d) => {
      if (
        matchesNormalizedQuery(d.nameAr, query) ||
        matchesNormalizedQuery(d.nameEn, query) ||
        matchesNormalizedQuery(d.shortDesc, query)
      ) {
        list.push({
          id: `d-${d.id}`,
          type: lang === 'ar' ? 'قسم' : 'Department',
          title: lang === 'ar' ? d.nameAr : d.nameEn,
          desc: d.shortDesc,
          to: `/departments/${d.slug}`,
        });
      }
    });

    specializationsData.forEach((sp) => {
      if (
        matchesNormalizedQuery(sp.ar.title, query) ||
        matchesNormalizedQuery(sp.en.title, query) ||
        matchesNormalizedQuery(sp.ar.shortDescription, query) ||
        matchesNormalizedQuery(sp.en.shortDescription, query)
      ) {
        list.push({
          id: `sp-${sp.id}`,
          type: lang === 'ar' ? 'تخصص دقيق' : 'Subspecialty',
          title: lang === 'ar' ? sp.ar.title : sp.en.title,
          desc: lang === 'ar' ? sp.ar.shortDescription : sp.en.shortDescription,
          to: `/specializations/${sp.slug}`,
        });
      }
    });

    doctors.forEach((d) => {
      if (
        matchesNormalizedQuery(d.nameAr, query) ||
        matchesNormalizedQuery(d.nameEn, query) ||
        matchesNormalizedQuery(d.bio, query)
      ) {
        list.push({
          id: `doc-${d.id}`,
          type: lang === 'ar' ? 'طبيب' : 'Physician',
          title: lang === 'ar' ? d.nameAr : d.nameEn,
          desc: d.roleTitle,
          to: `/doctors/${d.slug}`,
        });
      }
    });

    services.forEach((s) => {
      if (matchesNormalizedQuery(s.title, query) || matchesNormalizedQuery(s.shortDesc, query)) {
        list.push({
          id: `srv-${s.id}`,
          type: lang === 'ar' ? 'خدمة' : 'Service',
          title: s.title,
          desc: s.shortDesc,
          to: `/services/${s.slug}`,
        });
      }
    });

    clinicLocationsData.forEach((loc) => {
      if (
        matchesNormalizedQuery(loc.nameAr, query) ||
        matchesNormalizedQuery(loc.nameEn, query) ||
        matchesNormalizedQuery(loc.addressAr, query) ||
        matchesNormalizedQuery(loc.addressEn, query)
      ) {
        list.push({
          id: `loc-${loc.id}`,
          type: lang === 'ar' ? 'فرع' : 'Branch',
          title: lang === 'ar' ? loc.nameAr : loc.nameEn,
          desc: lang === 'ar' ? loc.addressAr : loc.addressEn,
          to: `/locations/${loc.slug}`,
        });
      }
    });

    library.forEach((l) => {
      if (
        matchesNormalizedQuery(l.title, query) ||
        matchesNormalizedQuery(l.summary, query) ||
        l.tags?.some((tag) => matchesNormalizedQuery(tag, query))
      ) {
        list.push({
          id: `lib-${l.id}`,
          type: l.typeLabel,
          title: l.title,
          desc: l.summary,
          to: `/library/${l.slug}`,
        });
      }
    });

    campaigns.forEach((c) => {
      if (matchesNormalizedQuery(c.title, query) || matchesNormalizedQuery(c.serviceSummary, query)) {
        list.push({
          id: `cmp-${c.id}`,
          type: lang === 'ar' ? 'حملة طبية' : 'Campaign',
          title: c.title,
          desc: c.serviceSummary,
          to: `/campaigns/${c.slug}`,
        });
      }
    });

    news.forEach((n) => {
      if (matchesNormalizedQuery(n.title, query) || matchesNormalizedQuery(n.summary, query)) {
        list.push({
          id: `nws-${n.id}`,
          type: lang === 'ar' ? 'خبر' : 'News',
          title: n.title,
          desc: n.summary,
          to: `/news/${n.slug}`,
        });
      }
    });

    stories.forEach((st) => {
      if (matchesNormalizedQuery(st.title, query) || matchesNormalizedQuery(st.summary, query)) {
        list.push({
          id: `st-${st.id}`,
          type: lang === 'ar' ? 'قصة نجاح' : 'Success Story',
          title: st.title,
          desc: st.summary,
          to: `/stories/${st.slug}`,
        });
      }
    });

    products.forEach((p) => {
      if (matchesNormalizedQuery(p.name, query) || matchesNormalizedQuery(p.shortDesc, query)) {
        list.push({
          id: `prd-${p.id}`,
          type: lang === 'ar' ? 'منتج متجر' : 'Store Product',
          title: p.name,
          desc: `${formatPrice(p.priceYER)} · ${p.shortDesc}`,
          to: `/store/product/${p.slug}`,
        });
      }
    });

    return list;
  }, [query, departments, doctors, services, library, campaigns, news, stories, products, lang, formatPrice]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: t('nav.search') }]} />
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
          {t('nav.search')}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchParams(query.trim() ? { q: query.trim() } : {});
        }}
        className="relative"
      >
        <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-4" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('common.searchPlaceholder')}
          className="w-full ps-12 pe-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm sm:text-base text-slate-900 dark:text-white"
        />
      </form>

      {!query.trim() ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('common.searchPlaceholder')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {departments.map((d) => (
              <Link
                key={d.id}
                to={`/departments/${d.slug}`}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#F0F7FB] dark:hover:bg-[#143344] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
              >
                {lang === 'ar' ? d.nameAr : d.nameEn}
              </Link>
            ))}
            <Link
              to="/specializations"
              className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold hover:bg-[#143344] transition-colors"
            >
              {lang === 'ar' ? 'التخصصات الـ 13' : '13 Subspecialties'}
            </Link>
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t('common.noResults')}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.tryAgain')}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {departments.map((d) => (
              <Link
                key={d.id}
                to={`/departments/${d.slug}`}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#5FA8D3]"
              >
                {lang === 'ar' ? d.nameAr : d.nameEn}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {lang === 'ar' ? `عدد النتائج: ${results.length}` : `Results found: ${results.length}`}
          </p>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {results.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="block p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <span className="text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                  {item.type}
                </span>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  <HighlightText text={item.title} query={query} />
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  <HighlightText text={item.desc} query={query} />
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

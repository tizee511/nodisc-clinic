import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { getLocalizedSpecializations } from '../data/specializations';
import { clinicLocationsData } from '../data/locations';
import { HighlightText } from './HighlightText';
import { matchesNormalizedQuery } from '../utils/arabicText';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeOnly?: boolean;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  storeOnly = false,
}) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const {
    t,
    isRTL,
    lang,
    departments,
    doctors,
    services,
    library,
    products,
    productCategories,
    storeMainSections,
  } = useLanguage();
  const { formatPrice } = useClinic();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return [];

    const items: { id: string; typeLabel: string; title: string; subtitle: string; to: string }[] = [];

    if (!storeOnly) {
      departments.forEach((d) => {
        if (
          matchesNormalizedQuery(d.nameAr, query) ||
          matchesNormalizedQuery(d.nameEn, query) ||
          matchesNormalizedQuery(d.shortDesc, query)
        ) {
          items.push({
            id: `dept-${d.id}`,
            typeLabel: lang === 'ar' ? 'قسم طبي' : 'Department',
            title: lang === 'ar' ? d.nameAr : d.nameEn,
            subtitle: d.shortDesc,
            to: `/departments/${d.slug}`,
          });
        }
      });

      doctors.forEach((doc) => {
        if (
          matchesNormalizedQuery(doc.nameAr, query) ||
          matchesNormalizedQuery(doc.nameEn, query) ||
          matchesNormalizedQuery(doc.roleTitle, query)
        ) {
          items.push({
            id: `doc-${doc.id}`,
            typeLabel: lang === 'ar' ? 'طبيب' : 'Physician',
            title: lang === 'ar' ? doc.nameAr : doc.nameEn,
            subtitle: doc.roleTitle,
            to: `/doctors/${doc.slug}`,
          });
        }
      });

      services.forEach((srv) => {
        if (
          matchesNormalizedQuery(srv.title, query) ||
          matchesNormalizedQuery(srv.shortDesc, query)
        ) {
          items.push({
            id: `srv-${srv.id}`,
            typeLabel: lang === 'ar' ? 'خدمة طبية' : 'Medical Service',
            title: srv.title,
            subtitle: srv.shortDesc,
            to: `/services/${srv.slug}`,
          });
        }
      });

      library.forEach((lib) => {
        if (
          matchesNormalizedQuery(lib.title, query) ||
          matchesNormalizedQuery(lib.summary, query) ||
          lib.tags?.some((tag) => matchesNormalizedQuery(tag, query))
        ) {
          items.push({
            id: `lib-${lib.id}`,
            typeLabel: lib.typeLabel,
            title: lib.title,
            subtitle: lib.summary,
            to: `/library/${lib.slug}`,
          });
        }
      });

      getLocalizedSpecializations(lang).forEach((spec) => {
        if (
          matchesNormalizedQuery(spec.title, query) ||
          matchesNormalizedQuery(spec.shortDescription, query) ||
          spec.treatmentTypes.some((tItem) => matchesNormalizedQuery(tItem, query))
        ) {
          items.push({
            id: `spec-${spec.id}`,
            typeLabel: lang === 'ar' ? 'تخصص دقيق' : 'Subspecialty',
            title: spec.title,
            subtitle: spec.shortDescription,
            to: `/specializations/${spec.slug}`,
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
          items.push({
            id: `loc-${loc.id}`,
            typeLabel: lang === 'ar' ? 'فرع' : 'Branch',
            title: lang === 'ar' ? loc.nameAr : loc.nameEn,
            subtitle: lang === 'ar' ? loc.addressAr : loc.addressEn,
            to: `/locations/${loc.slug}`,
          });
        }
      });
    } else {
      storeMainSections.forEach((sec) => {
        if (
          matchesNormalizedQuery(sec.nameAr, query) ||
          matchesNormalizedQuery(sec.nameEn, query) ||
          matchesNormalizedQuery(sec.description, query)
        ) {
          items.push({
            id: `sec-${sec.id}`,
            typeLabel: lang === 'ar' ? 'مجموعة رئيسية' : 'Store Group',
            title: lang === 'ar' ? sec.nameAr : sec.nameEn || sec.nameAr,
            subtitle: sec.description,
            to: `/store/category/${sec.slug}`,
          });
        }
      });

      productCategories.forEach((cat) => {
        if (
          matchesNormalizedQuery(cat.nameAr, query) ||
          matchesNormalizedQuery(cat.nameEn, query) ||
          matchesNormalizedQuery(cat.description, query)
        ) {
          items.push({
            id: `cat-${cat.id}`,
            typeLabel: lang === 'ar' ? 'تصنيف فرعي' : 'Subcategory',
            title: lang === 'ar' ? cat.nameAr : cat.nameEn || cat.nameAr,
            subtitle: cat.description,
            to: `/store/category/${cat.slug}`,
          });
        }
      });
    }

    products.forEach((prd) => {
      if (
        matchesNormalizedQuery(prd.name, query) ||
        matchesNormalizedQuery(prd.shortDesc, query) ||
        matchesNormalizedQuery(prd.barcode, query)
      ) {
        items.push({
          id: `prd-${prd.id}`,
          typeLabel: prd.barcode
            ? `${lang === 'ar' ? 'منتج صيدلاني' : 'Pharmacy Product'} · ${prd.barcode}`
            : lang === 'ar'
              ? 'منتج صيدلاني'
              : 'Pharmacy Product',
          title: prd.name,
          subtitle: `${formatPrice(prd.priceYER)} · ${prd.shortDesc}`,
          to: `/store/product/${prd.slug}`,
        });
      }
    });

    return items.slice(0, 8);
  }, [
    query,
    storeOnly,
    departments,
    doctors,
    services,
    library,
    products,
    productCategories,
    storeMainSections,
    lang,
    formatPrice,
  ]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
    if (storeOnly) {
      navigate('/store/category/all');
    } else {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const quickTerms = storeOnly
    ? lang === 'ar'
      ? ['حزام الظهر', 'فيتامينات', 'سيروم الشعر', 'جهاز TENS']
      : ['Lumbar Brace', 'Vitamins', 'Hair Serum', 'TENS Device']
    : lang === 'ar'
    ? ['الانزلاق الغضروفي', 'الجرباني', 'العلاج الطبيعي', 'حزام الظهر']
    : ['Disc Herniation', 'Al-Jurbani', 'Physiotherapy', 'Lumbar Brace'];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={storeOnly ? t('store.searchPlaceholder') : t('nav.search')}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-[#E2E8F0] dark:border-[#334155]">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={storeOnly ? t('store.searchPlaceholder') : t('common.searchPlaceholder')}
            className="header-control w-full bg-transparent text-base text-[#1E293B] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.cancel')}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="max-h-[60dvh] sm:max-h-96 overflow-y-auto overscroll-contain p-4">
          {!query.trim() ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                {storeOnly ? t('store.searchPlaceholder') : t('common.searchPlaceholder')}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {quickTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-[#0B1F2B] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] hover:text-[#1B4965] dark:hover:text-[#97CDE9] text-[#1E293B] dark:text-[#CBD5E1] rounded-md transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-sm font-medium text-[#1E293B] dark:text-[#F8FAFC]">{t('common.noResults')}</p>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">{t('common.tryAgain')}</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="flex items-center justify-between gap-4 py-3 px-2 rounded-lg hover:bg-[#F0F7FB] dark:hover:bg-[#0B1F2B] transition-colors group"
                  >
                    <div className="min-w-0">
                      <span className="text-xs text-[#3176A6] dark:text-[#5FA8D3] font-medium block">{item.typeLabel}</span>
                      <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F8FAFC] truncate group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                        <HighlightText text={item.title} query={query} />
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] truncate mt-0.5">
                        <HighlightText text={item.subtitle} query={query} />
                      </p>
                    </div>
                    <ArrowIcon className="w-4 h-4 text-slate-400 shrink-0 group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#0B1F2B] border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between text-xs text-[#64748B] dark:text-[#CBD5E1]">
          <span>
            {storeOnly
              ? lang === 'ar'
                ? 'بحث سريع في منتجات وأقسام المتجر'
                : 'Quick search across store products & categories'
              : lang === 'ar'
              ? 'اضغط Enter لعرض جميع نتائج البحث في صفحة مخصصة'
              : 'Press Enter to view all results on the search page'}
          </span>
          <Link
            to={
              storeOnly
                ? '/store/category/all'
                : `/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`
            }
            onClick={onClose}
            className="font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline whitespace-nowrap"
          >
            {storeOnly
              ? t('store.allProducts')
              : lang === 'ar'
              ? 'فتح صفحة البحث'
              : 'Open Search Page'}
          </Link>
        </div>
      </div>
    </div>
  );
};

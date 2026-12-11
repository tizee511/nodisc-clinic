import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Building2, QrCode, Search, ShoppingBag, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { cleanSupplierName, useStoreUI } from '../../context/StoreUIContext';
import { matchesNormalizedQuery } from '../../utils/arabicText';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { getFilterTabClass, ScrollableFilterBar } from '../../components/ScrollableFilterBar';
import { StoreProductHorizontalCard } from '../../components/store/StoreProductHorizontalCard';
import { CustomSelect, SearchableSelect } from '../../components/ui/select';
import { SafeImage } from '../../components/SafeImage';

type CategorySortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export const StoreCategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t, storeMainSections, productCategories, products } = useLanguage();
  const { formatPrice, cartCount, cartSubtotalYER } = useClinic();
  const { openBarcodeScanner, openCartDrawer } = useStoreUI();

  const matchedCat = productCategories.find((c) => c.slug === slug || c.id === slug);
  const matchedSec = !matchedCat
    ? storeMainSections.find((s) => s.slug === slug || s.id === slug)
    : undefined;

  const urlQuery = searchParams.get('q') || '';
  const urlBrand = searchParams.get('brand') || '';

  const [selectedMainSecId, setSelectedMainSecId] = useState<string>(
    matchedCat?.mainSectionId || matchedSec?.id || 'all'
  );
  const [selectedCatId, setSelectedCatId] = useState<string>(matchedCat?.id || 'all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<CategorySortOption>('featured');
  const [query, setQuery] = useState(urlQuery);
  const [brandFilter, setBrandFilter] = useState(urlBrand);

  useEffect(() => {
    const cat = productCategories.find((c) => c.slug === slug || c.id === slug);
    const sec = !cat ? storeMainSections.find((s) => s.slug === slug || s.id === slug) : undefined;
    if (cat) {
      setSelectedMainSecId(cat.mainSectionId);
      setSelectedCatId(cat.id);
    } else if (sec) {
      setSelectedMainSecId(sec.id);
      setSelectedCatId('all');
    } else {
      setSelectedMainSecId('all');
      setSelectedCatId('all');
    }
  }, [slug, productCategories, storeMainSections]);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setBrandFilter(urlBrand);
  }, [urlBrand]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.visible !== false),
    [products]
  );

  const list = useMemo(() => {
    const q = query.trim();
    const b = brandFilter.trim().toLowerCase();

    const result = visibleProducts.filter((p) => {
      if (selectedMainSecId !== 'all' && p.mainSectionId !== selectedMainSecId) return false;
      if (selectedCatId !== 'all' && p.categoryId !== selectedCatId) return false;
      if (inStockOnly && !p.inStock) return false;
      if (b) {
        const cleanSup = cleanSupplierName(p.supplier).toLowerCase();
        if (cleanSup !== b) return false;
      }
      if (q) {
        const supplier = cleanSupplierName(p.supplier);
        const match =
          matchesNormalizedQuery(p.name, q) ||
          matchesNormalizedQuery(p.shortDesc, q) ||
          (supplier ? matchesNormalizedQuery(supplier, q) : false) ||
          (p.barcode ? p.barcode.toLowerCase().includes(q.toLowerCase()) : false);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...result].sort((a, b) => a.priceYER - b.priceYER);
    }
    if (sortBy === 'price-desc') {
      return [...result].sort((a, b) => b.priceYER - a.priceYER);
    }
    if (sortBy === 'discount') {
      const getPct = (p: (typeof result)[number]) =>
        p.originalPriceYER && p.originalPriceYER > p.priceYER
          ? (p.originalPriceYER - p.priceYER) / p.originalPriceYER
          : 0;
      return [...result].sort((a, b) => getPct(b) - getPct(a));
    }
    return [...result].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [visibleProducts, selectedMainSecId, selectedCatId, inStockOnly, brandFilter, sortBy, query]);

  const activeCategoryObj = productCategories.find((c) => c.id === selectedCatId);
  const activeSectionObj = storeMainSections.find((s) => s.id === selectedMainSecId);

  const visibleSubCategories = useMemo(() => {
    if (selectedMainSecId === 'all') return [];
    return productCategories.filter((c) => c.mainSectionId === selectedMainSecId);
  }, [productCategories, selectedMainSecId]);

  const pageTitle =
    activeCategoryObj?.nameAr || activeSectionObj?.nameAr || t('store.allProducts');
  const pageDescription = activeCategoryObj?.description || activeSectionObj?.description;

  const clearBrandParam = () => {
    setBrandFilter('');
    const next = new URLSearchParams(searchParams);
    next.delete('brand');
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setQuery('');
    setBrandFilter('');
    setSelectedMainSecId('all');
    setSelectedCatId('all');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Breadcrumbs
            items={[
              { label: t('nav.store'), to: '/store' },
              ...(activeCategoryObj && activeSectionObj
                ? [{ label: activeSectionObj.nameAr, to: `/store/category/${activeSectionObj.slug}` }]
                : []),
              { label: pageTitle },
            ]}
          />
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[#292933] dark:text-[#F8FAFC]">
            {pageTitle}
          </h1>
          {pageDescription && (
            <p className="text-xs sm:text-sm text-[#667085] dark:text-[#94A3B8] max-w-2xl">
              {pageDescription}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={openCartDrawer}
          className="nodsec-btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold font-tabular whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>
            {t('nav.cart')} ({cartCount}) · {formatPrice(cartSubtotalYER)}
          </span>
        </button>
      </div>

      {/* Horizontal Main Sections Strip (Visual Parity) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setSelectedMainSecId('all');
            setSelectedCatId('all');
          }}
          className={`rounded-2xl border p-3 text-start transition-all flex items-center justify-between gap-2 ${
            selectedMainSecId === 'all'
              ? 'border-[#6CBE45] bg-[#006464] text-white shadow-sm'
              : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45]'
          }`}
        >
          <span className="text-xs font-extrabold truncate">
            {lang === 'ar' ? 'كل المجموعات' : 'All Groups'}
          </span>
          <span
            className={`font-tabular text-[11px] font-bold ${
              selectedMainSecId === 'all' ? 'text-[#ACEC98]' : 'text-[#667085] dark:text-[#94A3B8]'
            }`}
          >
            {visibleProducts.length}
          </span>
        </button>

        {storeMainSections.map((sec) => {
          const isActive = selectedMainSecId === sec.id;
          const count = visibleProducts.filter((p) => p.mainSectionId === sec.id).length;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setSelectedMainSecId(sec.id);
                setSelectedCatId('all');
              }}
              className={`rounded-2xl border p-2.5 text-start transition-all flex items-center gap-2.5 ${
                isActive
                  ? 'border-[#6CBE45] bg-[#006464] text-white shadow-sm'
                  : 'border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45]'
              }`}
            >
              {sec.image && (
                <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 border border-white/20">
                  <SafeImage src={sec.image} alt={sec.nameAr} aspectClass="w-full h-full" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-extrabold truncate">
                  {lang === 'ar' ? sec.nameAr : sec.nameEn}
                </span>
                <span
                  className={`font-tabular block text-[10px] ${
                    isActive ? 'text-[#ACEC98]' : 'text-[#667085] dark:text-[#94A3B8]'
                  }`}
                >
                  {count} {lang === 'ar' ? 'منتج' : 'items'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sub-Category Branching Filter Strip */}
      {visibleSubCategories.length > 0 && (
        <ScrollableFilterBar
          surface="inset"
          variant="store"
          ariaLabel={lang === 'ar' ? 'التصنيفات الفرعية' : 'Subcategories'}
        >
          <button
            type="button"
            onClick={() => setSelectedCatId('all')}
            className={getFilterTabClass(selectedCatId === 'all', true, 'store')}
          >
            {lang === 'ar' ? `كل ${activeSectionObj?.nameAr || 'الفروع'}` : 'All Subcategories'}
          </button>
          {visibleSubCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCatId(c.id)}
              className={getFilterTabClass(selectedCatId === c.id, true, 'store')}
            >
              {lang === 'ar' ? c.nameAr : c.nameEn || c.nameAr}
            </button>
          ))}
        </ScrollableFilterBar>
      )}

      {/* Filter & Sort Controls */}
      <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full lg:w-auto flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[#667085] absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('store.searchPlaceholder')}
                  className="ps-9 pe-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-xs sm:text-sm text-[#292933] dark:text-[#F8FAFC] outline-none focus:border-[#6CBE45] w-full"
                />
              </div>
              <button
                type="button"
                onClick={openBarcodeScanner}
                aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Barcode Scan'}
                title={lang === 'ar' ? 'البحث بالباركود' : 'Barcode Scan'}
                className="p-2.5 rounded-xl border border-[#6CBE45]/40 bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] hover:bg-[#6CBE45] hover:text-white transition-colors shrink-0"
              >
                <QrCode className="w-4 h-4" />
              </button>
            </div>

            <CustomSelect
              ariaLabel={lang === 'ar' ? 'المجموعة الرئيسية' : 'Main Group'}
              size="sm"
              variant="store"
              value={selectedMainSecId}
              onChange={(val) => {
                setSelectedMainSecId(val);
                setSelectedCatId('all');
              }}
              className="w-full sm:w-44"
              options={[
                { value: 'all', label: lang === 'ar' ? 'كل المجموعات' : 'All Groups' },
                ...storeMainSections.map((s) => ({
                  value: s.id,
                  label: lang === 'ar' ? s.nameAr : s.nameEn || s.nameAr,
                })),
              ]}
            />

            <SearchableSelect
              ariaLabel={t('store.filter.category')}
              size="sm"
              variant="store"
              clearable={false}
              value={selectedCatId}
              onChange={setSelectedCatId}
              className="w-full sm:w-48"
              options={[
                { value: 'all', label: t('store.allProducts') },
                ...productCategories
                  .filter((c) => selectedMainSecId === 'all' || c.mainSectionId === selectedMainSecId)
                  .map((c) => ({
                    value: c.id,
                    label: lang === 'ar' ? c.nameAr : c.nameEn || c.nameAr,
                  })),
              ]}
            />

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#292933] dark:text-[#CBD5E1] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-[#D0D5DD] accent-[#006464]"
              />
              <span>{t('store.filter.inStockOnly')}</span>
            </label>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2">
            <label htmlFor="sort-select" className="text-xs font-bold text-[#667085] dark:text-[#94A3B8] shrink-0">
              {t('store.filter.sortBy')}:
            </label>
            <CustomSelect
              id="sort-select"
              ariaLabel={t('store.filter.sortBy')}
              size="sm"
              variant="store"
              mobileBottomSheet={false}
              value={sortBy}
              onChange={(val) => setSortBy(val as CategorySortOption)}
              className="flex-1 sm:w-48"
              options={[
                { value: 'featured', label: t('store.filter.sortFeatured') },
                { value: 'price-asc', label: t('store.filter.sortPriceAsc') },
                { value: 'price-desc', label: t('store.filter.sortPriceDesc') },
                {
                  value: 'discount',
                  label: lang === 'ar' ? 'الأعلى خصماً' : 'Highest Discount',
                },
              ]}
            />
          </div>
        </div>

        {/* Active Brand / Query Filter Strip */}
        {(brandFilter || query.trim()) && (
          <div className="pt-2.5 border-t border-[#EAECF0] dark:border-[#2C3344] flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#667085] dark:text-[#94A3B8]">
              {lang === 'ar' ? 'التصفية المفعلة:' : 'Active filters:'}
            </span>
            {brandFilter && (
              <button
                type="button"
                onClick={clearBrandParam}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] font-bold hover:bg-[#6CBE45]/25"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{brandFilter}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F9FAFB] dark:bg-[#141720] border border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] font-bold"
              >
                <span>“{query.trim()}”</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="font-tabular ms-auto text-[#006464] dark:text-[#ACEC98] font-extrabold">
              {list.length} {lang === 'ar' ? 'نتيجة' : 'results'}
            </span>
          </div>
        )}
      </div>

      {/* Horizontal Card Grid */}
      {list.length === 0 ? (
        <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-10 text-center space-y-3">
          <p className="text-sm font-bold text-[#292933] dark:text-[#F8FAFC]">{t('common.noResults')}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-5 py-2.5 rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold transition-colors"
          >
            {t('common.reset')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((prd) => (
            <StoreProductHorizontalCard key={prd.id} product={prd} />
          ))}
        </div>
      )}
    </div>
  );
};

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { cleanSupplierName } from '../../context/StoreUIContext';

export const StoreBrandsMarquee: React.FC = () => {
  const { lang, products } = useLanguage();

  const brandItems = useMemo(() => {
    const map = new Map<string, number>();
    products
      .filter((p) => p.visible !== false && p.supplier)
      .forEach((p) => {
        const clean = cleanSupplierName(p.supplier);
        if (clean) {
          map.set(clean, (map.get(clean) || 0) + 1);
        }
      });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [products]);

  if (brandItems.length === 0) return null;

  const renderGroup = (keyPrefix: string) => (
    <div key={keyPrefix} className="flex items-center gap-3 sm:gap-4 px-2 shrink-0">
      {brandItems.map((brand) => (
        <Link
          key={`${keyPrefix}-${brand.name}`}
          to={`/store/category/all?brand=${encodeURIComponent(brand.name)}`}
          className="group flex items-center gap-3 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] px-4 py-3 shadow-2xs hover:border-[#6CBE45] hover:shadow-md transition-all whitespace-nowrap shrink-0"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/45 text-xs font-black text-[#006464] dark:text-[#ACEC98] group-hover:bg-[#6CBE45] group-hover:text-white transition-colors">
            {brand.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 text-start">
            <span className="block text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] group-hover:text-[#006464] dark:group-hover:text-[#ACEC98]">
              {brand.name}
            </span>
            <span className="font-tabular block text-[10px] font-medium text-[#667085] dark:text-[#94A3B8]">
              {lang === 'ar'
                ? `${brand.count} ${brand.count === 1 ? 'منتج معتمد' : 'منتجات معتمدة'}`
                : `${brand.count} verified item${brand.count === 1 ? '' : 's'}`}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <section
      aria-label={lang === 'ar' ? 'شركاء وعلامات المتجر المعتمدة' : 'Trusted Store Brands'}
      className="py-6 sm:py-8 border-y border-[#EAECF0] dark:border-[#2C3344] bg-white/70 dark:bg-[#1B202C]/40 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
          <ShieldCheck className="w-4 h-4 text-[#6CBE45]" />
          <span>
            {lang === 'ar'
              ? 'علامات طبية وصيدلانية معتمدة في المتجر'
              : 'Trusted Medical & Pharmacy Partner Brands'}
          </span>
        </div>
        <span className="hidden sm:inline text-[11px] text-[#667085] dark:text-[#94A3B8]">
          {lang === 'ar' ? 'اضغط على أي علامة لتصفية منتجاتها' : 'Click any brand to filter catalog'}
        </span>
      </div>

      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#F7F8FA] dark:from-[#141720] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#F7F8FA] dark:from-[#141720] to-transparent"
        />
        <div className="aura-marquee-track">
          {renderGroup('g1')}
          {renderGroup('g2')}
        </div>
      </div>
    </section>
  );
};

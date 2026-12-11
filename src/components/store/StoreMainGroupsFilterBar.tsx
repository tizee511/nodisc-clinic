import React from 'react';
import { Layers, LayoutGrid } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ScrollableFilterBar } from '../ScrollableFilterBar';

interface StoreMainGroupsFilterBarProps {
  selectedMainSectionId: string;
  onSelectMainSection: (id: string) => void;
  allLabel?: string;
  headerAction?: React.ReactNode;
}

export const StoreMainGroupsFilterBar: React.FC<StoreMainGroupsFilterBarProps> = ({
  selectedMainSectionId,
  onSelectMainSection,
  allLabel,
  headerAction,
}) => {
  const { lang, storeMainSections, products } = useLanguage();

  const resolvedAllLabel =
    allLabel || (lang === 'ar' ? 'جميع المجموعات' : 'All Groups');

  return (
    <section
      aria-label={lang === 'ar' ? 'المجموعات الرئيسية للمتجر' : 'Store Main Groups Filter'}
      className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] shadow-xs overflow-hidden"
    >
      {/* Prominent Header Band */}
      <div className="px-5 py-4 bg-gradient-to-l from-[#ECF8F1]/80 via-white to-[#F7F8FA] dark:from-[#0F2922]/60 dark:via-[#1B202C] dark:to-[#141720] border-b border-[#EAECF0] dark:border-[#2C3344] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-[#006464] text-white shadow-sm inline-flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#292933] dark:text-[#F1F5F9] leading-tight">
              {lang === 'ar' ? 'المجموعات الرئيسية في المتجر' : 'Store Main Groups'}
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] dark:text-[#94A3B8] mt-0.5 font-tabular">
              {lang === 'ar'
                ? `${storeMainSections.length} مجموعات رئيسية · ${products.length} منتج متاح للتصفية الفورية`
                : `${storeMainSections.length} main groups · ${products.length} products available`}
            </p>
          </div>
        </div>

        {headerAction && <div className="shrink-0 w-full lg:w-auto">{headerAction}</div>}
      </div>

      {/* Prominent Full-Width Scrollable Main Groups Strip */}
      <div className="p-3.5 sm:p-4 bg-[#F7F8FA] dark:bg-[#141720]">
        <ScrollableFilterBar
          surface="featured"
          fullWidth
          showFilterIcon={false}
          ariaLabel={lang === 'ar' ? 'تصفية حسب المجموعات الرئيسية' : 'Filter by store main groups'}
        >
          <button
            type="button"
            onClick={() => onSelectMainSection('all')}
            aria-pressed={selectedMainSectionId === 'all'}
            className={`btn-interactive flex items-center gap-3 px-4 py-2.5 rounded-xl border text-start whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6CBE45] ${
              selectedMainSectionId === 'all'
                ? 'bg-[#006464] text-white border-[#006464] shadow-sm'
                : 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#E2E8F0] border-[#EAECF0] dark:border-[#2C3344] hover:border-[#6CBE45] hover:bg-[#ECF8F1]/60 dark:hover:bg-[#232938]'
            }`}
          >
            <span
              className={`w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                selectedMainSectionId === 'all'
                  ? 'bg-white/15 text-[#ACEC98] border border-white/25'
                  : 'bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98] border border-[#6CBE45]/30'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">
                {resolvedAllLabel}
              </span>
              <span
                className={`block text-[11px] font-tabular mt-0.5 whitespace-nowrap ${
                  selectedMainSectionId === 'all' ? 'text-[#ACEC98]' : 'text-[#667085] dark:text-[#94A3B8]'
                }`}
              >
                {products.length} {lang === 'ar' ? 'منتج' : 'items'}
              </span>
            </div>
          </button>

          {storeMainSections.map((sec) => {
            const count = products.filter((p) => p.mainSectionId === sec.id).length;
            const isActive = selectedMainSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectMainSection(sec.id)}
                aria-pressed={isActive}
                className={`btn-interactive flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-start whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6CBE45] ${
                  isActive
                    ? 'bg-[#006464] text-white border-[#006464] shadow-sm'
                    : 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#E2E8F0] border-[#EAECF0] dark:border-[#2C3344] hover:border-[#6CBE45] hover:bg-[#ECF8F1]/60 dark:hover:bg-[#232938]'
                }`}
              >
                {sec.image ? (
                  <img
                    src={sec.image}
                    alt={lang === 'ar' ? sec.nameAr : sec.nameEn || sec.nameAr}
                    referrerPolicy="no-referrer"
                    className={`w-10 h-10 rounded-lg object-cover shrink-0 ${
                      isActive
                        ? 'border-2 border-[#ACEC98]/60'
                        : 'border border-[#EAECF0] dark:border-[#2C3344] bg-white'
                    }`}
                  />
                ) : (
                  <span
                    className={`w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-[#ACEC98] border border-white/25'
                        : 'bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98]'
                    }`}
                  >
                    <Layers className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">
                    {lang === 'ar' ? sec.nameAr : sec.nameEn || sec.nameAr}
                  </span>
                  <span
                    className={`block text-[11px] font-tabular mt-0.5 whitespace-nowrap ${
                      isActive ? 'text-[#ACEC98]' : 'text-[#667085] dark:text-[#94A3B8]'
                    }`}
                  >
                    {count} {lang === 'ar' ? 'منتج' : 'items'}
                  </span>
                </div>
              </button>
            );
          })}
        </ScrollableFilterBar>
      </div>
    </section>
  );
};

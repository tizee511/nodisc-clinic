import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { DepartmentSectionConfig, DepartmentSectionId } from '../../types/clinic';
import { ResolvedDepartmentVisualTheme } from '../../hooks/useDepartmentTheme';

interface DepartmentNavigationProps {
  sections: DepartmentSectionConfig[];
  activeSectionId: DepartmentSectionId | null;
  onSelectSection: (sectionId: DepartmentSectionId) => void;
  theme: ResolvedDepartmentVisualTheme;
}

export const DepartmentNavigation: React.FC<DepartmentNavigationProps> = ({
  sections,
  activeSectionId,
  onSelectSection,
  theme,
}) => {
  const { lang } = useLanguage();

  if (sections.length <= 1) return null;

  return (
    <nav
      aria-label={lang === 'ar' ? 'التنقل داخل القسم الطبي' : 'Department sections navigation'}
      className="sticky top-14 sm:top-16 z-30 -mx-4 px-4 sm:mx-0 sm:px-0"
    >
      <div className="bg-white/95 dark:bg-[#0B1F2B]/95 backdrop-blur-md border border-[#E2E8F0] dark:border-[#334155] sm:rounded-2xl shadow-xs">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-2 py-1.5">
          {sections.map((sec) => {
            const isActive = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-white shadow-2xs'
                    : 'text-[#64748B] dark:text-[#CBD5E1] hover:text-[#1E293B] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                }`}
                style={isActive ? { backgroundColor: theme.primary } : undefined}
              >
                {lang === 'ar' ? sec.labelAr : sec.labelEn}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

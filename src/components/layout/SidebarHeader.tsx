import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useLanguage } from '../../context/LanguageContext';

export interface SidebarHeaderProps {
  collapsed: boolean;
  isMobileDrawer: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  collapsed,
  isMobileDrawer,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const { lang, isRTL } = useLanguage();
  const isExpanded = !collapsed || isMobileDrawer;

  return (
    <div
      className={`min-h-16 px-3.5 py-3 border-b border-[#233847] flex items-center gap-2 shrink-0 ${
        isExpanded ? 'justify-between' : 'justify-center flex-col gap-2 py-3'
      }`}
    >
      <Link
        to="/admin"
        onClick={onCloseMobile}
        aria-label={lang === 'ar' ? 'نوديسك كلينك - الرئيسية' : 'NODISC Clinic Home'}
        className="min-w-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843] rounded-lg"
      >
        <BrandLogo
          variant="clinic"
          size="sm"
          tone="dark"
          iconOnly={!isExpanded}
          showSubtitle={isExpanded}
          subtitleOverride={lang === 'ar' ? 'الإدارة الطبية والتجارية' : 'Healthcare & Store ERP'}
        />
      </Link>

      {isMobileDrawer ? (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close sidebar'}
          className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-[10px] text-[#B7CBD9] hover:text-white hover:bg-[#142B3A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]"
        >
          <X className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggleCollapse}
          data-testid="sidebar-collapse-toggle"
          aria-label={
            collapsed
              ? lang === 'ar'
                ? 'توسيع القائمة الجانبية'
                : 'Expand sidebar'
              : lang === 'ar'
              ? 'طي القائمة الجانبية'
              : 'Collapse sidebar'
          }
          title={
            collapsed
              ? lang === 'ar'
                ? 'توسيع القائمة'
                : 'Expand sidebar'
              : lang === 'ar'
              ? 'تصغير القائمة'
              : 'Collapse sidebar'
          }
          className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] border border-[#233847] bg-[#142B3A]/70 text-[#B7CBD9] hover:text-white hover:bg-[#1B4965] hover:border-[#23465D] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]"
        >
          {collapsed ? (
            isRTL ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )
          ) : isRTL ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  );
};

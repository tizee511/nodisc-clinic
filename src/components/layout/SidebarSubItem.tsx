import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { isSidebarItemActive } from '../../config/navigation.config';
import { useLanguage } from '../../context/LanguageContext';
import { SidebarSubItemConfig } from '../../types/navigation.types';

export interface SidebarSubItemProps {
  item: SidebarSubItemConfig;
  moduleColor: string;
  onNavigate?: () => void;
}

export const SidebarSubItem: React.FC<SidebarSubItemProps> = ({
  item,
  moduleColor,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const location = useLocation();
  const active = isSidebarItemActive(item.to, location.pathname, location.search);

  return (
    <div className="relative flex items-center">
      {/* Subtle Horizontal Tree Branch Connector */}
      <span
        aria-hidden="true"
        className="w-3 h-px bg-[#233847] shrink-0 -ms-3 me-1.5"
      />
      <Link
        to={item.to}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 rounded-[8px] text-[12px] font-medium transition-all duration-150 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843] ${
          active
            ? 'bg-[#1B4965] text-white border-[#23465D] shadow-xs font-semibold'
            : 'border-transparent text-[#B7CBD9] hover:bg-[#142B3A] hover:text-white'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full shrink-0 transition-transform"
            style={{
              backgroundColor: active ? '#D4A843' : moduleColor,
              opacity: active ? 1 : 0.72,
            }}
          />
          <span className="truncate">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
        </span>

        {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums shrink-0 ${
              active
                ? 'bg-[#D4A843] text-[#0B1F2B]'
                : 'bg-[#142B3A] text-[#B7CBD9] border border-[#233847]'
            }`}
          >
            {item.badgeCount}
          </span>
        )}
      </Link>
    </div>
  );
};

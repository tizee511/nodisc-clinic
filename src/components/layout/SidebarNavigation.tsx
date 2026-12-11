import React from 'react';
import { Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SidebarModuleGroupConfig, SidebarModuleId } from '../../types/navigation.types';
import { SidebarGroup } from './SidebarGroup';

export interface SidebarNavigationProps {
  groups: SidebarModuleGroupConfig[];
  isExpandedSidebar: boolean;
  isMobileDrawer: boolean;
  openGroupId: SidebarModuleId | null;
  activeGroupId?: SidebarModuleId;
  sidebarQuery: string;
  onSidebarQueryChange: (q: string) => void;
  onGroupClick: (groupId: SidebarModuleId, isMobileDrawer: boolean) => void;
  onNavigate?: () => void;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  groups,
  isExpandedSidebar,
  isMobileDrawer,
  openGroupId,
  activeGroupId,
  sidebarQuery,
  onSidebarQueryChange,
  onGroupClick,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const hasSearch = sidebarQuery.trim().length > 0;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Compact Internal Filter when Expanded */}
      {isExpandedSidebar && (
        <div className="px-3 py-2.5 border-b border-[#233847] shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8199AB] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              type="search"
              value={sidebarQuery}
              onChange={(e) => onSidebarQueryChange(e.target.value)}
              placeholder={lang === 'ar' ? 'تصفية الوحدات...' : 'Filter modules...'}
              aria-label={lang === 'ar' ? 'تصفية القائمة الجانبية' : 'Filter sidebar navigation'}
              className="w-full ps-8 pe-7 py-1.5 rounded-[8px] bg-[#142B3A]/85 border border-[#233847] text-xs text-white placeholder:text-[#8199AB] focus:outline-none focus:border-[#D4A843]/70 transition-colors"
            />
            {hasSearch && (
              <button
                type="button"
                onClick={() => onSidebarQueryChange('')}
                aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear filter'}
                className="absolute top-1/2 -translate-y-1/2 end-2 text-[#8199AB] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Independently Scrollable Module Accordion List */}
      <nav
        aria-label={lang === 'ar' ? 'القائمة الرئيسية للإدارة' : 'Admin Sidebar Navigation'}
        data-sidebar-scroll="true"
        className="flex-1 min-h-0 overflow-y-auto admin-sidebar-scroll overscroll-contain p-2.5 space-y-1.5"
      >
        {groups.length === 0 ? (
          isExpandedSidebar ? (
            <p className="text-[11px] text-[#8199AB] text-center py-6 px-2">
              {lang === 'ar' ? 'لا توجد وحدات مطابقة' : 'No matching modules'}
            </p>
          ) : null
        ) : (
          groups.map((group) => {
            const isOpen = hasSearch ? true : openGroupId === group.id;
            return (
              <SidebarGroup
                key={group.id}
                group={group}
                isExpandedSidebar={isExpandedSidebar}
                isOpen={isOpen}
                isActiveModule={activeGroupId === group.id}
                onGroupToggle={() => onGroupClick(group.id, isMobileDrawer)}
                onNavigate={onNavigate}
              />
            );
          })
        )}
      </nav>
    </div>
  );
};

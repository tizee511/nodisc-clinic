import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SidebarModuleGroupConfig } from '../../types/navigation.types';
import { SidebarSubItem } from './SidebarSubItem';

export interface SidebarGroupProps {
  group: SidebarModuleGroupConfig;
  isExpandedSidebar: boolean;
  isOpen: boolean;
  isActiveModule: boolean;
  onGroupToggle: () => void;
  onNavigate?: () => void;
}

export const SidebarGroup: React.FC<SidebarGroupProps> = ({
  group,
  isExpandedSidebar,
  isOpen,
  isActiveModule,
  onGroupToggle,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [showTooltip, setShowTooltip] = useState(false);

  const Icon = group.icon;
  const totalGroupBadge = group.items.reduce((acc, it) => acc + (it.badgeCount || 0), 0);
  const label = lang === 'ar' ? group.labelAr : group.labelEn;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onGroupToggle}
        onMouseEnter={() => !isExpandedSidebar && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => !isExpandedSidebar && setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        aria-expanded={isExpandedSidebar ? isOpen : undefined}
        aria-label={label}
        data-testid={`sidebar-group-${group.id}`}
        className={`w-full group flex items-center gap-2.5 rounded-[10px] border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843] ${
          isExpandedSidebar ? 'px-2.5 py-2 justify-between' : 'p-2 justify-center'
        } ${
          isActiveModule
            ? isOpen && isExpandedSidebar
              ? 'bg-[#142B3A] border-[#23465D] text-white'
              : 'bg-[#1B4965]/90 border-[#23465D] text-white shadow-xs'
            : isOpen && isExpandedSidebar
            ? 'bg-[#142B3A] border-[#233847] text-white'
            : 'border-transparent text-[#B7CBD9] hover:bg-[#142B3A] hover:text-white'
        }`}
      >
        <span className={`flex items-center gap-2.5 min-w-0 ${!isExpandedSidebar ? 'justify-center' : ''}`}>
          <span
            className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center shrink-0 transition-colors border"
            style={{
              backgroundColor: isActiveModule
                ? `${group.moduleColor}26`
                : 'rgba(20, 43, 58, 0.85)',
              borderColor: isActiveModule
                ? `${group.moduleColor}55`
                : 'rgba(35, 56, 71, 0.9)',
              color: isActiveModule ? group.moduleColor : group.moduleColor,
            }}
          >
            <Icon className="w-4 h-4" />
          </span>

          {isExpandedSidebar && (
            <span className="text-[12.5px] font-semibold truncate text-start">
              {label}
            </span>
          )}
        </span>

        {isExpandedSidebar ? (
          <span className="flex items-center gap-1.5 shrink-0">
            {totalGroupBadge > 0 && !isOpen && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#142B3A] border border-[#233847] text-[10px] font-bold text-[#D4A843] tabular-nums">
                {totalGroupBadge}
              </span>
            )}
            {isActiveModule && !isOpen && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#D4A843]"
                title={lang === 'ar' ? 'القسم النشط' : 'Active module'}
              />
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#8199AB] group-hover:text-white transition-transform duration-200 ${
                isOpen ? 'rotate-0' : '-rotate-90 rtl:rotate-90'
              }`}
            />
          </span>
        ) : (
          (totalGroupBadge > 0 || isActiveModule) && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full ring-2 ring-[#0C1C28]"
              style={{ backgroundColor: isActiveModule ? '#D4A843' : group.moduleColor }}
            />
          )
        )}
      </button>

      {/* Tooltip on hover/focus ONLY in collapsed mode (never a clickable flyout menu) */}
      {!isExpandedSidebar && showTooltip && (
        <div
          role="tooltip"
          className="pointer-events-none hidden lg:flex items-center gap-2 absolute top-1/2 -translate-y-1/2 start-full ms-2.5 z-[75] px-2.5 py-1.5 rounded-lg bg-[#081720] border border-[#23465D] text-white text-xs font-semibold whitespace-nowrap shadow-xl"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: group.moduleColor }}
          />
          <span>{label}</span>
        </div>
      )}

      {/* Tree Branch Sub-Items (Single-open Accordion when sidebar is expanded) */}
      <AnimatePresence initial={false}>
        {isExpandedSidebar && isOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-1 mb-1.5 ms-6 ps-3 border-s border-[#233847] space-y-1">
              {group.items.map((item) => (
                <SidebarSubItem
                  key={item.id}
                  item={item}
                  moduleColor={group.moduleColor}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

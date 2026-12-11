import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';
import { SidebarModuleGroupConfig, SidebarModuleId } from '../../types/navigation.types';
import { SidebarHeader } from './SidebarHeader';
import { SidebarNavigation } from './SidebarNavigation';
import { SidebarFooter } from './SidebarFooter';

export interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
  groups: SidebarModuleGroupConfig[];
  openGroupId: SidebarModuleId | null;
  activeGroupId?: SidebarModuleId;
  sidebarQuery: string;
  onSidebarQueryChange: (q: string) => void;
  onGroupClick: (groupId: SidebarModuleId, isMobileDrawer: boolean) => void;
  userName: string;
  roleLabelAr: string;
  roleLabelEn: string;
  onLogout: () => void;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  open,
  onClose,
  groups,
  openGroupId,
  activeGroupId,
  sidebarQuery,
  onSidebarQueryChange,
  onGroupClick,
  userName,
  roleLabelAr,
  roleLabelEn,
  onLogout,
}) => {
  const { lang, isRTL } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'قائمة التنقل الجانبية' : 'Mobile Navigation Drawer'}
          data-testid="mobile-sidebar-drawer"
        >
          {/* Light translucent dim keeping ~34% of page clearly inspectable while blocking accidental taps */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/15"
          />

          {/* Compact Mobile Edge Drawer (Right in RTL, Left in LTR, ~66% width) */}
          <motion.aside
            initial={prefersReducedMotion ? false : { x: isRTL ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: isRTL ? '100%' : '-100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-[66vw] min-w-[248px] max-w-[300px] h-dvh bg-[#0C1C28] text-[#B7CBD9] border-e border-[#233847] rounded-e-[16px] shadow-[8px_0_28px_-6px_rgba(8,23,32,0.45)] flex flex-col overflow-hidden overscroll-contain select-none"
          >
            <SidebarHeader
              collapsed={false}
              isMobileDrawer={true}
              onToggleCollapse={() => undefined}
              onCloseMobile={onClose}
            />

            <SidebarNavigation
              groups={groups}
              isExpandedSidebar={true}
              isMobileDrawer={true}
              openGroupId={openGroupId}
              activeGroupId={activeGroupId}
              sidebarQuery={sidebarQuery}
              onSidebarQueryChange={onSidebarQueryChange}
              onGroupClick={onGroupClick}
              onNavigate={onClose}
            />

            <SidebarFooter
              userName={userName}
              roleLabelAr={roleLabelAr}
              roleLabelEn={roleLabelEn}
              isExpandedSidebar={true}
              onSwitchRoleClick={onClose}
              onLogout={() => {
                onClose();
                onLogout();
              }}
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

import React from 'react';
import { SidebarModuleGroupConfig, SidebarModuleId } from '../../types/navigation.types';
import { SidebarHeader } from './SidebarHeader';
import { SidebarNavigation } from './SidebarNavigation';
import { SidebarFooter } from './SidebarFooter';

export interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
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

export const AppSidebar: React.FC<AppSidebarProps> = ({
  collapsed,
  onToggleCollapse,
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
  return (
    <aside
      data-testid="desktop-sidebar"
      data-collapsed={collapsed ? 'true' : 'false'}
      className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-dvh bg-[#0C1C28] text-[#B7CBD9] border-e border-[#233847] rounded-e-[16px] shadow-[2px_0_14px_-4px_rgba(8,23,32,0.22)] select-none transition-[width] duration-200 ease-out overflow-x-clip z-20 ${
        collapsed ? 'w-[76px]' : 'w-[272px]'
      }`}
    >
      <SidebarHeader
        collapsed={collapsed}
        isMobileDrawer={false}
        onToggleCollapse={onToggleCollapse}
        onCloseMobile={() => undefined}
      />

      <SidebarNavigation
        groups={groups}
        isExpandedSidebar={!collapsed}
        isMobileDrawer={false}
        openGroupId={openGroupId}
        activeGroupId={activeGroupId}
        sidebarQuery={sidebarQuery}
        onSidebarQueryChange={onSidebarQueryChange}
        onGroupClick={onGroupClick}
      />

      <SidebarFooter
        userName={userName}
        roleLabelAr={roleLabelAr}
        roleLabelEn={roleLabelEn}
        isExpandedSidebar={!collapsed}
        onLogout={onLogout}
      />
    </aside>
  );
};

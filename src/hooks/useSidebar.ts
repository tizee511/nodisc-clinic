import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSidebarItemActive } from '../config/navigation.config';
import { SidebarModuleGroupConfig, SidebarModuleId } from '../types/navigation.types';

const SIDEBAR_COLLAPSE_KEY = 'nodisc_admin_sidebar_collapsed_v1';

function readInitialCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
    if (saved === '1') return true;
    if (saved === '0') return false;
    // Smart Tablet Auto-Collapse when space is tight (lg..1200px) and no saved override exists
    return window.innerWidth >= 1024 && window.innerWidth < 1200;
  } catch {
    return false;
  }
}

export function useSidebar(
  groups: SidebarModuleGroupConfig[],
  pathname: string,
  search: string
) {
  const [collapsed, setCollapsed] = useState<boolean>(readInitialCollapsed);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  // Single-open Accordion: ALL groups closed by default on initial render
  const [openGroupId, setOpenGroupId] = useState<SidebarModuleId | null>(null);
  const [sidebarQuery, setSidebarQuery] = useState<string>('');

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  }, [collapsed]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  // Active group derived strictly from current URL path & query
  const activeGroup = useMemo(
    () =>
      groups.find((group) =>
        group.items.some((item) => isSidebarItemActive(item.to, pathname, search))
      ),
    [groups, pathname, search]
  );

  // Filtered groups when searching inside sidebar
  const filteredGroups = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => {
        const groupMatch =
          group.labelAr.toLowerCase().includes(q) ||
          group.labelEn.toLowerCase().includes(q);
        if (groupMatch) return group;
        return {
          ...group,
          items: group.items.filter(
            (item) =>
              item.labelAr.toLowerCase().includes(q) ||
              item.labelEn.toLowerCase().includes(q)
          ),
        };
      })
      .filter((group) => group.items.length > 0);
  }, [groups, sidebarQuery]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  /**
   * Clicking a module group:
   * - If desktop sidebar is collapsed -> expands sidebar AND opens that module cleanly inside sidebar (no flyouts!).
   * - If expanded -> toggles Accordion single-open state.
   */
  const handleGroupClick = useCallback(
    (groupId: SidebarModuleId, isMobileDrawer: boolean) => {
      if (collapsed && !isMobileDrawer) {
        setCollapsed(false);
        setOpenGroupId(groupId);
        return;
      }
      setOpenGroupId((prev) => (prev === groupId ? null : groupId));
    },
    [collapsed]
  );

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return {
    collapsed,
    setCollapsed,
    toggleCollapsed,
    mobileOpen,
    openMobile,
    closeMobile,
    openGroupId,
    setOpenGroupId,
    handleGroupClick,
    sidebarQuery,
    setSidebarQuery,
    activeGroup,
    filteredGroups,
  };
}

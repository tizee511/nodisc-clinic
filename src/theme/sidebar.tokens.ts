import { moduleSemanticColors, sidebarPalette } from './tokens';

export const SIDEBAR_TOKENS = {
  palette: sidebarPalette,
  modules: moduleSemanticColors,
  dimensions: {
    expandedWidthPx: 272,
    collapsedWidthPx: 76,
    mobileWidthClass: 'w-[66vw] min-w-[248px] max-w-[300px]',
  },
  radii: {
    shell: '16px',
    group: '10px',
    subItem: '8px',
    icon: '8px',
  },
  timing: {
    collapseMs: 210,
    accordionMs: 200,
    drawerMs: 220,
  },
  spacing: {
    padding: '12px',
    gap: '12px',
  },
} as const;

/**
 * NODISC Clinic Centralized Design System Tokens
 * Single source of truth for JavaScript/TypeScript modules, charts, and theme-aware UI.
 */

export const brandColors = {
  primary: '#1B4965',
  primaryDark: '#143344',
  primaryDeep: '#0B1F2B',
  secondary: '#5FA8D3',
  secondaryLight: '#97CDE9',
  gold: '#D4A843',
  goldLight: '#E0C279',
  goldDark: '#9B7125',
  lightBg: '#F8FAFC',
  darkBg: '#0F172A',
  darkSurface: '#1E293B',
  darkElevated: '#243449',
} as const;

export const sidebarPalette = {
  bg: '#0C1C28',
  bgDeep: '#0B1F2B',
  footerBg: '#081720',
  hoverBg: '#142B3A',
  activeBg: '#1B4965',
  activeBorder: '#23465D',
  textPrimary: '#F8FAFC',
  textSecondary: '#B7CBD9',
  textMuted: '#8199AB',
  divider: '#233847',
  treeLine: 'rgba(183, 203, 217, 0.22)',
  goldAccent: '#D4A843',
  brandTeal: '#006464',
  brandGreen: '#6CBE45',
} as const;

export const moduleSemanticColors = {
  executive: { id: 'executive', color: '#D4A843', lightText: '#9B7125', softBg: 'rgba(212, 168, 67, 0.14)' },
  clinic: { id: 'clinic', color: '#60A5FA', lightText: '#1D4ED8', softBg: 'rgba(96, 165, 250, 0.14)' },
  patients: { id: 'patients', color: '#A5B4FC', lightText: '#4338CA', softBg: 'rgba(165, 180, 252, 0.14)' },
  bookings: { id: 'bookings', color: '#38BDF8', lightText: '#0369A1', softBg: 'rgba(56, 189, 248, 0.14)' },
  clinicalUnits: { id: 'clinicalUnits', color: '#2DD4BF', lightText: '#0F766E', softBg: 'rgba(45, 212, 191, 0.14)' },
  pharmacy: { id: 'pharmacy', color: '#86EFAC', lightText: '#15803D', softBg: 'rgba(134, 239, 172, 0.14)' },
  store: { id: 'store', color: '#C4B5FD', lightText: '#6D28D9', softBg: 'rgba(196, 181, 253, 0.14)' },
  inventory: { id: 'inventory', color: '#FDBA74', lightText: '#C2410C', softBg: 'rgba(253, 186, 116, 0.14)' },
  finance: { id: 'finance', color: '#F5D078', lightText: '#A16207', softBg: 'rgba(245, 208, 120, 0.14)' },
  website: { id: 'website', color: '#67E8F9', lightText: '#0E7490', softBg: 'rgba(103, 232, 249, 0.14)' },
  support: { id: 'support', color: '#FDA4AF', lightText: '#BE123C', softBg: 'rgba(253, 164, 175, 0.14)' },
  reports: { id: 'reports', color: '#C4B5FD', lightText: '#6D28D9', softBg: 'rgba(196, 181, 253, 0.14)' },
  system: { id: 'system', color: '#CBD5E1', lightText: '#475569', softBg: 'rgba(203, 213, 225, 0.14)' },
} as const;

export const semanticColors = {
  light: {
    canvas: '#F8FAFC',
    surface: '#FFFFFF',
    elevated: '#F0F7FB',
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    hoverBg: '#F0F7FB',
    activeBg: '#E0F0F7',
    disabledBg: '#F1F5F9',
    disabledText: '#94A3B8',
    focusRing: '#5FA8D3',
    navBg: 'rgba(255, 255, 255, 0.96)',
    success: '#059669',
    warning: '#D97706',
    error: '#DC2626',
    info: '#0284C7',
  },
  dark: {
    canvas: '#0F172A',
    surface: '#1E293B',
    elevated: '#243449',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    border: '#334155',
    borderStrong: '#475569',
    hoverBg: 'rgba(95, 168, 211, 0.14)',
    activeBg: 'rgba(95, 168, 211, 0.24)',
    disabledBg: '#1E293B',
    disabledText: '#64748B',
    focusRing: '#97CDE9',
    navBg: 'rgba(11, 31, 43, 0.94)',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#5FA8D3',
  },
} as const;

export interface DepartmentAccentTheme {
  primary: string;
  accent: string;
  gold: string;
  /** High-contrast foreground text color suitable for Light Mode surfaces */
  lightText: string;
  /** Soft background tint for Light Mode */
  lightTint: string;
  /** Soft border color for Light Mode */
  lightBorder: string;
  /** High-contrast foreground text color suitable for Dark Mode surfaces (#0F172A / #1E293B) */
  darkText: string;
  /** Soft background tint for Dark Mode */
  darkTint: string;
  /** Soft border color for Dark Mode */
  darkBorder: string;
  /** Prebuilt badge classes preserving compatibility */
  badgeLight: string;
  badgeDark: string;
}

export const departmentAccents: Record<string, DepartmentAccentTheme> = {
  neurosurgery: {
    primary: '#1B4965',
    accent: '#5FA8D3',
    gold: '#D4A843',
    lightText: '#1B4965',
    lightTint: '#F0F7FB',
    lightBorder: 'rgba(27, 73, 101, 0.22)',
    darkText: '#93C5FD',
    darkTint: 'rgba(27, 73, 101, 0.28)',
    darkBorder: 'rgba(95, 168, 211, 0.35)',
    badgeLight: 'bg-[#F0F7FB] text-[#1B4965] border-[#1B4965]/20',
    badgeDark: 'dark:bg-[#143344] dark:text-[#97CDE9] dark:border-[#5FA8D3]/30',
  },
  pain: {
    primary: '#115E59',
    accent: '#2DD4BF',
    gold: '#D4A843',
    lightText: '#115E59',
    lightTint: '#F0FDFA',
    lightBorder: 'rgba(17, 94, 89, 0.24)',
    darkText: '#5EEAD4',
    darkTint: 'rgba(17, 94, 89, 0.28)',
    darkBorder: 'rgba(45, 212, 191, 0.35)',
    badgeLight: 'bg-teal-50 text-[#115E59] border-[#115E59]/25',
    badgeDark: 'dark:bg-teal-950/60 dark:text-[#5EEAD4] dark:border-[#2DD4BF]/35',
  },
  rehabilitation: {
    primary: '#166534',
    accent: '#86EFAC',
    gold: '#D4A843',
    lightText: '#166534',
    lightTint: '#F0FDF4',
    lightBorder: 'rgba(22, 101, 52, 0.24)',
    darkText: '#86EFAC',
    darkTint: 'rgba(22, 101, 52, 0.28)',
    darkBorder: 'rgba(134, 239, 172, 0.35)',
    badgeLight: 'bg-emerald-50 text-[#166534] border-[#166534]/25',
    badgeDark: 'dark:bg-emerald-950/50 dark:text-[#86EFAC] dark:border-[#86EFAC]/35',
  },
  pharmacy: {
    primary: '#1D4ED8',
    accent: '#93C5FD',
    gold: '#D4A843',
    lightText: '#1E40AF',
    lightTint: '#EFF6FF',
    lightBorder: 'rgba(29, 78, 216, 0.24)',
    darkText: '#93C5FD',
    darkTint: 'rgba(29, 78, 216, 0.26)',
    darkBorder: 'rgba(147, 197, 253, 0.35)',
    badgeLight: 'bg-blue-50 text-[#1E40AF] border-blue-200',
    badgeDark: 'dark:bg-blue-950/50 dark:text-[#93C5FD] dark:border-[#93C5FD]/35',
  },
};

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const int = parseInt(clean, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.2;
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Resolves WCAG AA calibrated accent tokens for built-in or newly added custom departments.
 */
export function resolveDepartmentAccent(
  deptId: string,
  customTheme?: { primary: string; accent: string; gold?: string }
): DepartmentAccentTheme {
  const preset = departmentAccents[deptId];
  if (!customTheme) {
    return preset || departmentAccents.neurosurgery;
  }

  const primary = customTheme.primary || preset?.primary || brandColors.primary;
  const accent = customTheme.accent || preset?.accent || brandColors.secondary;
  const gold = customTheme.gold || preset?.gold || brandColors.gold;

  // Ensure Light Mode foreground >= 4.5:1 against #FFFFFF / #F8FAFC
  const lightText =
    getContrastRatio(primary, '#FFFFFF') >= 4.5
      ? primary
      : preset?.lightText || brandColors.primary;

  // Ensure Dark Mode foreground >= 4.5:1 against #0F172A / #1E293B
  const darkText =
    getContrastRatio(accent, '#1E293B') >= 4.5
      ? accent
      : preset?.darkText || '#93C5FD';

  const primaryRgb = hexToRgb(primary) || { r: 27, g: 73, b: 101 };
  const accentRgb = hexToRgb(accent) || { r: 95, g: 168, b: 211 };

  return {
    primary,
    accent,
    gold,
    lightText,
    lightTint: `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.07)`,
    lightBorder: `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.22)`,
    darkText,
    darkTint: `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.28)`,
    darkBorder: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.36)`,
    badgeLight: preset?.badgeLight || 'bg-slate-50 text-[#1B4965] border-slate-200',
    badgeDark: preset?.badgeDark || 'dark:bg-slate-800 dark:text-[#97CDE9] dark:border-slate-700',
  };
}

export const spacingScale = {
  xs: '0.25rem', // 4px
  sm: '0.5rem', // 8px
  md: '1rem', // 16px
  lg: '1.5rem', // 24px
  xl: '2rem', // 32px
  '2xl': '3rem', // 48px
  '3xl': '4rem', // 64px
  sectionY: '4rem',
} as const;

export const radiusScale = {
  sm: '0.5rem', // 8px
  md: '0.75rem', // 12px
  lg: '1rem', // 16px
  xl: '1.25rem', // 20px
  '2xl': '1.5rem', // 24px
  full: '9999px',
} as const;

export const shadowScale = {
  sm: '0 1px 2px 0 rgba(11, 31, 43, 0.05)',
  md: '0 4px 12px -2px rgba(27, 73, 101, 0.08)',
  lg: '0 14px 32px -8px rgba(11, 31, 43, 0.14)',
  glow: '0 8px 24px -4px rgba(95, 168, 211, 0.28)',
} as const;

export const typographyScale = {
  h1: 'clamp(1.75rem, 3.2vw, 2.75rem)',
  h2: 'clamp(1.375rem, 2.4vw, 2.125rem)',
  h3: 'clamp(1.125rem, 1.6vw, 1.375rem)',
  body: '1rem',
  small: '0.875rem',
  caption: '0.75rem',
} as const;

export const containerWidths = {
  narrow: '48rem',
  standard: '80rem', // max-w-7xl
  admin: '90rem', // 1440px
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
} as const;

export const iconSizes = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const animationDurations = {
  fast: 150,
  base: 220,
  slow: 360,
  heroSlideMs: 6500,
} as const;

export const zIndexLayers = {
  base: 1,
  stickyHeader: 40,
  dropdown: 45,
  drawer: 50,
  modal: 60,
  toast: 70,
} as const;

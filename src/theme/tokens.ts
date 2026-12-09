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

export const departmentAccents = {
  neurosurgery: {
    primary: '#1B4965',
    accent: '#5FA8D3',
    badgeLight: 'bg-[#F0F7FB] text-[#1B4965] border-[#1B4965]/20',
    badgeDark: 'dark:bg-[#143344] dark:text-[#97CDE9] dark:border-[#5FA8D3]/30',
  },
  pain: {
    primary: '#143344',
    accent: '#D4A843',
    badgeLight: 'bg-[#FBF8EE] text-[#9B7125] border-[#D4A843]/30',
    badgeDark: 'dark:bg-[#1B4965]/30 dark:text-[#E0C279] dark:border-[#D4A843]/35',
  },
  rehabilitation: {
    primary: '#1B6B9C',
    accent: '#059669',
    badgeLight: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    badgeDark: 'dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/40',
  },
  pharmacy: {
    primary: '#1B4965',
    accent: '#4392C3',
    badgeLight: 'bg-sky-50 text-[#1B4965] border-sky-200',
    badgeDark: 'dark:bg-[#143344] dark:text-[#97CDE9] dark:border-[#5FA8D3]/30',
  },
} as const;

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

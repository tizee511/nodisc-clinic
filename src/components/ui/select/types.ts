import React from 'react';

export interface SelectOptionData<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  subtitle?: string;
  badge?: string;
  accentColor?: string;
  avatarUrl?: string | null;
  icon?: React.ReactNode;
  disabled?: boolean;
  keywords?: string[];
  group?: string;
}

export interface SelectGroupData<T extends string = string> {
  label: string;
  options: SelectOptionData<T>[];
}

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectVariant = 'clinic' | 'store';

export interface BaseSelectProps<T extends string = string> {
  id?: string;
  name?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  value: T;
  onChange: (value: T) => void;
  options?: SelectOptionData<T>[];
  groups?: SelectGroupData<T>[];
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  emptyText?: string;
  loadingText?: string;
  size?: SelectSize;
  variant?: SelectVariant;
  dir?: 'rtl' | 'ltr' | 'auto';
  className?: string;
  triggerClassName?: string;
  ariaLabel?: string;
  renderOption?: (option: SelectOptionData<T>, state: { selected: boolean; query?: string }) => React.ReactNode;
  renderValue?: (option: SelectOptionData<T> | undefined) => React.ReactNode;
  mobileBottomSheet?: boolean;
  dataTestId?: string;
}

export const EMPTY_SELECT_SENTINEL = '__NODISC_EMPTY_OPTION__';

export function useResolvedDir(explicitDir?: 'rtl' | 'ltr' | 'auto'): 'rtl' | 'ltr' {
  if (explicitDir === 'rtl' || explicitDir === 'ltr') return explicitDir;
  if (typeof document !== 'undefined') {
    return document.documentElement.dir === 'ltr' ? 'ltr' : 'rtl';
  }
  return 'rtl';
}

export function useIsMobileViewport(breakpointPx = 767): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(`(max-width: ${breakpointPx}px)`).matches;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(`(max-width: ${breakpointPx}px)`);
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [breakpointPx]);

  return isMobile;
}

export const SELECT_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-xs',
  md: 'min-h-[44px] px-3.5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-4 py-3 text-sm',
};

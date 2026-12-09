import { useMemo } from 'react';
import { Activity, Brain, HeartPulse, Pill, Stethoscope, type LucideIcon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { resolveDepartmentAccent } from '../theme/tokens';
import { Department } from '../types/clinic';

export interface ResolvedDepartmentVisualTheme {
  primary: string;
  accent: string;
  gold: string;
  foregroundText: string;
  tintBg: string;
  tintBorder: string;
  heroGradient: string;
  IconComponent: LucideIcon;
  badgeClasses: string;
}

const DEPT_ICONS: Record<string, LucideIcon> = {
  neurosurgery: Brain,
  pain: HeartPulse,
  rehabilitation: Activity,
  pharmacy: Pill,
};

export function getDepartmentIcon(dept?: Pick<Department, 'id' | 'isPharmacy'> | null): LucideIcon {
  if (!dept) return Stethoscope;
  if (dept.isPharmacy) return Pill;
  return DEPT_ICONS[dept.id] || Stethoscope;
}

export function useDepartmentTheme(
  dept?: Pick<Department, 'id' | 'theme' | 'isPharmacy'> | null
): ResolvedDepartmentVisualTheme {
  const { isDark } = useTheme();

  return useMemo(() => {
    const id = dept?.id || 'neurosurgery';
    const tokens = resolveDepartmentAccent(id, dept?.theme);
    const IconComponent = getDepartmentIcon(dept);

    return {
      primary: tokens.primary,
      accent: tokens.accent,
      gold: tokens.gold,
      foregroundText: isDark ? tokens.darkText : tokens.lightText,
      tintBg: isDark ? tokens.darkTint : tokens.lightTint,
      tintBorder: isDark ? tokens.darkBorder : tokens.lightBorder,
      heroGradient: `linear-gradient(135deg, ${tokens.primary} 0%, #0B1F2B 100%)`,
      IconComponent,
      badgeClasses: `${tokens.badgeLight} ${tokens.badgeDark}`,
    };
  }, [dept, isDark]);
}

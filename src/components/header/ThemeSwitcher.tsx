import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ThemePreference, useTheme } from '../../context/ThemeContext';

export const ThemeSwitcher: React.FC = () => {
  const { t } = useLanguage();
  const { preference, isDark, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const themeOptions: {
    value: ThemePreference;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ];

  const ActiveThemeIcon = preference === 'system' ? Monitor : isDark ? Moon : Sun;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={t('theme.label')}
        title={t('theme.label')}
        className="min-w-[40px] min-h-[40px] px-2 py-1.5 rounded-lg text-slate-100 hover:text-[#E0C279] hover:bg-white/10 transition-colors inline-flex items-center justify-center gap-1.5"
      >
        <ActiveThemeIcon
          className={`w-4.5 h-4.5 ${isDark ? 'text-[#E0C279]' : 'text-[#97CDE9]'}`}
        />
        <span className="hidden xl:inline text-[11px] font-bold whitespace-nowrap">
          {t(`theme.${preference}`)}
        </span>
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute top-full end-0 mt-2 w-40 bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-1.5 z-50 space-y-0.5 text-xs"
        >
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = preference === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(opt.value);
                  setMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg font-medium transition-colors ${
                  active
                    ? 'bg-[#1B4965] text-white dark:bg-[#5FA8D3] dark:text-[#0B1F2B] font-bold'
                    : 'text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

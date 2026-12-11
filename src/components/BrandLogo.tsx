import React from 'react';
import clinicLogoImg from '../assets/images/nodisc_logo_transparent.webp';
import storeLogoImg from '../assets/images/nodisc_store_logo_1795875752599.jpg';
import { useLanguage } from '../context/LanguageContext';

export interface BrandLogoProps {
  variant?: 'clinic' | 'store';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  showSubtitle?: boolean;
  compact?: boolean;
  iconOnly?: boolean;
  subtitleOverride?: string;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; title: string; subtitle: string }> = {
  sm: {
    box: 'h-8 w-8 rounded-lg',
    title: 'text-sm',
    subtitle: 'text-[10px]',
  },
  md: {
    box: 'h-9 w-9 sm:h-10 sm:w-10 rounded-xl',
    title: 'text-sm sm:text-lg',
    subtitle: 'text-[10px] sm:text-[11px]',
  },
  lg: {
    box: 'h-12 w-12 sm:h-14 sm:w-14 rounded-2xl',
    title: 'text-lg sm:text-xl',
    subtitle: 'text-xs',
  },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'clinic',
  size = 'md',
  tone = 'light',
  showSubtitle = true,
  compact = false,
  iconOnly = false,
  subtitleOverride,
  className = '',
}) => {
  const { lang, localizedConfig } = useLanguage();
  const [imgError, setImgError] = React.useState(false);

  const isDark = tone === 'dark';
  const showSub = showSubtitle && !compact;
  const sz = SIZE_CLASSES[size];

  const isStore = variant === 'store';
  const imgSrc = isStore ? storeLogoImg : localizedConfig.brand.logoUrl || clinicLogoImg;

  const title = isStore
    ? lang === 'ar'
      ? 'متجر نوديسك'
      : 'NODISC Store'
    : localizedConfig.brand.nameAr;

  const subtitle =
    subtitleOverride ||
    (isStore
      ? lang === 'ar'
        ? 'صيدلية نوديسك'
        : 'NODISC Pharmacy'
      : localizedConfig.brand.nameEn);

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 group ${className}`}>
      <span
        className={`${sz.box} inline-flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 ${
          isStore
            ? isDark
              ? 'bg-white ring-1 ring-[#9CE5CC]/70 shadow-[0_2px_12px_-2px_rgba(56,189,248,0.3)]'
              : 'bg-white ring-1 ring-slate-200/90 shadow-xs'
            : isDark
            ? 'p-1 bg-white/10 border border-[#D4A843]/40 shadow-xs'
            : 'p-1 bg-[#F0F7FB] dark:bg-[#143344] border border-[#1B4965]/15 dark:border-[#5FA8D3]/30'
        }`}
      >
        {!imgError && imgSrc ? (
          <img
            src={imgSrc}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={
              isStore
                ? 'w-full h-full object-cover scale-[1.03]'
                : 'w-full h-full object-contain drop-shadow-xs'
            }
          />
        ) : (
          <svg
            viewBox="0 0 24 24"
            className={`w-5 h-5 ${isDark ? 'text-[#E0C279]' : 'text-[#1B4965] dark:text-[#97CDE9]'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M12 3v18M7 7.5c2.5-1.5 7.5-1.5 10 0M7 12c2.5-1.5 7.5-1.5 10 0M7 16.5c2.5-1.5 7.5-1.5 10 0" />
          </svg>
        )}
      </span>

      {!iconOnly && (
        <span className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-display font-bold ${sz.title} truncate ${
              isDark ? 'text-white' : 'text-[#1E293B] dark:text-[#F8FAFC]'
            }`}
          >
            {title}
          </span>
          {showSub && (
            <span
              className={`hidden min-[360px]:block ${sz.subtitle} font-semibold truncate ${
                isStore
                  ? isDark
                    ? 'text-[#97CDE9]'
                    : 'text-[#1B4965] dark:text-[#97CDE9]'
                  : isDark
                  ? 'text-[#E0C279]'
                  : 'text-[#1B4965] dark:text-[#97CDE9]'
              }`}
              dir={subtitleOverride ? undefined : isStore ? undefined : 'ltr'}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

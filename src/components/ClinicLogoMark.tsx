import React from 'react';
import { Stethoscope } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const ClinicLogoMark: React.FC<{ compact?: boolean; tone?: 'light' | 'dark' }> = ({
  compact = false,
  tone = 'light',
}) => {
  const { localizedConfig } = useLanguage();
  const isDark = tone === 'dark';

  if (localizedConfig.brand.logoUrl) {
    return (
      <span className="inline-flex items-center gap-2.5 min-w-0">
        <span
          className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl p-1 flex items-center justify-center shrink-0 transition-colors ${
            isDark
              ? 'bg-white/10 border border-[#D4A843]/40 shadow-xs'
              : 'bg-[#F0F7FB] dark:bg-[#143344] border border-[#1B4965]/15 dark:border-[#5FA8D3]/30'
          }`}
        >
          <img
            src={localizedConfig.brand.logoUrl}
            alt={localizedConfig.brand.nameAr}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain drop-shadow-xs"
          />
        </span>
        <span className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-display font-bold text-sm sm:text-lg truncate ${
              isDark ? 'text-white' : 'text-[#1E293B] dark:text-[#F8FAFC]'
            }`}
          >
            {localizedConfig.brand.nameAr}
          </span>
          {!compact && (
            <span
              className={`hidden min-[360px]:block text-[10px] sm:text-[11px] font-semibold truncate ${
                isDark ? 'text-[#E0C279]' : 'text-[#1B4965] dark:text-[#97CDE9]'
              }`}
              dir="ltr"
            >
              {localizedConfig.brand.nameEn}
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
      <span
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          isDark
            ? 'bg-white/15 border border-[#D4A843]/40 text-[#E0C279]'
            : 'bg-[#1B4965] text-white'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v18M7 7.5c2.5-1.5 7.5-1.5 10 0M7 12c2.5-1.5 7.5-1.5 10 0M7 16.5c2.5-1.5 7.5-1.5 10 0" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight min-w-0">
        <span
          className={`font-display font-bold text-sm sm:text-lg truncate ${
            isDark ? 'text-white' : 'text-[#1E293B] dark:text-[#F8FAFC]'
          }`}
        >
          {localizedConfig.brand.nameAr}
        </span>
        {!compact && (
          <span
            className={`hidden min-[360px]:block text-[10px] sm:text-[11px] font-semibold truncate ${
              isDark ? 'text-[#97CDE9]' : 'text-[#1B4965] dark:text-[#97CDE9]'
            }`}
            dir="ltr"
          >
            {localizedConfig.brand.nameEn}
          </span>
        )}
      </span>
    </span>
  );
};

interface DoctorPortraitFrameProps {
  imageUrl: string | null;
  name: string;
  placeholderNote: string;
  size?: 'md' | 'lg';
}

export const DoctorPortraitFrame: React.FC<DoctorPortraitFrameProps> = ({
  imageUrl,
  name,
  placeholderNote,
  size = 'md',
}) => {
  const { lang } = useLanguage();
  const [imgError, setImgError] = React.useState(false);
  const dimensions = size === 'lg' ? 'w-full aspect-[3/4] max-w-sm' : 'w-full aspect-[4/4]';

  if (imageUrl && !imgError) {
    return (
      <div
        className={`${dimensions} rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#143344]`}
      >
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dimensions} rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-gradient-to-b from-[#F0F7FB] to-[#E2E8F0]/50 dark:from-[#143344] dark:to-[#0B1F2B] flex flex-col items-center justify-center p-6 text-center`}
    >
      <div className="w-20 h-20 rounded-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#1B4965] dark:text-[#97CDE9] mb-3 shadow-xs">
        <Stethoscope className="w-9 h-9" strokeWidth={1.5} />
      </div>
      <p className="font-display font-bold text-[#1E293B] dark:text-[#F8FAFC] text-base">{name}</p>
      <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] mt-1.5 max-w-[26ch] leading-relaxed">
        {placeholderNote}
      </p>
      <span className="mt-3 text-[11px] text-[#1B4965] dark:text-[#D4A843] font-medium">
        {lang === 'ar' ? 'صورة الاستشاري' : 'Consultant Portrait'}
      </span>
    </div>
  );
};

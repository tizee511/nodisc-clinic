import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const ClinicLoadingScreen: React.FC<{ message?: string }> = ({ message }) => {
  const { lang, localizedConfig } = useLanguage();

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-5 px-4 py-16 bg-[#F8FAFC] dark:bg-[#0F172A] text-center"
    >
      <div className="relative w-20 h-20 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] shadow-md flex items-center justify-center p-3">
        <img
          src={localizedConfig.brand.logoUrl || '/favicon.png'}
          alt={localizedConfig.brand.nameAr}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
        <span
          aria-hidden="true"
          className="absolute -inset-1 rounded-[18px] border-2 border-[#D4A843]/40 animate-pulse pointer-events-none"
        />
      </div>
      <div className="space-y-1">
        <p className="font-display font-bold text-base text-[#1B4965] dark:text-[#F8FAFC]">
          {localizedConfig.brand.nameAr}
        </p>
        <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
          {message || (lang === 'ar' ? 'جاري تحميل المحتوى الطبي...' : 'Loading medical content...')}
        </p>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Megaphone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const ClinicAnnouncementBar: React.FC = () => {
  const { lang } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-[#0B1F2B] text-[#F8FAFC] border-b border-[#5FA8D3]/20 text-xs overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#D4A843]/45 to-transparent"
      />
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1B4965] border border-[#D4A843]/40 text-[#E0C279] font-bold shrink-0">
            <Megaphone className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تنويه العيادة' : 'Clinic Notice'}</span>
          </span>
          <span
            className="sm:hidden w-6 h-6 rounded-md bg-[#1B4965] border border-[#D4A843]/35 inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#E0C279]" />
          </span>
          <p className="text-[11px] sm:text-xs text-[#CBD5E1] line-clamp-1 sm:line-clamp-none leading-snug">
            {lang === 'ar'
              ? 'عيادة د. محمد عبدالله الجرباني — مركز ابن سيناء الطبي بصنعاء (الفترتان الصباحية والمسائية) · يُفضل الحجز المسبق.'
              : 'Dr. Mohammed Al-Jurbani at Ibn Sina Medical Center, Sana’a (Morning & Evening) · Advance booking recommended.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to="/book"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-md bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-colors"
          >
            <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>{lang === 'ar' ? 'حجز موعد' : 'Book'}</span>
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={lang === 'ar' ? 'إغلاق التنويه' : 'Dismiss notice'}
            className="w-7 h-7 rounded-md inline-flex items-center justify-center bg-white/10 hover:bg-white/20 text-[#97CDE9] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

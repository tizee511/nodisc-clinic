import React from 'react';
import { Stethoscope } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

export const ClinicLogoMark: React.FC<{ compact?: boolean; tone?: 'light' | 'dark' }> = ({
  compact = false,
  tone = 'light',
}) => {
  return <BrandLogo variant="clinic" size="md" tone={tone} compact={compact} />;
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

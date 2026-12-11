import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface AnimatedSectionHeadingProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  viewAllTo?: string;
  viewAllLabel?: string;
  className?: string;
}

export const AnimatedSectionHeading: React.FC<AnimatedSectionHeadingProps> = ({
  title,
  subtitle,
  eyebrow,
  viewAllTo,
  viewAllLabel,
  className = '',
}) => {
  const { isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className={`w-full space-y-2 ${className}`}>
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <div dir="ltr" aria-hidden="true" className="nodsec-heading-line-right relative hidden sm:flex flex-1 items-center">
          <span className="nodsec-heading-diamond mr-1.5 h-2.5 w-2.5 shrink-0 rounded-[2px] bg-gradient-to-br from-[#6CBE45] to-[#006464]" />
          <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-gradient-to-r from-[#6CBE45] via-[#006464]/55 to-transparent">
            <span className="nodsec-heading-beam-left absolute inset-y-0 left-0 w-24 rounded-full bg-gradient-to-r from-transparent via-[#ACEC98] to-white/90" />
          </div>
        </div>

        <div className="text-center max-w-2xl px-2">
          {eyebrow && (
            <span className="block text-[11px] font-extrabold tracking-wider text-[#6CBE45] uppercase mb-1">
              {eyebrow}
            </span>
          )}
          <h2 className="font-display text-xl sm:text-2xl lg:text-[28px] font-black text-[#292933] dark:text-[#F8FAFC] leading-tight">
            {title}
          </h2>
        </div>

        <div dir="ltr" aria-hidden="true" className="nodsec-heading-line-left relative hidden sm:flex flex-1 items-center">
          <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-gradient-to-l from-[#6CBE45] via-[#006464]/55 to-transparent">
            <span className="nodsec-heading-beam-right absolute inset-y-0 right-0 w-24 rounded-full bg-gradient-to-l from-transparent via-[#ACEC98] to-white/90" />
          </div>
          <span className="nodsec-heading-diamond ml-1.5 h-2.5 w-2.5 shrink-0 rounded-[2px] bg-gradient-to-br from-[#6CBE45] to-[#006464]" />
        </div>
      </div>

      {(subtitle || viewAllTo) && (
        <div className="flex flex-wrap items-center justify-center gap-3 text-center">
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#667085] dark:text-[#CBD5E1] max-w-2xl">
              {subtitle}
            </p>
          )}
          {viewAllTo && viewAllLabel && (
            <Link
              to={viewAllTo}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98] hover:text-[#6CBE45] transition-colors whitespace-nowrap"
            >
              <span>{viewAllLabel}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[]; lightText?: boolean }> = ({
  items,
  lightText = false,
}) => {
  const { isRTL, t } = useLanguage();
  const Separator = isRTL ? ChevronLeft : ChevronRight;

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm ${
          lightText ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <li>
          <Link
            to="/"
            className={`transition-colors ${
              lightText
                ? 'hover:text-[#E0C279]'
                : 'hover:text-[#1B4965] dark:hover:text-[#97CDE9]'
            }`}
          >
            {t('nav.home')}
          </Link>
        </li>
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            <li
              aria-hidden="true"
              className={lightText ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'}
            >
              <Separator className="w-3.5 h-3.5" />
            </li>
            <li>
              {item.to ? (
                <Link
                  to={item.to}
                  className={`transition-colors ${
                    lightText
                      ? 'hover:text-[#E0C279]'
                      : 'hover:text-[#1B4965] dark:hover:text-[#97CDE9]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={`font-medium ${
                    lightText ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                  }`}
                  aria-current="page"
                >
                  {item.label}
                </span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};

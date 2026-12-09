import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Pause, Play, Sparkles, Tag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useReducedMotionPref } from '../hooks/useCarouselSwipe';

export interface TickerItem {
  id: string;
  text: string;
  to: string;
  badge?: string;
}

interface AnnouncementTickerProps {
  items: TickerItem[];
  variant: 'clinic' | 'store';
  ariaLabel: string;
}

export const AnnouncementTicker: React.FC<AnnouncementTickerProps> = ({
  items,
  variant,
  ariaLabel,
}) => {
  const { isRTL, lang } = useLanguage();
  const reducedMotion = useReducedMotionPref();
  const [userPaused, setUserPaused] = useState(false);

  if (items.length === 0) return null;

  const isStore = variant === 'store';
  const ItemIcon = isStore ? Tag : Activity;
  const isPaused = userPaused || reducedMotion;

  const renderGroup = (isClone: boolean) => (
    <div
      className="flex items-center shrink-0 py-1.5"
      aria-hidden={isClone ? true : undefined}
    >
      {items.map((item) => (
        <div
          key={`${isClone ? 'clone' : 'main'}-${item.id}`}
          className="inline-flex items-center shrink-0"
        >
          <Link
            to={item.to}
            tabIndex={isClone ? -1 : undefined}
            dir={isRTL ? 'rtl' : 'ltr'}
            className={`group rounded-lg border px-2.5 sm:px-3 py-1 transition-colors inline-flex items-center gap-2 whitespace-nowrap text-[11px] sm:text-xs font-medium ${
              isStore
                ? 'bg-white dark:bg-[#1E293B] border-rose-200/80 dark:border-rose-900/60 hover:border-rose-400 text-[#1E293B] dark:text-[#F8FAFC]'
                : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] text-[#1E293B] dark:text-[#F8FAFC]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-5 h-5 rounded-md inline-flex items-center justify-center shrink-0 ${
                isStore
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#1B4965] dark:bg-[#5FA8D3] text-white dark:text-[#0B1F2B]'
              }`}
            >
              <ItemIcon className="w-3 h-3" />
            </span>

            {item.badge && (
              <span
                className={`text-[10px] font-bold leading-none tabular-nums ${
                  isStore
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-[#1B4965] dark:text-[#E0C279]'
                }`}
              >
                {item.badge} ·
              </span>
            )}

            <span
              className={`font-semibold transition-colors duration-200 ${
                isStore
                  ? 'group-hover:text-rose-700 dark:group-hover:text-rose-300'
                  : 'group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]'
              }`}
            >
              {item.text}
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="mx-2.5 inline-flex items-center gap-1 shrink-0 text-[#97CDE9] dark:text-[#334155]"
          >
            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4A843]/70" />
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <section
      aria-label={ariaLabel}
      className={`relative overflow-hidden border-b select-none transition-colors ${
        isStore
          ? 'bg-rose-50/40 dark:bg-[#0B1F2B] border-[#E2E8F0] dark:border-[#334155]'
          : 'bg-[#F0F7FB] dark:bg-[#0B1F2B] border-[#E2E8F0] dark:border-[#334155]'
      }`}
    >
      <div className="relative max-w-[1600px] mx-auto flex items-center">
        <div className="hidden sm:flex items-center ps-3 lg:ps-5 pe-2 z-20 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
              isStore
                ? 'bg-[#143344] text-white border-rose-400/30'
                : 'bg-[#1B4965] text-white border-[#D4A843]/40'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#E0C279] shrink-0" />
            <span className="whitespace-nowrap">
              {isStore
                ? lang === 'ar'
                  ? 'مزايا المتجر'
                  : 'Store Deals'
                : lang === 'ar'
                  ? 'نبض العيادة'
                  : 'Highlights'}
            </span>
          </span>
        </div>

        <div
          className={`relative flex-1 min-w-0 group/ticker ${
            reducedMotion
              ? 'overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
              : 'overflow-hidden'
          }`}
          dir="ltr"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-7 sm:w-12 z-10 bg-gradient-to-r from-[#F0F7FB] dark:from-[#0B1F2B] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-7 sm:w-12 z-10 bg-gradient-to-l from-[#F0F7FB] dark:from-[#0B1F2B] to-transparent"
          />

          <div
            className={`flex w-max ${
              reducedMotion
                ? ''
                : isRTL
                  ? 'animate-ticker-scroll-rtl'
                  : 'animate-ticker-scroll'
            } group-hover/ticker:[animation-play-state:paused] group-focus-within/ticker:[animation-play-state:paused]`}
            style={{
              animationDuration: `${Math.max(30, items.length * 8)}s`,
              animationPlayState: isPaused ? 'paused' : undefined,
            }}
          >
            {renderGroup(false)}
            {!reducedMotion && renderGroup(true)}
          </div>
        </div>

        {!reducedMotion && (
          <div className="relative z-20 shrink-0 pe-2.5 sm:pe-4 ps-1.5 flex items-center">
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              aria-label={
                userPaused
                  ? lang === 'ar'
                    ? 'استئناف الشريط المتحرك'
                    : 'Resume highlights ticker'
                  : lang === 'ar'
                    ? 'إيقاف الشريط المتحرك مؤقتاً'
                    : 'Pause highlights ticker'
              }
              title={
                userPaused
                  ? lang === 'ar'
                    ? 'استئناف'
                    : 'Play'
                  : lang === 'ar'
                    ? 'إيقاف مؤقت'
                    : 'Pause'
              }
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#97CDE9] inline-flex items-center justify-center transition-colors"
            >
              {userPaused ? (
                <Play className="w-3 h-3 fill-current" />
              ) : (
                <Pause className="w-3 h-3" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

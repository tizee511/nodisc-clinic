import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const getFilterTabClass = (
  isActive: boolean,
  compact = false,
  variant: 'clinic' | 'store' = 'clinic'
) =>
  `btn-interactive inline-flex items-center gap-1.5 rounded-xl font-semibold border whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
    variant === 'store'
      ? 'focus-visible:outline-[#6CBE45]'
      : 'focus-visible:outline-[#5FA8D3]'
  } ${compact ? 'px-3.5 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm'} ${
    isActive
      ? variant === 'store'
        ? 'bg-[#006464] text-white border-[#006464] shadow-sm'
        : 'btn-sheen bg-gradient-to-r from-[#1B4965] to-[#143344] text-white border-[#1B4965] dark:from-[#1B4965] dark:to-[#2787BE] dark:border-[#5FA8D3] shadow-[0_6px_16px_-4px_rgba(27,73,101,0.4)]'
      : variant === 'store'
      ? 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#CBD5E1] border-[#EAECF0] dark:border-[#2C3344] hover:text-[#006464] dark:hover:text-[#ACEC98] hover:border-[#6CBE45] hover:bg-[#ECF8F1]/60 dark:hover:bg-[#232938]'
      : 'bg-white/95 dark:bg-[#1E293B] text-[#1E293B] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#334155] hover:text-[#1B4965] dark:hover:text-[#97CDE9] hover:border-[#5FA8D3] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] shadow-2xs'
  }`;

interface ScrollableFilterBarProps {
  children: React.ReactNode;
  ariaLabel: string;
  role?: 'tablist' | 'group' | 'region';
  surface?: 'elevated' | 'inset' | 'featured';
  variant?: 'clinic' | 'store';
  fullWidth?: boolean;
  showFilterIcon?: boolean;
  className?: string;
}

export const ScrollableFilterBar: React.FC<ScrollableFilterBarProps> = ({
  children,
  ariaLabel,
  role = 'tablist',
  surface = 'elevated',
  variant = 'clinic',
  fullWidth = false,
  showFilterIcon,
  className = '',
}) => {
  const { isRTL, lang } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const shouldShowIcon = showFilterIcon ?? surface === 'elevated';
  const isStore = variant === 'store';

  const dragState = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const updateScrollBounds = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const containerRect = el.getBoundingClientRect();
    const childrenEls = Array.from(el.children) as HTMLElement[];
    if (childrenEls.length === 0) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    let leftHidden = false;
    let rightHidden = false;
    for (const child of childrenEls) {
      const rect = child.getBoundingClientRect();
      if (rect.left < containerRect.left - 3) leftHidden = true;
      if (rect.right > containerRect.right + 3) rightHidden = true;
    }
    setCanScrollLeft(leftHidden);
    setCanScrollRight(rightHidden);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollBounds();
    const raf = requestAnimationFrame(updateScrollBounds);

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateScrollBounds())
        : null;
    observer?.observe(el);

    window.addEventListener('resize', updateScrollBounds);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollBounds);
    };
  }, [children, isRTL, updateScrollBounds]);

  const scrollPhysically = (deltaX: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: deltaX, behavior: 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active) return;
    const el = scrollRef.current;
    if (!el) return;

    const dx = e.clientX - st.startX;
    if (!st.didDrag && Math.abs(dx) > 6) {
      st.didDrag = true;
      setIsDragging(true);
    }
    if (st.didDrag) {
      el.scrollLeft = st.startScrollLeft - dx;
    }
  };

  const endDrag = () => {
    dragState.current.active = false;
    if (isDragging) {
      setIsDragging(false);
    }
    setTimeout(() => {
      dragState.current.didDrag = false;
    }, 0);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.didDrag = false;
    }
  };

  const hasOverflow = canScrollLeft || canScrollRight;
  const startEnabled = isRTL ? canScrollRight : canScrollLeft;
  const endEnabled = isRTL ? canScrollLeft : canScrollRight;
  const StartIcon = isRTL ? ChevronRight : ChevronLeft;
  const EndIcon = isRTL ? ChevronLeft : ChevronRight;

  const containerSurfaceClass = isStore
    ? surface === 'featured'
      ? 'bg-gradient-to-b from-white via-white to-[#ECF8F1]/60 dark:from-[#1B202C] dark:via-[#1B202C] dark:to-[#0F2922]/50 border border-[#6CBE45]/30 dark:border-[#2C3344] rounded-2xl p-2 shadow-xs'
      : surface === 'elevated'
      ? 'bg-white dark:bg-[#1B202C] border border-[#EAECF0] dark:border-[#2C3344] rounded-2xl p-1.5 shadow-xs'
      : 'bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] rounded-xl p-1.5'
    : surface === 'featured'
    ? 'bg-gradient-to-b from-white via-white to-[#F0F7FB] dark:from-[#1E293B] dark:via-[#1E293B] dark:to-[#0B1F2B] border border-[#1B4965]/25 dark:border-[#334155] rounded-2xl p-2 shadow-[0_12px_30px_-12px_rgba(27,73,101,0.25)] ring-2 ring-[#5FA8D3]/25 dark:ring-[#5FA8D3]/15'
    : surface === 'elevated'
    ? 'bg-gradient-to-b from-white to-[#F0F7FB]/50 dark:from-[#1E293B] dark:to-[#0B1F2B]/80 border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-1.5 shadow-[0_10px_26px_-10px_rgba(27,73,101,0.18)] ring-1 ring-[#5FA8D3]/20 dark:ring-0'
    : 'bg-slate-50/90 dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl p-1.5 shadow-xs ring-1 ring-white/70 dark:ring-0';

  const fadeFrom = isStore
    ? surface === 'inset'
      ? 'from-[#F7F8FA] via-[#F7F8FA]/85 dark:from-[#141720] dark:via-[#141720]/85'
      : 'from-white via-white/85 dark:from-[#1B202C] dark:via-[#1B202C]/85'
    : surface === 'inset'
    ? 'from-slate-50 via-slate-50/80 dark:from-[#0B1F2B] dark:via-[#0B1F2B]/80'
    : 'from-white via-white/80 dark:from-[#1E293B] dark:via-[#1E293B]/80';

  const arrowBtnSize = surface === 'featured' ? 'w-9 h-9' : 'w-9 h-9 sm:w-8 sm:h-8';
  const activeArrowClass = isStore
    ? 'bg-white/95 dark:bg-[#1B202C] border-[#EAECF0] dark:border-[#2C3344] text-[#006464] dark:text-[#ACEC98] hover:bg-[#006464] hover:text-white hover:border-[#006464] shadow-xs'
    : 'bg-white/95 backdrop-blur-xs border-slate-200 text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white hover:border-[#0F4C5C] shadow-xs';
  const disabledArrowClass = isStore
    ? 'bg-[#F7F8FA] dark:bg-[#141720] border-[#EAECF0] dark:border-[#2C3344] text-slate-300 dark:text-slate-600 cursor-default'
    : 'bg-slate-50/80 border-slate-100 text-slate-300 cursor-default';

  return (
    <div
      className={`relative overflow-hidden ${fullWidth ? 'w-full' : 'w-fit max-w-full'} flex items-center gap-1.5 sm:gap-2 ${containerSurfaceClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent ${
          isStore ? 'via-[#6CBE45]/50' : 'via-[#5FA8D3]/45'
        } to-transparent`}
      />
      {shouldShowIcon && (
        <span
          aria-hidden="true"
          className={`hidden sm:inline-flex w-8 h-8 rounded-xl items-center justify-center shrink-0 ms-0.5 ${
            isStore
              ? 'bg-[#ECF8F1] dark:bg-[#0F2922] border border-[#6CBE45]/35 text-[#006464] dark:text-[#ACEC98]'
              : 'bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#5FA8D3]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </span>
      )}

      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollPhysically(isRTL ? 260 : -260)}
          disabled={!startEnabled}
          aria-label={lang === 'ar' ? 'تحريك الشريط للخلف' : 'Scroll filters back'}
          className={`btn-interactive ${arrowBtnSize} rounded-xl border flex items-center justify-center shrink-0 transition-all duration-150 ${
            startEnabled ? activeArrowClass : disabledArrowClass
          }`}
        >
          <StartIcon className="w-4 h-4" />
        </button>
      )}

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-10 z-10 bg-gradient-to-r ${fadeFrom} to-transparent transition-opacity duration-200 ${
            canScrollLeft ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-10 z-10 bg-gradient-to-l ${fadeFrom} to-transparent transition-opacity duration-200 ${
            canScrollRight ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          ref={scrollRef}
          role={role}
          aria-label={ariaLabel}
          onScroll={updateScrollBounds}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={handleClickCapture}
          className={`flex items-center flex-nowrap gap-2 overflow-x-auto max-w-full select-none scroll-smooth snap-x snap-proximity touch-pan-y py-0.5 px-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
            hasOverflow ? (isDragging ? 'cursor-grabbing scroll-auto' : 'cursor-grab') : ''
          }`}
        >
          {children}
        </div>
      </div>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollPhysically(isRTL ? -260 : 260)}
          disabled={!endEnabled}
          aria-label={lang === 'ar' ? 'تحريك الشريط للأمام' : 'Scroll filters forward'}
          className={`btn-interactive ${arrowBtnSize} rounded-xl border flex items-center justify-center shrink-0 transition-all duration-150 ${
            endEnabled ? activeArrowClass : disabledArrowClass
          }`}
        >
          <EndIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

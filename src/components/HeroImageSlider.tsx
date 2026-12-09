import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HeroSlideConfig } from '../types/clinic';
import { heroSlidesSeed } from '../data/clinicExtendedData';
import { SafeImage } from './SafeImage';
import { useCarouselSwipe, useReducedMotionPref } from '../hooks/useCarouselSwipe';

interface HeroSlide {
  src: string;
  captionAr: string;
  captionEn: string;
}

interface HeroImageSliderProps {
  primarySrc?: string | null;
  slidesConfig?: HeroSlideConfig[];
  brandName: string;
  lang: 'ar' | 'en';
  isRTL: boolean;
}

const SLIDE_INTERVAL_MS = 4800;

export const HeroImageSlider: React.FC<HeroImageSliderProps> = ({
  primarySrc,
  slidesConfig,
  brandName,
  lang,
  isRTL,
}) => {
  const reducedMotion = useReducedMotionPref();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const slides = useMemo<HeroSlide[]>(() => {
    const sourceSlides =
      slidesConfig && slidesConfig.length > 0 ? slidesConfig : heroSlidesSeed;
    const mapped = sourceSlides.map((s) => ({
      src: s.image,
      captionAr: s.captionAr,
      captionEn: s.captionEn,
    }));

    if (primarySrc && !mapped.some((s) => s.src === primarySrc)) {
      return [
        {
          src: primarySrc,
          captionAr: 'الاستقبال الرئيسي · نوديسك كلينك',
          captionEn: 'Main Reception · NODISC Clinic',
        },
        ...mapped,
      ];
    }

    return mapped;
  }, [primarySrc, slidesConfig]);

  const totalCount = slides.length;
  const maxIndex = Math.max(0, totalCount - 1);

  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(0);
    }
  }, [activeIndex, maxIndex]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const { dragOffsetPx, isDragging, viewportProps } = useCarouselSwipe({
    activeIndex,
    maxIndex,
    onNext: handleNext,
    onPrev: handlePrev,
  });

  const autoPaused =
    isUserPaused || isHoveredOrFocused || isDragging || reducedMotion || !isInView;

  useEffect(() => {
    if (autoPaused || maxIndex === 0) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoPaused, maxIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isRTL) handlePrev();
      else handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isRTL) handleNext();
      else handlePrev();
    }
  };

  const trackWidthPct = totalCount * 100;
  const translateXPct = (activeIndex * 100) / totalCount;
  const currentSlide = slides[activeIndex] || slides[0];

  return (
    <div
      ref={containerRef}
      aria-label={lang === 'ar' ? 'معرض صور عيادات نوديسك كلينك' : 'NODISC Clinic Gallery'}
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocusCapture={() => setIsHoveredOrFocused(true)}
      onBlurCapture={() => setIsHoveredOrFocused(false)}
      onKeyDown={handleKeyDown}
      className="relative rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-1.5 shadow-lg"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none block h-[2.5px] w-full rounded-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843] mb-1.5"
      />

      <div
        dir="ltr"
        className={`relative overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155] touch-pan-y select-none focus-visible:outline-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab sm:cursor-default'
        }`}
        tabIndex={0}
        {...viewportProps}
      >
        <div
          className={`flex items-stretch ${
            isDragging
              ? 'transition-none'
              : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
          style={{
            width: `${trackWidthPct}%`,
            transform: `translate3d(calc(-${translateXPct}% + ${dragOffsetPx}px), 0, 0)`,
            willChange: 'transform',
          }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.src + idx}
              style={{ width: `${100 / totalCount}%` }}
              className="shrink-0"
            >
              <SafeImage
                src={slide.src}
                alt={
                  idx === 0
                    ? brandName
                    : lang === 'ar'
                    ? slide.captionAr
                    : slide.captionEn
                }
                aspectClass="aspect-[16/10] sm:aspect-[16/10] lg:aspect-[4/3]"
                className="w-full"
              />
            </div>
          ))}
        </div>

        {/* Top Slide Controls (Prev / Pause-Play / Next) */}
        {totalCount > 1 && (
          <div className="absolute top-3 end-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={lang === 'ar' ? 'الشريحة السابقة' : 'Previous slide'}
              className="w-8 h-8 rounded-lg bg-[#0B1F2B]/75 hover:bg-[#0B1F2B] text-white inline-flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsUserPaused((p) => !p)}
              aria-pressed={isUserPaused}
              aria-label={
                isUserPaused
                  ? lang === 'ar'
                    ? 'تشغيل العرض التلقائي'
                    : 'Resume autoplay'
                  : lang === 'ar'
                  ? 'إيقاف العرض التلقائي مؤقتًا'
                  : 'Pause autoplay'
              }
              className="w-8 h-8 rounded-lg bg-[#0B1F2B]/75 hover:bg-[#0B1F2B] text-[#E0C279] inline-flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              {isUserPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={lang === 'ar' ? 'الشريحة التالية' : 'Next slide'}
              className="w-8 h-8 rounded-lg bg-[#0B1F2B]/75 hover:bg-[#0B1F2B] text-white inline-flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F2B]/90 via-[#0B1F2B]/40 to-transparent px-4 pt-8 pb-3 flex items-end justify-between gap-3"
        >
          <p className="text-[11px] sm:text-xs font-semibold text-white drop-shadow-xs truncate">
            {lang === 'ar' ? currentSlide.captionAr : currentSlide.captionEn}
          </p>

          <div dir="ltr" className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.src + idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${lang === 'ar' ? 'انتقال للشريحة' : 'Go to slide'} ${idx + 1}`}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                    isActive ? 'w-6 bg-white/35' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                >
                  {isActive && (
                    <span
                      key={`${activeIndex}-${autoPaused ? 'paused' : 'run'}`}
                      className={`absolute inset-0 rounded-full bg-[#D4A843] ${
                        !autoPaused ? 'animate-dot-progress' : ''
                      }`}
                      style={
                        !autoPaused
                          ? { animationDuration: `${SLIDE_INTERVAL_MS}ms` }
                          : undefined
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

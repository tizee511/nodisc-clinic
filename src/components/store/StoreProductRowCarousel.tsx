import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Product } from '../../types/clinic';
import { AnimatedSectionHeading } from './AnimatedSectionHeading';
import { StoreProductHorizontalCard } from './StoreProductHorizontalCard';

interface StoreProductRowCarouselProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  products: Product[];
  viewAllTo?: string;
  viewAllLabel?: string;
}

export const StoreProductRowCarousel: React.FC<StoreProductRowCarouselProps> = ({
  title,
  subtitle,
  eyebrow,
  products,
  viewAllTo,
  viewAllLabel,
}) => {
  const { lang, isRTL } = useLanguage();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (products.length === 0) return null;

  const handleScroll = (direction: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(300, el.clientWidth * 0.78);
    const delta =
      direction === 'next' ? (isRTL ? -step : step) : isRTL ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="py-8 sm:py-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
      <AnimatedSectionHeading
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        viewAllTo={viewAllTo}
        viewAllLabel={viewAllLabel}
      />

      <div className="relative">
        <div
          ref={scrollRef}
          className="no-scrollbar flex items-stretch gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2"
        >
          {products.map((prod) => (
            <div key={prod.id} className="snap-start shrink-0 w-[300px] sm:w-[345px]">
              <StoreProductHorizontalCard product={prod} className="h-full" />
            </div>
          ))}
        </div>

        {products.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => handleScroll('prev')}
              aria-label={lang === 'ar' ? 'السابق' : 'Previous'}
              className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -start-3 z-10 h-10 w-10 items-center justify-center rounded-full border border-[#EAECF0] dark:border-[#2C3344] bg-white/95 dark:bg-[#1B202C]/95 text-[#006464] dark:text-[#ACEC98] shadow-md hover:border-[#6CBE45] transition-colors"
            >
              {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => handleScroll('next')}
              aria-label={lang === 'ar' ? 'التالي' : 'Next'}
              className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -end-3 z-10 h-10 w-10 items-center justify-center rounded-full border border-[#EAECF0] dark:border-[#2C3344] bg-white/95 dark:bg-[#1B202C]/95 text-[#006464] dark:text-[#ACEC98] shadow-md hover:border-[#6CBE45] transition-colors"
            >
              {isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>
    </section>
  );
};

import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Baby,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Pill,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { AnimatedSectionHeading } from './AnimatedSectionHeading';
import { StoreGlyph } from './StoreLogoMark';

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'medications-supplements': Pill,
  'rehab-supports': Activity,
  'skincare-beauty': Sparkles,
  'mother-baby': Baby,
  'home-health-wellness': HeartPulse,
};

export const StoreCategoryCarousel: React.FC = () => {
  const { lang, isRTL, storeMainSections, products } = useLanguage();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const visibleProducts = products.filter((p) => p.visible !== false);

  const handleScroll = (direction: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.72);
    const delta =
      direction === 'next' ? (isRTL ? -step : step) : isRTL ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  if (storeMainSections.length === 0) return null;

  return (
    <section
      aria-label={lang === 'ar' ? 'تصفح أقسام المتجر' : 'Browse Store Categories'}
      className="py-8 sm:py-12 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6"
    >
      <AnimatedSectionHeading
        eyebrow={lang === 'ar' ? 'تسوق حسب القسم' : 'SHOP BY CATEGORY'}
        title={lang === 'ar' ? 'أقسام ومجموعات الصيدلية' : 'Pharmacy Categories'}
        subtitle={
          lang === 'ar'
            ? 'اختر القسم المناسب من الأدوية، الدعامات الطبية، أجهزة التأهيل، أو مستحضرات العناية.'
            : 'Explore curated pharmacy aisles from orthopedic supports and rehab gear to supplements & skincare.'
        }
        viewAllTo="/store/category/all"
        viewAllLabel={lang === 'ar' ? 'عرض جميع الفئات' : 'View All Categories'}
      />

      <div className="relative">
        <div
          ref={scrollRef}
          className="no-scrollbar flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2"
        >
          {storeMainSections.map((sec) => {
            const Icon = SECTION_ICONS[sec.id] || StoreGlyph;
            const itemCount = visibleProducts.filter(
              (p) => p.mainSectionId === sec.id
            ).length;

            return (
              <Link
                key={sec.id}
                to={`/store/category/${sec.slug}`}
                className="aura-card-box aura-hov-scale-img snap-start shrink-0 w-[230px] sm:w-[250px] border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div className="relative h-32 w-full overflow-hidden bg-[#F9FAFB] dark:bg-[#141720]">
                  <SafeImage
                    src={sec.image}
                    alt={lang === 'ar' ? sec.nameAr : sec.nameEn}
                    aspectClass="h-full w-full"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#004E4E]/75 via-[#006464]/15 to-transparent"
                  />
                  <span className="absolute top-2.5 start-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 dark:bg-[#1B202C]/90 text-[#006464] dark:text-[#ACEC98] shadow-xs">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-tabular absolute bottom-2.5 end-2.5 px-2 py-0.5 rounded-lg bg-[#6CBE45] text-white text-[11px] font-extrabold shadow-xs">
                    {itemCount} {lang === 'ar' ? 'منتج' : 'items'}
                  </span>
                </div>

                <div className="p-3.5 space-y-1.5 text-start flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] line-clamp-1">
                      {lang === 'ar' ? sec.nameAr : sec.nameEn}
                    </h3>
                    <p className="mt-1 text-[11px] text-[#667085] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>

                  <span className="pt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
                    <span>{lang === 'ar' ? 'تصفح القسم' : 'Browse'}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleScroll('prev')}
          aria-label={lang === 'ar' ? 'السابق' : 'Previous categories'}
          className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -start-3 z-10 h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] dark:border-[#2C3344] bg-white/95 dark:bg-[#1B202C]/95 text-[#006464] dark:text-[#ACEC98] shadow-md hover:border-[#6CBE45] transition-colors"
        >
          {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => handleScroll('next')}
          aria-label={lang === 'ar' ? 'التالي' : 'Next categories'}
          className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -end-3 z-10 h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] dark:border-[#2C3344] bg-white/95 dark:bg-[#1B202C]/95 text-[#006464] dark:text-[#ACEC98] shadow-md hover:border-[#6CBE45] transition-colors"
        >
          {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </section>
  );
};

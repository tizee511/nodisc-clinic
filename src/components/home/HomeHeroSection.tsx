import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, MapPin, MessageSquare } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ClinicalTrustStrip } from '../ClinicalTrustStrip';
import { HeroImageSlider } from '../HeroImageSlider';
import { EASE_OUT_EXPO, GeometricTitleRule } from './HomeSectionHelpers';

export const HomeHeroSection: React.FC = () => {
  const { lang, isRTL, t, localizedConfig, homeHero, heroSlides } = useLanguage();

  const heroKicker = lang === 'ar' ? homeHero.kickerAr : t('home.heroKicker');
  const heroTitle = lang === 'ar' ? homeHero.titleAr : t('home.heroTitle');
  const heroSubtitle = lang === 'ar' ? homeHero.subtitleAr : t('home.heroSubtitle');
  const heroPrimaryCta = lang === 'ar' ? homeHero.primaryCtaAr : t('common.bookNow');
  const heroSecondaryCta = lang === 'ar' ? homeHero.secondaryCtaAr : t('common.exploreDepartments');

  return (
    <section className="relative bg-gradient-to-b from-white via-[#F8FAFC] to-[#F0F7FB] dark:from-[#0B1F2B] dark:via-[#0F172A] dark:to-[#0B1F2B] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1B4965 1px, transparent 1px), linear-gradient(to bottom, #1B4965 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -end-24 w-80 h-80 rounded-full bg-[#5FA8D3]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -start-24 w-72 h-72 rounded-full bg-[#D4A843]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="inline-flex items-center gap-2">
              <span
                className="w-2 h-2 rotate-45 rounded-[1px] shrink-0 bg-[#D4A843]"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                {heroKicker}
              </p>
            </div>

            <div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl lg:text-[2.65rem] leading-[1.24] text-[#1E293B] dark:text-[#F8FAFC] text-balance">
                {heroTitle}
              </h1>
              <GeometricTitleRule />
            </div>

            <p className="text-sm sm:text-lg text-[#64748B] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
              {heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <Link
                to="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white border border-[#D4A843]/50 text-sm sm:text-base font-bold shadow-md whitespace-nowrap transition-colors"
              >
                <Calendar className="w-4 h-4 text-[#E0C279]" />
                <span>{heroPrimaryCta}</span>
              </Link>
              {localizedConfig.contact.whatsappUrl && (
                <a
                  href={`${localizedConfig.contact.whatsappUrl}?text=${encodeURIComponent(
                    lang === 'ar'
                      ? 'مرحبًا د. محمد الجرباني، أود حجز موعد استشارة طبية في نوديسك كلينك.'
                      : 'Hello Dr. Mohammed Al-Jurbani, I would like to book a consultation at NODISC Clinic.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-sm sm:text-base font-bold shadow-sm whitespace-nowrap transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-100" />
                  <span>{lang === 'ar' ? 'حجز عبر واتساب' : 'Quick WhatsApp'}</span>
                </a>
              )}
              <a
                href="#departments-section"
                className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 sm:px-5 py-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC] text-xs sm:text-base font-bold whitespace-nowrap transition-colors"
              >
                {heroSecondaryCta}
              </a>
              <Link
                to="/locations"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl bg-[#F0F7FB] dark:bg-[#143344] hover:bg-[#E0F0F7] dark:hover:bg-[#1B4965] border border-[#BCE0EF] dark:border-[#334155] text-[#1B4965] dark:text-[#97CDE9] text-xs sm:text-sm font-bold whitespace-nowrap transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#D4A843]" />
                <span>{t('common.clinicLocation')}</span>
              </Link>
            </div>

            <ClinicalTrustStrip />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-6 relative"
          >
            <HeroImageSlider
              primarySrc={homeHero.heroImage || localizedConfig.brand.heroImage}
              slidesConfig={heroSlides}
              brandName={localizedConfig.brand.nameAr}
              lang={lang}
              isRTL={isRTL}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

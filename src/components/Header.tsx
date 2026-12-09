import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Globe, Menu, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ClinicLogoMark } from './ClinicLogoMark';
import { SearchModal } from './SearchModal';
import { AnnouncementTicker, TickerItem } from './AnnouncementTicker';
import { TopUtilityBar } from './header/TopUtilityBar';
import { DesktopNav } from './header/DesktopNav';
import { ThemeSwitcher } from './header/ThemeSwitcher';
import { MobileDrawer } from './header/MobileDrawer';

export const Header: React.FC = () => {
  const { lang, setLang, t, campaigns } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const clinicTickerItems = useMemo<TickerItem[]>(() => {
    const activeCampaign = campaigns[0];
    return [
      {
        id: 'non-surgical',
        badge: lang === 'ar' ? 'تخصصنا' : 'Care',
        text:
          lang === 'ar'
            ? 'علاج الانزلاق الغضروفي وآلام العمود الفقري والمفاصل بمسارات علاجية متكاملة'
            : 'Integrated spine, disc herniation, pain management & joint rehabilitation care',
        to: '/specializations',
      },
      ...(activeCampaign
        ? [
            {
              id: `camp-${activeCampaign.id}`,
              badge: lang === 'ar' ? 'حملة' : 'Campaign',
              text: activeCampaign.title,
              to: `/campaigns/${activeCampaign.slug}`,
            },
          ]
        : []),
      {
        id: 'doctor',
        text:
          lang === 'ar'
            ? 'إشراف طبي مباشر: د. محمد عبدالله الجرباني — استشاري جراحة المخ والأعصاب والعمود الفقري'
            : 'Led by Dr. Mohammed Al-Jurbani — Consultant Neurosurgeon & Spine Surgeon',
        to: '/doctors',
      },
      {
        id: 'rehab-traction',
        badge: lang === 'ar' ? 'تأهيل غير جراحي' : 'Non-Surgical',
        text:
          lang === 'ar'
            ? 'برامج الشد الرقمي للعمود الفقري والعلاج التحفظي والتأهيلي'
            : 'Computerized spinal decompression & conservative rehabilitation programs',
        to: '/departments/rehabilitation',
      },
      {
        id: 'visit-guide',
        badge: lang === 'ar' ? 'دليل المريض' : 'Guide',
        text:
          lang === 'ar'
            ? 'تعرّف على خطوات رحلتك العلاجية والتحضير للزيارة الطبية'
            : 'Explore your step-by-step patient journey & visit preparation guide',
        to: '/patient-journey',
      },
      {
        id: 'instant-book',
        badge: lang === 'ar' ? 'احجز الآن' : 'Book',
        text:
          lang === 'ar'
            ? 'احجز موعدك إلكترونياً في عيادات نوديسك كلينك بصنعاء'
            : 'Book your consultation online at NODISC Clinic Sana’a',
        to: '/book',
      },
      {
        id: 'store-link',
        text:
          lang === 'ar'
            ? 'اكتشف متجر صيدلية نوديسك للدعامات الطبية وأجهزة التأهيل المنزلي'
            : 'Explore NODISC Pharmacy Store for orthopedic braces & rehab devices',
        to: '/store',
      },
    ];
  }, [lang, campaigns]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#D4A843] focus:text-[#0B1F2B] focus:font-bold focus:shadow-lg"
      >
        {lang === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>

      <TopUtilityBar />

      <header className="sticky top-0 z-40 bg-[#1B4965]/95 dark:bg-[#0B1F2B]/95 backdrop-blur-md text-white border-b border-[#5FA8D3]/25 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <Link
            to="/"
            className="inline-flex items-center min-w-0 focus-visible:rounded-lg"
            onClick={() => setMobileMenuOpen(false)}
          >
            <ClinicLogoMark tone="dark" />
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t('nav.search')}
              className="min-w-[40px] min-h-[40px] p-2 rounded-lg text-slate-100 hover:text-[#E0C279] hover:bg-white/10 transition-colors inline-flex items-center justify-center"
            >
              <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </button>

            <ThemeSwitcher />

            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              className="relative min-w-[40px] min-h-[40px] px-2 py-1.5 rounded-lg text-slate-100 hover:text-[#E0C279] hover:bg-white/10 transition-colors inline-flex items-center justify-center gap-1"
            >
              <Globe className="w-4.5 h-4.5" />
              <span className="hidden md:inline text-[11px] font-bold uppercase tracking-wide">
                {lang === 'ar' ? 'EN' : 'AR'}
              </span>
              <span className="md:hidden absolute bottom-0.5 end-0.5 px-1 rounded bg-[#0B1F2B] border border-[#D4A843]/45 text-[8px] font-extrabold text-[#E0C279] leading-tight uppercase">
                {lang === 'ar' ? 'EN' : 'AR'}
              </span>
            </button>

            <Link
              to="/book"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-sm font-extrabold whitespace-nowrap shrink-0 transition-colors shadow-xs"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{t('nav.bookAppointment')}</span>
            </Link>

            <button
              ref={mobileMenuTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.menu')}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-w-[40px] min-h-[40px] p-2 rounded-lg text-white hover:bg-white/10 transition-colors inline-flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnnouncementTicker
        variant="clinic"
        ariaLabel={lang === 'ar' ? 'أبرز خدمات نوديسك كلينك' : 'NODISC Clinic Highlights'}
        items={clinicTickerItems}
      />

      <MobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        returnFocusRef={mobileMenuTriggerRef}
      />

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

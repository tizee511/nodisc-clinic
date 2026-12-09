import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  Film,
  Globe,
  Home,
  LayoutGrid,
  MapPin,
  Megaphone,
  Menu,
  Monitor,
  Moon,
  Newspaper,
  Phone,
  Search,
  Sparkles,
  Stethoscope,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme, ThemePreference } from '../context/ThemeContext';
import { ClinicLogoMark } from './ClinicLogoMark';
import { StoreGlyph } from './store/StoreLogoMark';
import { SearchModal } from './SearchModal';
import { SafeImage } from './SafeImage';
import { AnnouncementTicker, TickerItem } from './AnnouncementTicker';

export const Header: React.FC = () => {
  const {
    lang,
    isRTL,
    setLang,
    t,
    localizedConfig,
    departments,
    campaigns,
  } = useLanguage();
  const { preference, isDark, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [mediaDropdownOpen, setMediaDropdownOpen] = useState(false);
  const [branchesDropdownOpen, setBranchesDropdownOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    setDeptDropdownOpen(false);
    setMediaDropdownOpen(false);
    setBranchesDropdownOpen(false);
    setThemeMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeptDropdownOpen(false);
        setMediaDropdownOpen(false);
        setBranchesDropdownOpen(false);
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const isDepartmentActive =
    location.pathname.startsWith('/departments') ||
    location.pathname.startsWith('/specializations') ||
    location.pathname.startsWith('/services');
  const isMediaActive =
    location.pathname.startsWith('/library') ||
    location.pathname.startsWith('/media-center') ||
    location.pathname.startsWith('/stories') ||
    location.pathname.startsWith('/news') ||
    location.pathname.startsWith('/campaigns');
  const isBranchesActive =
    location.pathname.startsWith('/locations') ||
    location.pathname.startsWith('/contact') ||
    location.pathname.startsWith('/complaints');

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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors inline-flex items-center gap-1.5 ${
      isActive
        ? 'text-[#E0C279] border-[#D4A843] font-bold'
        : 'text-slate-100/90 border-transparent hover:text-white hover:border-[#97CDE9]/60'
    }`;

  const themeOptions: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ];

  const ActiveThemeIcon = preference === 'system' ? Monitor : isDark ? Moon : Sun;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#D4A843] focus:text-[#0B1F2B] focus:font-bold focus:shadow-lg"
      >
        {lang === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>

      {/* Desktop Top Utility Bar */}
      <div className="hidden lg:block bg-[#0B1F2B] text-[#CBD5E1] border-b border-[#5FA8D3]/15 text-xs">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <Link
              to="/locations"
              className="inline-flex items-center gap-1.5 hover:text-[#97CDE9] transition-colors truncate"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D4A843] shrink-0" />
              <span className="truncate">{localizedConfig.contact.address}</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[#97CDE9]/90 shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
              <span>
                {localizedConfig.contact.workingPeriods[0]?.time} ·{' '}
                {localizedConfig.contact.workingPeriods[1]?.time}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {localizedConfig.contact.phones[0] && (
              <a
                href={`tel:${localizedConfig.contact.phones[0].value.replace(/\s+/g, '')}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-white hover:text-[#E0C279] transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#D4A843]" />
                <span>{localizedConfig.contact.phones[0].value}</span>
              </a>
            )}
            {localizedConfig.contact.whatsappUrl && (
              <a
                href={localizedConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 hover:text-emerald-200 font-semibold transition-colors"
              >
                {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
              </a>
            )}
            <div className="flex items-center gap-2 border-s border-white/15 ps-3">
              {localizedConfig.contact.socialLinks?.facebook && (
                <a
                  href={localizedConfig.contact.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  FB
                </a>
              )}
              {localizedConfig.contact.socialLinks?.instagram && (
                <a
                  href={localizedConfig.contact.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  IG
                </a>
              )}
              {localizedConfig.contact.socialLinks?.youtube && (
                <a
                  href={localizedConfig.contact.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  YT
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Single-Row Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-[#1B4965]/95 dark:bg-[#0B1F2B]/95 backdrop-blur-md text-white border-b border-[#5FA8D3]/25 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Brand Logo */}
          <Link
            to="/"
            className="inline-flex items-center min-w-0 focus-visible:rounded-lg"
            onClick={() => setMobileMenuOpen(false)}
          >
            <ClinicLogoMark tone="dark" />
          </Link>

          {/* 5 Concise Desktop Navigation Items */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-6"
            aria-label={lang === 'ar' ? 'القائمة الرئيسية' : 'Main Navigation'}
          >
            <NavLink to="/about" className={navLinkClass}>
              <Building2 className="w-3.5 h-3.5 hidden xl:inline-block shrink-0 text-[#97CDE9]" />
              <span>{t('nav.about')}</span>
            </NavLink>

            {/* Mega Menu: Departments & 13 Subspecialties */}
            <div
              className="relative"
              onMouseEnter={() => setDeptDropdownOpen(true)}
              onMouseLeave={() => setDeptDropdownOpen(false)}
            >
              <button
                type="button"
                aria-expanded={deptDropdownOpen}
                onClick={() => setDeptDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isDepartmentActive
                    ? 'text-[#E0C279] border-[#D4A843] font-bold'
                    : 'text-slate-100/90 border-transparent hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 hidden xl:inline-block shrink-0 text-[#97CDE9]" />
                <span>{t('nav.departmentsAndSpecs')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    deptDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {deptDropdownOpen && (
                <div className="absolute top-full start-0 pt-2.5 w-[38rem] z-50">
                  <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-4 space-y-3.5">
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E2E8F0] dark:border-[#334155]">
                      <span className="font-bold text-[#1B4965] dark:text-[#97CDE9]">
                        {lang === 'ar'
                          ? 'الأقسام الطبية الأربعة المتكاملة'
                          : 'Four Integrated Medical Departments'}
                      </span>
                      <Link
                        to="/departments"
                        onClick={() => setDeptDropdownOpen(false)}
                        className="font-semibold text-[#1B4965] dark:text-[#E0C279] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{t('nav.departmentsHub')}</span>
                        <ArrowIcon className="w-3 h-3" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {departments.map((dept) => (
                        <Link
                          key={dept.id}
                          to={`/departments/${dept.slug}`}
                          onClick={() => setDeptDropdownOpen(false)}
                          className={`group flex items-start gap-3 p-2.5 rounded-xl border transition-all ${
                            location.pathname === `/departments/${dept.slug}`
                              ? 'bg-[#F0F7FB] dark:bg-[#143344] border-[#1B4965]/40 dark:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC]'
                              : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] hover:bg-[#F8FAFC] dark:hover:bg-[#243449] text-[#1E293B] dark:text-[#F8FAFC]'
                          }`}
                        >
                          <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0 border border-[#E2E8F0] dark:border-[#334155]">
                            <SafeImage
                              src={dept.image}
                              alt={dept.nameAr}
                              aspectClass="aspect-[4/3]"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-bold leading-snug group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9] line-clamp-2">
                              {dept.nameAr}
                            </span>
                            <span
                              className="block text-[10px] text-[#64748B] dark:text-[#CBD5E1] truncate mt-0.5"
                              dir="ltr"
                            >
                              {dept.nameEn}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#E2E8F0] dark:border-[#334155] text-xs">
                      <Link
                        to="/specializations"
                        onClick={() => setDeptDropdownOpen(false)}
                        className="p-2 rounded-lg bg-[#FBF8EE] dark:bg-[#143344] border border-[#ECDBAD] dark:border-[#D4A843]/40 text-[#7A5420] dark:text-[#E0C279] font-bold hover:opacity-90 flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t('nav.specializations')}</span>
                      </Link>
                      <Link
                        to="/services"
                        onClick={() => setDeptDropdownOpen(false)}
                        className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] text-[#1B4965] dark:text-[#F8FAFC] font-semibold hover:border-[#5FA8D3] flex items-center gap-1.5"
                      >
                        <Activity className="w-3.5 h-3.5 shrink-0 text-[#5FA8D3]" />
                        <span className="truncate">{t('nav.services')}</span>
                      </Link>
                      <Link
                        to="/doctors"
                        onClick={() => setDeptDropdownOpen(false)}
                        className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] text-[#1B4965] dark:text-[#F8FAFC] font-semibold hover:border-[#5FA8D3] flex items-center gap-1.5"
                      >
                        <Stethoscope className="w-3.5 h-3.5 shrink-0 text-[#5FA8D3]" />
                        <span className="truncate">{t('nav.doctors')}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Library & Media Center Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMediaDropdownOpen(true)}
              onMouseLeave={() => setMediaDropdownOpen(false)}
            >
              <button
                type="button"
                aria-expanded={mediaDropdownOpen}
                onClick={() => setMediaDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isMediaActive
                    ? 'text-[#E0C279] border-[#D4A843] font-bold'
                    : 'text-slate-100/90 border-transparent hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 hidden xl:inline-block shrink-0 text-[#97CDE9]" />
                <span>{t('nav.libraryAndMedia')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    mediaDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mediaDropdownOpen && (
                <div className="absolute top-full start-0 pt-2.5 w-64 z-50">
                  <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-2 space-y-1 text-xs">
                    {[
                      { to: '/library', label: t('nav.library'), icon: BookOpen },
                      { to: '/media-center', label: t('nav.mediaCenter'), icon: Film },
                      { to: '/stories', label: t('nav.stories'), icon: Trophy },
                      { to: '/news', label: t('nav.news'), icon: Newspaper },
                      { to: '/campaigns', label: t('nav.campaigns'), icon: Megaphone },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMediaDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
                        >
                          <Icon className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Locations & Contact Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setBranchesDropdownOpen(true)}
              onMouseLeave={() => setBranchesDropdownOpen(false)}
            >
              <button
                type="button"
                aria-expanded={branchesDropdownOpen}
                onClick={() => setBranchesDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isBranchesActive
                    ? 'text-[#E0C279] border-[#D4A843] font-bold'
                    : 'text-slate-100/90 border-transparent hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 hidden xl:inline-block shrink-0 text-[#97CDE9]" />
                <span>{t('nav.branchesAndContact')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    branchesDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {branchesDropdownOpen && (
                <div className="absolute top-full start-0 pt-2.5 w-60 z-50">
                  <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-2 space-y-1 text-xs">
                    <Link
                      to="/locations"
                      onClick={() => setBranchesDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-[#D4A843] shrink-0" />
                      <span>{t('nav.locations')}</span>
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setBranchesDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                      <span>{t('nav.contact')}</span>
                    </Link>
                    <Link
                      to="/complaints"
                      onClick={() => setBranchesDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
                    >
                      <Activity className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                      <span>{t('nav.complaints')}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/store" className={navLinkClass}>
              <StoreGlyph className="w-3.5 h-3.5 hidden xl:inline-block shrink-0 text-[#97CDE9]" />
              <span>{t('nav.store')}</span>
            </NavLink>
          </nav>

          {/* Header Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t('nav.search')}
              className="min-w-[40px] min-h-[40px] p-2 rounded-lg text-slate-100 hover:text-[#E0C279] hover:bg-white/10 transition-colors inline-flex items-center justify-center"
            >
              <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </button>

            {/* 3-State Theme Selector (Light / Dark / System) */}
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen((prev) => !prev)}
                aria-expanded={themeMenuOpen}
                aria-label={t('theme.label')}
                title={t('theme.label')}
                className="min-w-[40px] min-h-[40px] px-2 py-1.5 rounded-lg text-slate-100 hover:text-[#E0C279] hover:bg-white/10 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <ActiveThemeIcon
                  className={`w-4.5 h-4.5 ${
                    isDark ? 'text-[#E0C279]' : 'text-[#97CDE9]'
                  }`}
                />
                <span className="hidden xl:inline text-[11px] font-bold whitespace-nowrap">
                  {t(`theme.${preference}`)}
                </span>
              </button>

              {themeMenuOpen && (
                <div className="absolute top-full end-0 mt-2 w-40 bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-1.5 z-50 space-y-0.5 text-xs">
                  {themeOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = preference === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setTheme(opt.value);
                          setThemeMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg font-medium transition-colors ${
                          active
                            ? 'bg-[#1B4965] text-white dark:bg-[#5FA8D3] dark:text-[#0B1F2B] font-bold'
                            : 'text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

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

      {/* Moving Highlights Strip Under Clinic Header */}
      <AnnouncementTicker
        variant="clinic"
        ariaLabel={lang === 'ar' ? 'أبرز خدمات نوديسك كلينك' : 'NODISC Clinic Highlights'}
        items={clinicTickerItems}
      />

      {/* Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileMenuOpen}
        aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}
      >
        <aside
          className={`relative z-10 w-[82vw] max-w-[330px] min-w-0 h-dvh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] overscroll-contain bg-gradient-to-b from-[#0B1F2B] via-[#143344] to-[#1B4965] border-e border-[#5FA8D3]/25 shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ${
            mobileMenuOpen
              ? 'translate-x-0'
              : `${isRTL ? 'translate-x-full' : '-translate-x-full'}`
          }`}
        >
          <div className="px-3.5 py-3 border-b border-white/10 bg-[#0B1F2B] text-white flex items-center justify-between gap-2 shrink-0">
            <ClinicLogoMark compact tone="dark" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label={t('nav.closeMenu')}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 space-y-2">
            <nav className="space-y-1" aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}>
              {[
                { to: '/', label: t('nav.home'), icon: Home },
                { to: '/about', label: t('nav.about'), icon: Building2 },
                { to: '/specializations', label: t('nav.specializations'), icon: Sparkles },
                { to: '/doctors', label: t('nav.doctors'), icon: Stethoscope },
                { to: '/services', label: t('nav.services'), icon: Activity },
                { to: '/library', label: t('nav.library'), icon: BookOpen },
                { to: '/media-center', label: t('nav.mediaCenter'), icon: Film },
                { to: '/campaigns', label: t('nav.campaigns'), icon: Megaphone },
                { to: '/locations', label: t('nav.locations'), icon: MapPin },
                { to: '/store', label: t('nav.store'), icon: StoreGlyph },
                { to: '/contact', label: t('nav.contact'), icon: Phone },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group min-h-[42px] flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#D4A843]/20 text-[#E0C279] font-bold border border-[#D4A843]/45'
                          : 'text-slate-100/90 hover:bg-white/10 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#D4A843] text-[#0B1F2B]'
                              : 'bg-white/10 text-[#97CDE9] group-hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}

              {/* Collapsible Departments Accordion */}
              <div className="rounded-xl border border-white/15 overflow-hidden bg-[#0B1F2B]/70 mt-2">
                <button
                  type="button"
                  aria-expanded={mobileDeptOpen}
                  onClick={() => setMobileDeptOpen((curr) => !curr)}
                  className="w-full min-h-[42px] px-2.5 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/10 text-[#97CDE9] inline-flex items-center justify-center shrink-0">
                      <LayoutGrid className="w-4 h-4" />
                    </span>
                    <span className="truncate">
                      {t('nav.departments')} ({departments.length})
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#97CDE9] shrink-0 transition-transform duration-200 ${
                      mobileDeptOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileDeptOpen && (
                  <div className="px-2 pb-2 space-y-1 border-t border-white/10 pt-2">
                    <NavLink
                      to="/departments"
                      end
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-bold text-[#E0C279] hover:bg-white/10"
                    >
                      <span>{t('nav.departmentsHub')}</span>
                    </NavLink>
                    {departments.map((dept) => (
                      <NavLink
                        key={dept.id}
                        to={`/departments/${dept.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[#D4A843]/20 border border-[#D4A843]/40 text-white font-semibold'
                              : 'text-slate-200 hover:bg-white/10 hover:text-white'
                          }`
                        }
                      >
                        <img
                          src={dept.image}
                          alt={dept.nameAr}
                          className="w-6 h-6 rounded object-cover border border-white/20 shrink-0"
                        />
                        <span className="truncate">{dept.nameAr}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </div>

          <div className="p-3 border-t border-white/15 bg-[#0B1F2B] flex flex-col gap-2 shrink-0">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#143344] border border-white/10">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = preference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    aria-pressed={active}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                      active
                        ? 'bg-[#D4A843] text-[#0B1F2B] font-bold'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3 h-3 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              to="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 px-3 rounded-lg bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t('nav.bookAppointment')}</span>
            </Link>
          </div>
        </aside>

        <div
          className={`flex-1 bg-slate-950/65 backdrop-blur-xs transition-opacity duration-300 ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      </div>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

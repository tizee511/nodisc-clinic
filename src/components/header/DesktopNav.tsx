import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  ChevronDown,
  Compass,
  Film,
  LayoutGrid,
  MapPin,
  Megaphone,
  Newspaper,
  Phone,
  Sparkles,
  Stethoscope,
  Trophy,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../SafeImage';
import { StoreGlyph } from '../store/StoreLogoMark';

export const DesktopNav: React.FC = () => {
  const { lang, isRTL, t, departments } = useLanguage();
  const [openMenu, setOpenMenu] = useState<'dept' | 'media' | 'branches' | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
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
    location.pathname.startsWith('/services') ||
    location.pathname.startsWith('/patient-journey');
  const isMediaActive =
    location.pathname.startsWith('/library') ||
    location.pathname.startsWith('/media-center') ||
    location.pathname.startsWith('/stories') ||
    location.pathname.startsWith('/news') ||
    location.pathname.startsWith('/campaigns');
  const isBranchesActive =
    location.pathname.startsWith('/locations') ||
    location.pathname.startsWith('/contact') ||
    location.pathname.startsWith('/complaints') ||
    location.pathname.startsWith('/visit-guide');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors inline-flex items-center gap-1.5 ${
      isActive
        ? 'text-[#E0C279] border-[#D4A843] font-bold'
        : 'text-slate-100/90 border-transparent hover:text-white hover:border-[#97CDE9]/60'
    }`;

  return (
    <nav
      ref={navRef}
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
        onMouseEnter={() => setOpenMenu('dept')}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <button
          type="button"
          aria-expanded={openMenu === 'dept'}
          aria-haspopup="true"
          onClick={() => setOpenMenu((prev) => (prev === 'dept' ? null : 'dept'))}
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
              openMenu === 'dept' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'dept' && (
          <div className="absolute top-full start-0 pt-2.5 w-[39rem] z-50">
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E2E8F0] dark:border-[#334155]">
                <span className="font-bold text-[#1B4965] dark:text-[#97CDE9]">
                  {lang === 'ar'
                    ? 'الأقسام الطبية الأربعة المتكاملة'
                    : 'Four Integrated Medical Departments'}
                </span>
                <Link
                  to="/departments"
                  onClick={() => setOpenMenu(null)}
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
                    onClick={() => setOpenMenu(null)}
                    className={`group flex items-start gap-3 p-2.5 rounded-xl border transition-all ${
                      location.pathname === `/departments/${dept.slug}`
                        ? 'bg-[#F0F7FB] dark:bg-[#143344] border-[#1B4965]/40 dark:border-[#5FA8D3] text-[#1B4965] dark:text-[#F8FAFC]'
                        : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] hover:bg-[#F8FAFC] dark:hover:bg-[#243449] text-[#1E293B] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0 border border-[#E2E8F0] dark:border-[#334155]">
                      <SafeImage src={dept.image} alt={dept.nameAr} aspectClass="aspect-[4/3]" />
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

              <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-[#E2E8F0] dark:border-[#334155] text-xs">
                <Link
                  to="/specializations"
                  onClick={() => setOpenMenu(null)}
                  className="p-2 rounded-lg bg-[#FBF8EE] dark:bg-[#143344] border border-[#ECDBAD] dark:border-[#D4A843]/40 text-[#7A5420] dark:text-[#E0C279] font-bold hover:opacity-90 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t('nav.specializations')}</span>
                </Link>
                <Link
                  to="/services"
                  onClick={() => setOpenMenu(null)}
                  className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] text-[#1B4965] dark:text-[#F8FAFC] font-semibold hover:border-[#5FA8D3] flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5 shrink-0 text-[#5FA8D3]" />
                  <span className="truncate">{t('nav.services')}</span>
                </Link>
                <Link
                  to="/doctors"
                  onClick={() => setOpenMenu(null)}
                  className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] border border-[#E2E8F0] dark:border-[#334155] text-[#1B4965] dark:text-[#F8FAFC] font-semibold hover:border-[#5FA8D3] flex items-center gap-1.5"
                >
                  <Stethoscope className="w-3.5 h-3.5 shrink-0 text-[#5FA8D3]" />
                  <span className="truncate">{t('nav.doctors')}</span>
                </Link>
                <Link
                  to="/patient-journey"
                  onClick={() => setOpenMenu(null)}
                  className="p-2 rounded-lg bg-[#F0F7FB] dark:bg-[#143344] border border-[#BCE0EF] dark:border-[#5FA8D3]/40 text-[#1B4965] dark:text-[#97CDE9] font-semibold hover:border-[#5FA8D3] flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0 text-[#D4A843]" />
                  <span className="truncate">
                    {lang === 'ar' ? 'رحلة المريض' : 'Visit Guide'}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Library & Media Center Dropdown */}
      <div
        className="relative"
        onMouseEnter={() => setOpenMenu('media')}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <button
          type="button"
          aria-expanded={openMenu === 'media'}
          aria-haspopup="true"
          onClick={() => setOpenMenu((prev) => (prev === 'media' ? null : 'media'))}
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
              openMenu === 'media' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'media' && (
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
                    onClick={() => setOpenMenu(null)}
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
        onMouseEnter={() => setOpenMenu('branches')}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <button
          type="button"
          aria-expanded={openMenu === 'branches'}
          aria-haspopup="true"
          onClick={() => setOpenMenu((prev) => (prev === 'branches' ? null : 'branches'))}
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
              openMenu === 'branches' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'branches' && (
          <div className="absolute top-full start-0 pt-2.5 w-60 z-50">
            <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-2 space-y-1 text-xs">
              <Link
                to="/locations"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#D4A843] shrink-0" />
                <span>{t('nav.locations')}</span>
              </Link>
              <Link
                to="/visit-guide"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
              >
                <Compass className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                <span>{lang === 'ar' ? 'رحلة المريض ودليل الزيارة' : 'Patient Visit Guide'}</span>
              </Link>
              <Link
                to="/contact"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#1E293B] dark:text-[#F8FAFC] hover:bg-[#F0F7FB] dark:hover:bg-[#243449] font-medium transition-colors"
              >
                <Phone className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                <span>{t('nav.contact')}</span>
              </Link>
              <Link
                to="/complaints"
                onClick={() => setOpenMenu(null)}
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
  );
};

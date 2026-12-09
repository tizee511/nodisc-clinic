import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Film,
  Home,
  LayoutGrid,
  MapPin,
  Megaphone,
  Monitor,
  Moon,
  Phone,
  Sparkles,
  Stethoscope,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ThemePreference, useTheme } from '../../context/ThemeContext';
import { ClinicLogoMark } from '../ClinicLogoMark';
import { StoreGlyph } from '../store/StoreLogoMark';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ open, onClose, returnFocusRef }) => {
  const { lang, isRTL, t, departments } = useLanguage();
  const { preference, setTheme } = useTheme();
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }
  }, [open, returnFocusRef]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const themeOptions: {
    value: ThemePreference;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-out ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}
    >
      <aside
        className={`relative z-10 w-[82vw] max-w-[330px] min-w-0 h-dvh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] overscroll-contain bg-gradient-to-b from-[#0B1F2B] via-[#143344] to-[#1B4965] border-e border-[#5FA8D3]/25 shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ${
          open ? 'translate-x-0' : `${isRTL ? 'translate-x-full' : '-translate-x-full'}`
        }`}
      >
        <div className="px-3.5 py-3 border-b border-white/10 bg-[#0B1F2B] text-white flex items-center justify-between gap-2 shrink-0">
          <ClinicLogoMark compact tone="dark" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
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
              {
                to: '/patient-journey',
                label: lang === 'ar' ? 'رحلة المريض ودليل الزيارة' : 'Patient Visit Guide',
                icon: Compass,
              },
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
                  onClick={onClose}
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
                    onClick={onClose}
                    className="flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-bold text-[#E0C279] hover:bg-white/10"
                  >
                    <span>{t('nav.departmentsHub')}</span>
                  </NavLink>
                  {departments.map((dept) => (
                    <NavLink
                      key={dept.id}
                      to={`/departments/${dept.slug}`}
                      onClick={onClose}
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

          <NavLink
            to="/book"
            onClick={onClose}
            className="w-full py-2.5 px-3 rounded-lg bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t('nav.bookAppointment')}</span>
          </NavLink>
        </div>
      </aside>

      <div
        className={`flex-1 bg-slate-950/65 backdrop-blur-xs transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
    </div>
  );
};

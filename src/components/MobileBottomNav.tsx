import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Calendar,
  FileUp,
  Heart,
  Home,
  MapPin,
  Percent,
  ShoppingBag,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { StoreGlyph } from './store/StoreLogoMark';

interface NavTabItem {
  to: string;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  badge?: number;
  badgeTone?: 'rose' | 'sky';
  isActivePath?: (pathname: string) => boolean;
}

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { lang, products } = useLanguage();
  const { cartCount, wishlistCount } = useClinic();

  const isStoreRoute = pathname.startsWith('/store');

  const offersCount = useMemo(
    () =>
      products.filter(
        (p) => p.isOnSale || (p.originalPriceYER !== undefined && p.originalPriceYER > p.priceYER)
      ).length,
    [products]
  );

  const clinicTabs: NavTabItem[] = [
    {
      to: '/',
      labelAr: 'الرئيسية',
      labelEn: 'Home',
      icon: Home,
      end: true,
    },
    {
      to: '/departments',
      labelAr: 'الأقسام',
      labelEn: 'Care',
      icon: Activity,
      isActivePath: (p) =>
        p.startsWith('/services') ||
        p.startsWith('/departments') ||
        p.startsWith('/specializations') ||
        p.startsWith('/about'),
    },
    {
      to: '/store',
      labelAr: 'المتجر',
      labelEn: 'Store',
      icon: StoreGlyph,
      isActivePath: (p) => p.startsWith('/store'),
    },
    {
      to: '/locations',
      labelAr: 'الفروع',
      labelEn: 'Branches',
      icon: MapPin,
      isActivePath: (p) => p.startsWith('/locations') || p.startsWith('/contact'),
    },
  ];

  const storeTabs: NavTabItem[] = [
    {
      to: '/store',
      labelAr: 'المتجر',
      labelEn: 'Store',
      icon: StoreGlyph,
      end: true,
    },
    {
      to: '/store/offers',
      labelAr: 'العروض',
      labelEn: 'Offers',
      icon: Percent,
      badge: offersCount,
      badgeTone: 'rose',
    },
    {
      to: '/store/prescription',
      labelAr: 'وصفة',
      labelEn: 'Rx Order',
      icon: FileUp,
    },
    {
      to: '/store/wishlist',
      labelAr: 'المفضلة',
      labelEn: 'Saved',
      icon: Heart,
      badge: wishlistCount,
      badgeTone: 'rose',
    },
  ];

  const tabs = isStoreRoute ? storeTabs : clinicTabs;

  return (
    <nav
      aria-label={
        isStoreRoute
          ? lang === 'ar'
            ? 'شريط تنقل المتجر السريع'
            : 'Mobile store navigation'
          : lang === 'ar'
          ? 'شريط تنقل الموقع السريع'
          : 'Mobile site navigation'
      }
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#5FA8D3]/25 bg-[#0B1F2B]/97 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-6px_rgba(11,31,43,0.45)] transition-colors"
    >
      <div
        key={isStoreRoute ? 'store-dock' : 'clinic-dock'}
        className="max-w-lg mx-auto px-2 h-[64px] grid grid-cols-5 items-center gap-1"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const customActive = item.isActivePath ? item.isActivePath(pathname) : undefined;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const active = customActive !== undefined ? customActive : isActive;
                return `group relative min-w-0 min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl px-0.5 transition-colors active:scale-95 ${
                  active
                    ? 'text-[#E0C279] font-bold'
                    : 'text-[#CBD5E1] hover:text-white font-medium'
                }`;
              }}
            >
              {({ isActive }) => {
                const active = customActive !== undefined ? customActive : isActive;
                return (
                  <>
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 w-7 h-0.5 rounded-full bg-[#D4A843] transition-opacity ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <span
                      className={`relative inline-flex items-center justify-center px-2.5 py-1 rounded-full transition-colors ${
                        active ? 'bg-[#1B4965] ring-1 ring-[#D4A843]/50' : 'group-hover:bg-white/10'
                      }`}
                    >
                      <Icon
                        className={`w-[19px] h-[19px] ${
                          active ? 'text-[#E0C279]' : 'text-[#CBD5E1] group-hover:text-white'
                        }`}
                      />
                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`absolute -top-1.5 -end-1.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9.5px] font-bold text-white flex items-center justify-center tabular-nums leading-none shadow-md ring-1 ring-white/40 ${
                            item.badgeTone === 'rose' ? 'bg-rose-500' : 'bg-[#5FA8D3]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] leading-tight whitespace-nowrap truncate max-w-full">
                      {lang === 'ar' ? item.labelAr : item.labelEn}
                    </span>
                  </>
                );
              }}
            </NavLink>
          );
        })}

        {isStoreRoute ? (
          <NavLink
            to="/store/cart"
            className={({ isActive }) =>
              `relative min-w-0 -mt-3 min-h-[54px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 text-white transition-all active:scale-95 ${
                isActive
                  ? 'bg-[#1B4965] ring-2 ring-[#D4A843]'
                  : 'bg-[#1B4965] hover:bg-[#143344] ring-1 ring-[#5FA8D3]/50'
              }`
            }
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag className="w-[19px] h-[19px] text-[#E0C279]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 border border-white/80 text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums leading-none">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="text-[10.5px] font-bold leading-tight whitespace-nowrap truncate max-w-full">
              {lang === 'ar' ? 'السلة' : 'Cart'}
            </span>
          </NavLink>
        ) : (
          <NavLink
            to="/book"
            className={({ isActive }) =>
              `relative min-w-0 -mt-3 min-h-[54px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] font-extrabold transition-all active:scale-95 shadow-md ${
                isActive ? 'ring-2 ring-white' : ''
              }`
            }
          >
            <Calendar className="w-[19px] h-[19px]" />
            <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap truncate max-w-full">
              {lang === 'ar' ? 'حجز موعد' : 'Book'}
            </span>
          </NavLink>
        )}
      </div>
    </nav>
  );
};

import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Calendar,
  FileUp,
  Heart,
  Home,
  LayoutGrid,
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
  const { lang, isRTL, products } = useLanguage();
  const { cartCount, wishlistCount } = useClinic();

  const isStoreRoute = pathname.startsWith('/store');

  const offersCount = useMemo(
    () =>
      products.filter(
        (p) =>
          p.visible !== false &&
          (p.isOnSale || (p.originalPriceYER !== undefined && p.originalPriceYER > p.priceYER))
      ).length,
    [products]
  );

  // Storefront Floating Green/Teal Animated Border Dock (Reference Parity)
  if (isStoreRoute) {
    const storeTabs: {
      key: string;
      to: string;
      labelAr: string;
      labelEn: string;
      icon: React.ComponentType<{ className?: string }>;
      end?: boolean;
      badge?: number;
      match: (p: string) => boolean;
    }[] = [
      {
        key: 'home',
        to: '/store',
        labelAr: 'المتجر',
        labelEn: 'Store',
        icon: StoreGlyph,
        end: true,
        match: (p) => p === '/store' || p === '/store/',
      },
      {
        key: 'categories',
        to: '/store/category/all',
        labelAr: 'الأقسام',
        labelEn: 'Catalog',
        icon: LayoutGrid,
        match: (p) => p.startsWith('/store/category') || p.startsWith('/store/product'),
      },
      {
        key: 'offers',
        to: '/store/offers',
        labelAr: 'العروض',
        labelEn: 'Offers',
        icon: Percent,
        badge: offersCount,
        match: (p) => p.startsWith('/store/offers'),
      },
      {
        key: 'wishlist',
        to: '/store/wishlist',
        labelAr: 'المفضلة',
        labelEn: 'Saved',
        icon: Heart,
        badge: wishlistCount,
        match: (p) => p.startsWith('/store/wishlist'),
      },
      {
        key: 'cart',
        to: '/store/cart',
        labelAr: 'السلة',
        labelEn: 'Cart',
        icon: ShoppingBag,
        badge: cartCount,
        match: (p) => p.startsWith('/store/cart') || p.startsWith('/store/checkout'),
      },
    ];

    const activeIdx = Math.max(
      0,
      storeTabs.findIndex((item) => item.match(pathname))
    );

    return (
      <div className="pointer-events-none fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] inset-x-0 z-40 px-2 sm:px-3 lg:hidden">
        <div className="nodsec-animated-border pointer-events-auto mx-auto w-full max-w-md rounded-[22px] p-[2px] shadow-[0_12px_28px_rgba(0,100,100,0.22)]">
          <nav
            aria-label={lang === 'ar' ? 'شريط تنقل المتجر للهاتف' : 'Mobile Store Navigation'}
            className="relative rounded-[20px] bg-white/95 dark:bg-[#1B202C]/95 px-1 py-1 backdrop-blur-xl grid grid-cols-5 items-center"
          >
            <span
              aria-hidden="true"
              style={{
                ...(isRTL
                  ? { right: `calc(${activeIdx * 20}% + 4px)` }
                  : { left: `calc(${activeIdx * 20}% + 4px)` }),
                width: 'calc(20% - 8px)',
              }}
              className="pointer-events-none absolute top-1 bottom-1 rounded-2xl border border-[#6CBE45]/40 bg-gradient-to-b from-[#E9F5E3] to-[#F3FAF7] dark:from-[#006464]/45 dark:to-[#004E4E]/35 shadow-xs transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            />

            {storeTabs.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIdx;
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  end={item.end}
                  className={`relative z-10 min-w-0 min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors ${
                    isActive
                      ? 'text-[#006464] dark:text-[#ACEC98] font-extrabold'
                      : 'text-[#667085] dark:text-[#CBD5E1] hover:text-[#292933] dark:hover:text-white font-semibold'
                  }`}
                >
                  <span className={`relative inline-flex items-center justify-center ${isActive ? 'text-[#006464] dark:text-[#ACEC98]' : ''}`}>
                    <Icon className="w-[18px] h-[18px]" />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`font-tabular absolute -top-1.5 -end-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold text-white flex items-center justify-center leading-none shadow-xs ring-1 ring-white dark:ring-[#1B202C] ${
                          item.key === 'offers' ? 'bg-rose-500' : 'bg-[#6CBE45]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] leading-tight whitespace-nowrap truncate max-w-full">
                    {lang === 'ar' ? item.labelAr : item.labelEn}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
    );
  }

  // Standard Clinic Mobile Bottom Navigation (Unchanged Brand Identity)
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

  return (
    <nav
      aria-label={lang === 'ar' ? 'شريط تنقل الموقع السريع' : 'Mobile site navigation'}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#5FA8D3]/25 bg-[#0B1F2B]/97 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-6px_rgba(11,31,43,0.45)] transition-colors"
    >
      <div
        key="clinic-dock"
        className="max-w-lg mx-auto px-2 h-[64px] grid grid-cols-5 items-center gap-1"
      >
        {clinicTabs.map((item) => {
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
      </div>
    </nav>
  );
};

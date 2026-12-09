import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { StoreHeader } from './store/StoreHeader';
import { StoreFooter } from './store/StoreFooter';
import { FloatingContactButton } from './FloatingContactButton';
import { MobileBottomNav } from './MobileBottomNav';
import { ClinicAnnouncementBar } from './ClinicAnnouncementBar';
import { SeoHead } from './SeoHead';

export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const isStoreRoute = pathname.startsWith('/store');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC] dark:bg-[#0F172A] text-[#1E293B] dark:text-[#F8FAFC] pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-0 overflow-x-clip transition-colors duration-200">
      <SeoHead />
      {!isStoreRoute && <ClinicAnnouncementBar />}
      {isStoreRoute ? <StoreHeader /> : <Header />}
      <main id="main-content" className="flex-1 min-w-0">
        {children ?? <Outlet />}
      </main>
      {isStoreRoute ? <StoreFooter /> : <Footer />}
      <FloatingContactButton />
      <MobileBottomNav />
    </div>
  );
};

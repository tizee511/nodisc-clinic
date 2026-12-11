import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Baby,
  ChevronDown,
  FileUp,
  Globe,
  Heart,
  HeartPulse,
  LayoutGrid,
  Menu,
  Moon,
  Percent,
  Pill,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Truck,
  User,
  X,
} from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useTheme } from '../../context/ThemeContext';
import { useStoreUI } from '../../context/StoreUIContext';
import { StoreTopStrip } from './StoreTopStrip';
import { StoreGlyph, StoreLogoBadge, StoreLogoMark } from './StoreLogoMark';
import { CustomSelect } from '../ui/select';

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'medications-supplements': Pill,
  'rehab-supports': Activity,
  'skincare-beauty': Sparkles,
  'mother-baby': Baby,
  'home-health-wellness': HeartPulse,
};

export const StoreHeader: React.FC = () => {
  const { lang, isRTL, setLang, t, localizedConfig, storeMainSections, products } = useLanguage();
  const {
    cartCount,
    cartSubtotalYER,
    wishlistCount,
    loyaltyPoints,
    formatPrice,
    currencyCode,
    setCurrencyCode,
  } = useClinic();
  const { isDark, toggleTheme } = useTheme();
  const { openCartDrawer, openWishlistDrawer, openBarcodeScanner } = useStoreUI();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const initialQuery = useMemo(
    () => new URLSearchParams(location.search).get('q') || '',
    [location.search]
  );
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  useEffect(() => {
    setSearchTerm(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const visibleProducts = useMemo(
    () => products.filter((p) => p.visible !== false),
    [products]
  );

  const offersCount = useMemo(
    () =>
      visibleProducts.filter(
        (p) => p.isOnSale || (p.originalPriceYER !== undefined && p.originalPriceYER > p.priceYER)
      ).length,
    [visibleProducts]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchTerm.trim();
    if (cleaned) {
      navigate(`/store/category/all?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/store/category/all');
    }
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
      isActive
        ? 'bg-white/15 text-[#ACEC98]'
        : 'text-white/90 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <>
      {/* Dual-Tier Reference Store Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1B202C]/95 backdrop-blur-md border-b border-[#EAECF0] dark:border-[#2C3344] shadow-xs transition-all duration-300">
        {/* Tier 1: Main Utility Bar */}
        <div
          className={`mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4 transition-all duration-300 ${
            scrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-[72px]'
          }`}
        >
          {/* Start: Hamburger + Dedicated Store Brand Mark */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.menu')}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#292933] dark:text-[#F8FAFC] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link
              to="/store"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:rounded-xl"
            >
              <StoreLogoBadge size="md" tone="light" />
              <div className="leading-tight">
                <span className="block text-sm sm:text-lg font-extrabold tracking-tight text-[#292933] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? 'متجر نوديسك كلينك' : 'NODISC Clinic Store'}
                </span>
                <span className="block text-[9px] sm:text-[10px] font-extrabold tracking-wider text-[#6CBE45] uppercase">
                  {lang === 'ar' ? 'صيدلية ورعاية متكاملة' : 'ONLINE PHARMACY'}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Reference Search Form with Barcode + Green CTA (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden lg:flex flex-1 max-w-md xl:max-w-lg items-center rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-1 focus-within:border-[#6CBE45] focus-within:ring-2 focus-within:ring-[#6CBE45]/20 transition-all"
          >
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث عن دواء، مكمل، دعامة أو منتج عناية...'
                  : 'Search medication, brace, supplement, care...'
              }
              aria-label={t('store.searchPlaceholder')}
              className="flex-1 min-w-0 bg-transparent px-3 py-1.5 text-sm text-[#292933] dark:text-[#F8FAFC] placeholder:text-[#667085] dark:placeholder:text-[#94A3B8] outline-none"
            />
            <button
              type="button"
              onClick={openBarcodeScanner}
              aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Scan Barcode'}
              title={lang === 'ar' ? 'البحث بالباركود' : 'Scan Barcode'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#667085] dark:text-[#CBD5E1] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] hover:text-[#006464] transition-colors me-1"
            >
              <QrCode className="w-4 h-4" />
            </button>
            <button
              type="submit"
              aria-label={lang === 'ar' ? 'بحث' : 'Search'}
              className="inline-flex h-8 px-3.5 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#6CBE45] hover:bg-[#039D55] text-white text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'بحث' : 'Search'}</span>
            </button>
          </form>

          {/* End: Currency, Lang, Theme, Wishlist, Account, Mobile Search/Cart */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="hidden md:block">
              <CustomSelect
                id="store-header-currency"
                ariaLabel={t('common.currencyLabel')}
                size="sm"
                variant="store"
                mobileBottomSheet={false}
                value={currencyCode}
                onChange={setCurrencyCode}
                options={Object.entries(siteConfig.currency.exchangeRatesFromYER).map(
                  ([code, info]) => ({
                    value: code,
                    label: info.label,
                  })
                )}
                className="min-w-[126px]"
                triggerClassName="!min-h-[36px] !py-1 !px-2.5 text-xs rounded-xl"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label={t('store.searchPlaceholder')}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#292933] dark:text-[#F8FAFC] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={openBarcodeScanner}
              aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Scan Barcode'}
              className="hidden sm:inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl text-[#292933] dark:text-[#F8FAFC] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] transition-colors"
            >
              <QrCode className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={
                isDark
                  ? lang === 'ar'
                    ? 'تفعيل الوضع الفاتح'
                    : 'Switch to Light Mode'
                  : lang === 'ar'
                  ? 'تفعيل الوضع الليلي'
                  : 'Switch to Dark Mode'
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#292933] dark:text-[#F8FAFC] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] transition-colors"
            >
              {isDark ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              className="inline-flex h-10 px-2.5 items-center justify-center gap-1 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] text-xs font-extrabold transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#006464] dark:text-[#6CBE45]" />
              <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>

            <button
              type="button"
              onClick={openWishlistDrawer}
              aria-label={lang === 'ar' ? 'قائمة الرغبات والمفضلة' : 'Favorites Wishlist'}
              className="hidden sm:inline-flex relative h-10 w-10 items-center justify-center rounded-xl text-[#292933] dark:text-[#F8FAFC] hover:bg-[#E9F5E3] dark:hover:bg-[#222836] hover:text-[#006464] transition-colors"
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlistCount > 0 ? 'text-[#6CBE45] fill-[#6CBE45]' : ''
                }`}
              />
              {wishlistCount > 0 && (
                <span className="font-tabular absolute -top-0.5 -end-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6CBE45] text-white text-[10px] font-bold flex items-center justify-center leading-none ring-2 ring-white dark:ring-[#1B202C]">
                  {wishlistCount}
                </span>
              )}
            </button>

            <Link
              to="/store/account"
              aria-label={lang === 'ar' ? 'حسابي وتتبع الطلبات' : 'My Account & Orders'}
              title={
                lang === 'ar'
                  ? `حسابي · ${loyaltyPoints} نقطة`
                  : `Account · ${loyaltyPoints} pts`
              }
              className="hidden sm:inline-flex h-10 px-2.5 items-center justify-center gap-1.5 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] hover:text-[#006464] dark:hover:text-[#ACEC98] text-xs font-bold transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4 text-[#006464] dark:text-[#6CBE45]" />
              <span className="hidden xl:inline">{lang === 'ar' ? 'حسابي' : 'Account'}</span>
            </Link>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={t('nav.cart')}
              className="lg:hidden relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#006464] text-white shadow-xs"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="font-tabular absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6CBE45] text-white text-[10px] font-bold flex items-center justify-center leading-none ring-2 ring-white dark:ring-[#1B202C]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Drawer Strip */}
        {mobileSearchOpen && (
          <div className="lg:hidden border-t border-[#EAECF0] dark:border-[#2C3344] bg-[#F7F8FA] dark:bg-[#141720] px-3 py-2.5">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="flex-1 flex items-center rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] px-3 py-1.5 focus-within:border-[#6CBE45]">
                <Search className="w-4 h-4 text-[#667085] me-2 shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('store.searchPlaceholder')}
                  className="w-full bg-transparent text-sm text-[#292933] dark:text-[#F8FAFC] outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-[#6CBE45] text-white text-xs font-extrabold whitespace-nowrap"
              >
                {lang === 'ar' ? 'بحث' : 'Go'}
              </button>
            </form>
          </div>
        )}

        {/* Tier 2: Desktop #006464 Teal Navigation Bar with #6CBE45 Categories Dropdown */}
        <div className="hidden lg:block bg-[#006464]/95 dark:bg-[#004E4E]/95 text-white backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 xl:gap-3">
              {/* Green Categories Hover/Click Trigger */}
              <div
                className="relative shrink-0"
                onMouseEnter={() => setCategoriesDropdownOpen(true)}
                onMouseLeave={() => setCategoriesDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCategoriesDropdownOpen((prev) => !prev)}
                  aria-expanded={categoriesDropdownOpen}
                  className={`flex items-center gap-2 bg-[#6CBE45] px-5 text-sm font-extrabold text-white transition-all duration-300 ease-out hover:bg-[#039D55] whitespace-nowrap ${
                    scrolled ? 'h-10' : 'h-11'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'الفئات' : 'Categories'}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      categoriesDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {categoriesDropdownOpen && (
                  <div
                    className={`nodsec-dropdown-in absolute top-full z-50 w-76 rounded-b-xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-2 text-[#292933] dark:text-[#F8FAFC] shadow-xl space-y-1 ${
                      isRTL ? 'right-0' : 'left-0'
                    }`}
                  >
                    {storeMainSections.map((sec) => {
                      const Icon = SECTION_ICONS[sec.id] || StoreGlyph;
                      const secCount = visibleProducts.filter(
                        (p) => p.mainSectionId === sec.id
                      ).length;
                      return (
                        <Link
                          key={sec.id}
                          to={`/store/category/${sec.slug}`}
                          onClick={() => setCategoriesDropdownOpen(false)}
                          className="flex w-full items-center justify-between rounded-lg border border-transparent px-3 py-2 text-sm font-bold transition-colors hover:border-[#EAECF0] dark:hover:border-[#2C3344] hover:bg-[#F9FAFB] dark:hover:bg-[#222836] hover:text-[#006464] dark:hover:text-[#ACEC98]"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#6CBE45]">
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="truncate">
                              {lang === 'ar' ? sec.nameAr : sec.nameEn}
                            </span>
                          </span>
                          <span className="font-tabular text-[11px] font-semibold text-[#667085] dark:text-[#94A3B8] shrink-0">
                            {secCount}
                          </span>
                        </Link>
                      );
                    })}

                    <div className="pt-1 border-t border-[#EAECF0] dark:border-[#2C3344]">
                      <Link
                        to="/store/category/all"
                        onClick={() => setCategoriesDropdownOpen(false)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-extrabold text-[#006464] dark:text-[#ACEC98] hover:bg-[#E9F5E3]/70 dark:hover:bg-[#006464]/30"
                      >
                        <span>{t('store.allProducts')}</span>
                        <span className="font-tabular">{visibleProducts.length}</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Concise Nav Links */}
              <nav className="flex items-center gap-1" aria-label={lang === 'ar' ? 'قائمة المتجر' : 'Store Navigation'}>
                <NavLink to="/store" end className={navLinkClass}>
                  <span>{lang === 'ar' ? 'رئيسية المتجر' : 'Store Home'}</span>
                </NavLink>

                <NavLink to="/store/category/all" className={navLinkClass}>
                  <span>{t('store.allProducts')}</span>
                </NavLink>

                <NavLink to="/store/offers" className={navLinkClass}>
                  <Percent className="w-3.5 h-3.5 text-[#ACEC98]" />
                  <span>{t('nav.offers')}</span>
                  {offersCount > 0 && (
                    <span className="font-tabular px-1.5 py-0.5 rounded bg-[#6CBE45] text-white text-[10px] font-extrabold leading-none">
                      {offersCount}
                    </span>
                  )}
                </NavLink>

                <NavLink to="/store/prescription" className={navLinkClass}>
                  <FileUp className="w-3.5 h-3.5 text-[#ACEC98]" />
                  <span>{t('nav.prescriptionOrder')}</span>
                </NavLink>

                <Link
                  to="/store/account?tab=orders"
                  className="px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-bold whitespace-nowrap shrink-0 text-white/90 hover:bg-white/10 hover:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Truck className="w-3.5 h-3.5 text-[#ACEC98]" />
                  <span>{lang === 'ar' ? 'تتبع طلبي' : 'Track Order'}</span>
                </Link>
              </nav>
            </div>

            {/* Right / End Action Cluster: Return to Clinic + Cart Drawer Trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-bold text-white whitespace-nowrap transition-colors"
              >
                <BackIcon className="w-3.5 h-3.5 text-[#ACEC98]" />
                <span>{lang === 'ar' ? 'العودة للمركز الطبي' : 'Return to Clinic'}</span>
              </Link>

              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={t('nav.cart')}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#6CBE45] hover:bg-[#039D55] text-white text-xs xl:text-sm font-extrabold whitespace-nowrap transition-colors shadow-xs"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="font-tabular">
                  {t('nav.cart')} ({cartCount})
                </span>
                {cartCount > 0 && (
                  <span className="font-tabular text-[#ECF8F1] font-semibold">
                    · {formatPrice(cartSubtotalYER)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* News Ticker Strip directly beneath the Store Header */}
      <StoreTopStrip />

      {/* Mobile Store Navigation Drawer (Emerald / Teal Identity) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileMenuOpen}
        aria-label={lang === 'ar' ? 'قائمة المتجر للجوال' : 'Mobile Store Navigation'}
      >
        <aside
          className={`relative z-10 w-[80vw] max-w-[320px] min-w-0 h-dvh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] overscroll-contain bg-gradient-to-b from-[#004E4E] via-[#006464] to-[#015555] border-e border-[#6CBE45]/30 shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-out ${
            mobileMenuOpen
              ? 'translate-x-0'
              : isRTL
              ? 'translate-x-full'
              : '-translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="px-3.5 py-3 border-b border-white/15 bg-[#004E4E] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <StoreLogoBadge size="sm" tone="light" />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-display font-extrabold text-sm truncate text-white">
                  {lang === 'ar' ? 'متجر نوديسك كلينك' : 'NODISC Store'}
                </span>
                <span className="text-[10px] font-bold truncate text-[#ACEC98]">
                  {lang === 'ar' ? 'صيدلية ورعاية متكاملة' : 'Online Pharmacy'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label={t('nav.closeMenu')}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3.5 space-y-4">
            <div className="pb-3 border-b border-white/15">
              <CustomSelect
                ariaLabel={t('common.currencyLabel')}
                size="sm"
                variant="store"
                mobileBottomSheet={false}
                value={currencyCode}
                onChange={setCurrencyCode}
                options={Object.entries(siteConfig.currency.exchangeRatesFromYER).map(
                  ([code, info]) => ({
                    value: code,
                    label: info.label,
                  })
                )}
                triggerClassName="!bg-[#004E4E] !border-white/25 !text-white min-h-[38px] py-1.5 px-2.5 text-xs rounded-xl"
              />
            </div>

            <nav className="space-y-1.5" aria-label={lang === 'ar' ? 'قائمة المتجر' : 'Store Menu'}>
              {[
                {
                  to: '/store',
                  label: lang === 'ar' ? 'رئيسية المتجر' : 'Store Home',
                  end: true,
                  icon: StoreGlyph,
                },
                {
                  to: '/store/category/all',
                  label: t('store.allProducts'),
                  icon: LayoutGrid,
                },
                {
                  to: '/store/offers',
                  label: `${t('nav.offers')} (${offersCount})`,
                  icon: Percent,
                },
                {
                  to: '/store/prescription',
                  label: t('nav.prescriptionOrder'),
                  icon: FileUp,
                },
                {
                  to: '/store/wishlist',
                  label: `${lang === 'ar' ? 'المفضلة' : 'Wishlist'} (${wishlistCount})`,
                  icon: Heart,
                },
                {
                  to: '/store/account',
                  label: lang === 'ar' ? 'حسابي، الطلبات ومنبه الدواء' : 'Account & Order Tracking',
                  icon: User,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group min-h-[42px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                        isActive
                          ? 'bg-[#6CBE45] text-white shadow-xs'
                          : 'text-white/90 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <span className="w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 bg-white/15">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-white/15 space-y-2">
              <p className="text-[11px] font-extrabold text-[#ACEC98] px-1">
                {lang === 'ar' ? 'أقسام المتجر الرئيسية' : 'Store Categories'}
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {storeMainSections.map((sec) => (
                  <Link
                    key={sec.id}
                    to={`/store/category/${sec.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#004E4E]/75 hover:bg-white/15 border border-white/10 text-xs font-bold text-white transition-colors"
                  >
                    {sec.image && (
                      <img
                        src={sec.image}
                        alt={sec.nameAr}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded object-cover border border-white/25 shrink-0"
                      />
                    )}
                    <span className="truncate">{lang === 'ar' ? sec.nameAr : sec.nameEn}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-3 border-t border-white/15 bg-[#004E4E] flex flex-col gap-2 shrink-0">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 px-3 rounded-xl bg-[#6CBE45] hover:bg-[#039D55] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <BackIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {lang === 'ar' ? 'العودة إلى المركز الطبي' : 'Return to Clinic'}
              </span>
            </Link>
          </div>
        </aside>

        <div
          className="flex-1 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      </div>
    </>
  );
};

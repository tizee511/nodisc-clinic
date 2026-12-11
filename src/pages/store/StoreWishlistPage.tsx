import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Heart, Percent, ShoppingBag, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useStoreUI } from '../../context/StoreUIContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { StoreProductHorizontalCard } from '../../components/store/StoreProductHorizontalCard';

export const StoreWishlistPage: React.FC = () => {
  const { lang, isRTL, t, products } = useLanguage();
  const { wishlist, clearWishlist, cartCount } = useClinic();
  const { openCartDrawer } = useStoreUI();

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const savedProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return wishlist
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [wishlist, products]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: t('nav.store'), to: '/store' },
            { label: lang === 'ar' ? 'القائمة المفضلة' : 'Favorites' },
          ]}
        />

        {/* Header Banner */}
        <div className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E9F5E3] dark:bg-[#006464]/45 border border-[#6CBE45]/40 text-[#6CBE45] flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6 fill-[#6CBE45]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display font-black text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC]">
                  {lang === 'ar' ? 'القائمة المفضلة' : 'My Favorites'}
                </h1>
                <span className="font-tabular text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
                  · {savedProducts.length}{' '}
                  {lang === 'ar'
                    ? savedProducts.length === 1
                      ? 'منتج'
                      : 'منتجات'
                    : savedProducts.length === 1
                    ? 'item'
                    : 'items'}
                </span>
              </div>
              <p className="text-sm text-[#667085] dark:text-[#94A3B8]">
                {lang === 'ar'
                  ? 'المنتجات الطبية ومستلزمات العناية التي قمت بحفظها للرجوع إليها لاحقاً أو إضافتها إلى سلة الطلبات.'
                  : 'Products and pharmacy essentials you saved for quick access later.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openCartDrawer}
              className="nodsec-btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold font-tabular"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {t('nav.cart')} ({cartCount})
              </span>
            </button>

            {savedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearWishlist}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] hover:border-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[#292933] dark:text-[#F8FAFC] hover:text-rose-700 text-xs sm:text-sm font-extrabold transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>{lang === 'ar' ? 'مسح القائمة' : 'Clear All'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-10 sm:p-14 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#6CBE45] flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-display font-extrabold text-xl text-[#292933] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'قائمتك المفضلة فارغة حالياً' : 'Your favorites list is empty'}
          </h2>
          <p className="text-sm text-[#667085] dark:text-[#94A3B8] max-w-md mx-auto">
            {lang === 'ar'
              ? 'يمكنك حفظ أي منتج يعجبك بالضغط على أيقونة القلب داخل صفحة المنتج أو بطاقات المتجر لتجده هنا في أي وقت.'
              : 'Tap the heart icon on any product page or store card to save items here for later.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/store"
              className="nodsec-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-extrabold"
            >
              <span>{lang === 'ar' ? 'تصفح المتجر' : 'Browse Store'}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <Link
              to="/store/offers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#6CBE45]/40 bg-[#E9F5E3] dark:bg-[#006464]/45 text-[#006464] dark:text-[#ACEC98] text-sm font-extrabold hover:bg-[#6CBE45] hover:text-white transition-colors"
            >
              <Percent className="w-4 h-4" />
              <span>{t('nav.offers')}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedProducts.map((prd) => (
            <StoreProductHorizontalCard key={prd.id} product={prd} />
          ))}
        </div>
      )}
    </div>
  );
};

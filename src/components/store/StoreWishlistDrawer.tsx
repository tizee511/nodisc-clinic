import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useStoreUI } from '../../context/StoreUIContext';
import { SafeImage } from '../SafeImage';

export const StoreWishlistDrawer: React.FC = () => {
  const { lang, isRTL, products } = useLanguage();
  const { wishlist, addToCart, removeFromWishlist, formatPrice } = useClinic();
  const { wishlistDrawerOpen, closeWishlistDrawer, openCartDrawer, openQuickView } = useStoreUI();

  useEffect(() => {
    if (!wishlistDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWishlistDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [wishlistDrawerOpen, closeWishlistDrawer]);

  if (!wishlistDrawerOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id) && p.visible !== false);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#292933]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'قائمة الرغبات والمفضلة' : 'Favorites Wishlist'}
      onClick={closeWishlistDrawer}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`${
          isRTL ? 'nodsec-drawer-left' : 'nodsec-drawer-right'
        } relative flex h-full w-[88%] max-w-md flex-col bg-[#F7F8FA] dark:bg-[#141720] shadow-2xl`}
      >
        <div className="flex items-center justify-between gap-2 bg-gradient-to-l from-[#006464] to-[#004E4E] px-4 py-3.5 text-white shadow-xs shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <Heart className="w-4 h-4 text-[#ACEC98] fill-[#ACEC98]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-extrabold truncate">
                {lang === 'ar' ? `المفضلة (${savedProducts.length})` : `Wishlist (${savedProducts.length})`}
              </h2>
              <p className="text-[11px] font-semibold text-[#ACEC98] truncate">
                {lang === 'ar' ? 'منتجاتك المحفوظة للطلب لاحقاً' : 'Your saved health & care picks'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeWishlistDrawer}
            aria-label={lang === 'ar' ? 'إغلاق المفضلة' : 'Close Wishlist'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98]">
                <Heart className="w-8 h-8" />
              </span>
              <p className="text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'لا توجد منتجات محفوظة في المفضلة حالياً.' : 'No saved items yet.'}
              </p>
              <Link
                to="/store/category/all"
                onClick={closeWishlistDrawer}
                className="nodsec-btn-primary rounded-xl px-5 py-2.5 text-xs font-extrabold text-white"
              >
                {lang === 'ar' ? 'استكشاف المنتجات' : 'Explore Products'}
              </Link>
            </div>
          ) : (
            savedProducts.map((prod) => (
              <div
                key={prod.id}
                className="flex gap-3 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-3 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    closeWishlistDrawer();
                    openQuickView(prod);
                  }}
                  className="w-20 h-20 shrink-0 overflow-hidden rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720]"
                >
                  <SafeImage src={prod.image} alt={prod.name} aspectClass="h-full w-full" />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeWishlistDrawer();
                        openQuickView(prod);
                      }}
                      className="text-start text-xs sm:text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] hover:text-[#006464] line-clamp-2"
                    >
                      {prod.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(prod.id)}
                      aria-label={lang === 'ar' ? 'إزالة من المفضلة' : 'Remove'}
                      className="p-1 text-[#98A2B3] hover:text-rose-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <span className="font-tabular text-xs sm:text-sm font-black text-[#006464] dark:text-[#ACEC98]">
                      {formatPrice(prod.priceYER)}
                    </span>
                    <button
                      type="button"
                      disabled={!prod.inStock}
                      onClick={() => {
                        const res = addToCart(prod.id, 1, prod.options?.[0]);
                        if (res.ok) openCartDrawer();
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#6CBE45] hover:bg-[#039D55] disabled:bg-[#98A2B3] px-3 py-1.5 text-[11px] font-extrabold text-white transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'نقل للسلة' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-4 shrink-0">
          <Link
            to="/store/wishlist"
            onClick={closeWishlistDrawer}
            className="w-full min-h-[42px] rounded-xl bg-[#006464] hover:bg-[#004E4E] text-white text-xs font-extrabold inline-flex items-center justify-center transition-colors"
          >
            {lang === 'ar' ? 'فتح صفحة المفضلة الكاملة' : 'Open Full Wishlist Page'}
          </Link>
        </div>
      </aside>
    </div>
  );
};

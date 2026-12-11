import React, { useMemo, useState } from 'react';
import { Check, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { useDataStore } from '../../context/DataStoreContext';
import { cleanSupplierName, useStoreUI } from '../../context/StoreUIContext';
import { Product } from '../../types/clinic';
import { SafeImage } from '../SafeImage';
import { getAvailableStock } from './StockStatusBadge';

interface StoreProductHorizontalCardProps {
  product: Product;
  className?: string;
}

export const StoreProductHorizontalCard: React.FC<StoreProductHorizontalCardProps> = ({
  product,
  className = '',
}) => {
  const { lang, isRTL, productCategories, storeMainSections, t } = useLanguage();
  const {
    cart,
    addToCart,
    updateCartQuantity,
    formatPrice,
    isInWishlist,
    toggleWishlist,
  } = useClinic();
  const { getProductReviews } = useDataStore();
  const { openQuickView } = useStoreUI();

  const [justAdded, setJustAdded] = useState(false);

  const defaultOption = product.options?.[0];
  const availableStock = getAvailableStock(product);
  const outOfStock = !product.inStock || availableStock <= 0;

  const cartItem = cart.find(
    (item) => item.productId === product.id && item.selectedOption === defaultOption
  );
  const qtyInCart = cartItem?.quantity || 0;
  const inWishlist = isInWishlist(product.id);

  const hasDiscount =
    product.originalPriceYER !== undefined && product.originalPriceYER > product.priceYER;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPriceYER! - product.priceYER) / product.originalPriceYER!) * 100)
    : 0;

  const reviews = getProductReviews(product.id);
  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const category = productCategories.find((c) => c.id === product.categoryId);
  const mainSection = storeMainSections.find((s) => s.id === product.mainSectionId);
  const supplierLabel = cleanSupplierName(product.supplier);

  const handleOpen = () => {
    openQuickView(product);
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    const res = addToCart(product.id, 1, defaultOption);
    if (res.ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1100);
    }
  };

  return (
    <article
      aria-disabled={outOfStock || undefined}
      onClick={outOfStock ? undefined : handleOpen}
      className={`aura-card-box group relative flex overflow-hidden border shadow-xs ${
        outOfStock
          ? 'select-none border-[#D0D5DD] dark:border-[#2C3344] bg-[#EAECEF] dark:bg-[#191C26]'
          : 'cursor-pointer border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C]'
      } ${className}`}
    >
      {/* Left / Start Image Column */}
      <div
        className={`relative w-32 sm:w-36 shrink-0 overflow-hidden ${
          outOfStock ? 'bg-[#E5E7EB] dark:bg-[#141720]' : 'bg-[#F9FAFB] dark:bg-[#141720]'
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpen();
          }}
          aria-label={lang === 'ar' ? `معاينة ${product.name}` : `Preview ${product.name}`}
          className="block h-full w-full"
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            aspectClass="h-full min-h-[172px] w-full"
            className={`transition-transform duration-500 ${
              isRTL ? 'rounded-r-[12px]' : 'rounded-l-[12px]'
            } ${outOfStock ? 'grayscale opacity-70' : 'group-hover:scale-105'}`}
          />
        </button>

        {outOfStock && (
          <span
            className={`absolute top-2 z-10 rounded-md bg-[#4B5563]/90 px-2 py-0.5 text-[10px] font-bold text-white ${
              isRTL ? 'right-1.5' : 'left-1.5'
            }`}
          >
            {t('store.product.outOfStock')}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-pressed={inWishlist}
          aria-label={
            inWishlist
              ? lang === 'ar'
                ? `إزالة ${product.name} من المفضلة`
                : `Remove ${product.name} from wishlist`
              : lang === 'ar'
              ? `إضافة ${product.name} إلى المفضلة`
              : `Add ${product.name} to wishlist`
          }
          className={`aura-hov-heart absolute top-2 z-10 flex h-8 w-8 items-center justify-center rounded-[24%] bg-white/95 dark:bg-[#1B202C]/90 shadow-xs ${
            isRTL ? 'left-2' : 'right-2'
          } ${
            inWishlist
              ? 'text-[#6CBE45] bg-[#E9F5E3] dark:bg-[#006464]/50'
              : 'text-[#34951B] dark:text-[#ACEC98]'
          }`}
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-[#6CBE45]' : ''}`} />
        </button>

        {discountPct > 0 && (
          <span
            dir="ltr"
            className={`font-tabular absolute bottom-2 z-10 rounded-md bg-[#6CBE45] px-2 py-0.5 text-[11px] font-extrabold text-white shadow-xs ${
              isRTL ? 'right-2' : 'left-2'
            }`}
          >
            -{discountPct}%
          </span>
        )}
      </div>

      {/* Right / End Product Details Column */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4 min-w-0">
        <div>
          {/* Top Supplier & Real Rating Row */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#667085] dark:text-[#94A3B8]">
            <span className="font-extrabold text-[#006464] dark:text-[#ACEC98] truncate">
              {supplierLabel || category?.nameAr || mainSection?.nameAr}
            </span>

            {reviews.length > 0 && (
              <span className="inline-flex shrink-0 items-center gap-0.5 text-[#F79009]">
                <Star className="h-3 w-3 fill-[#F79009]" />
                <span className="font-tabular font-bold">{avgRating.toFixed(1)}</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            className={`mt-1.5 text-sm font-extrabold leading-snug line-clamp-2 ${
              outOfStock
                ? 'text-[#667085] dark:text-[#94A3B8]'
                : 'text-[#292933] dark:text-[#F8FAFC] group-hover:text-[#006464] dark:group-hover:text-[#ACEC98] transition-colors'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="text-start w-full"
            >
              {product.name}
            </button>
          </h3>

          {/* Category + Rx Meta */}
          <p className="mt-1 text-[11px] text-[#667085] dark:text-[#94A3B8] truncate">
            {category?.nameAr || mainSection?.nameAr}
            {product.unit ? ` · ${product.unit}` : ''}
            {product.requiresNote
              ? lang === 'ar'
                ? ' · يستلزم إشرافاً'
                : ' · Rx Guidance'
              : ''}
          </p>
        </div>

        {/* Bottom Price + Stepper / Add Button */}
        <div className="mt-3 pt-2.5 border-t border-[#EAECF0] dark:border-[#2C3344] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-tabular block text-sm sm:text-base font-black text-[#006464] dark:text-[#ACEC98] truncate">
              {formatPrice(product.priceYER)}
            </span>
            {hasDiscount && (
              <span className="font-tabular block text-[11px] text-[#98A2B3] line-through truncate">
                {formatPrice(product.originalPriceYER!)}
              </span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="px-2.5 py-1.5 rounded-xl border border-[#D0D5DD] dark:border-[#3A4257] text-[11px] font-bold text-[#667085] dark:text-[#CBD5E1] whitespace-nowrap shrink-0"
            >
              {lang === 'ar' ? 'التفاصيل' : 'Details'}
            </button>
          ) : qtyInCart > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center rounded-xl border border-[#6CBE45]/50 bg-[#E9F5E3] dark:bg-[#006464]/45 p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, defaultOption, qtyInCart - 1)}
                aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#006464] dark:text-[#ACEC98] hover:bg-white dark:hover:bg-[#1B202C] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-tabular min-w-[26px] text-center text-xs font-extrabold text-[#006464] dark:text-white">
                {qtyInCart}
              </span>
              <button
                type="button"
                disabled={qtyInCart >= availableStock}
                onClick={() => addToCart(product.id, 1, defaultOption)}
                aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#006464] dark:text-[#ACEC98] hover:bg-white dark:hover:bg-[#1B202C] disabled:opacity-40 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddClick}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-white transition-all whitespace-nowrap shrink-0 ${
                justAdded
                  ? 'bg-[#039D55] shadow-xs'
                  : 'bg-[#6CBE45] hover:bg-[#039D55] shadow-xs'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('store.product.addedFeedback')}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'أضف للسلة' : 'Add'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

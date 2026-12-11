import React, { useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Product } from '../../types/clinic';
import { StoreProductRowCarousel } from './StoreProductRowCarousel';

interface RelatedProductsCarouselProps {
  currentProduct: Product;
}

const COMPLEMENTARY_SECTIONS: Record<string, string[]> = {
  'sec-rehab-equipment': ['sec-medical-supplies', 'sec-vitamins-supplements'],
  'sec-medical-supplies': ['sec-rehab-equipment', 'sec-vitamins-supplements'],
  'sec-mother-baby': ['sec-vitamins-supplements', 'sec-beauty-care'],
  'sec-vitamins-supplements': ['sec-beauty-care', 'sec-medical-supplies'],
  'sec-beauty-care': ['sec-vitamins-supplements', 'sec-mother-baby'],
};

export const RelatedProductsCarousel: React.FC<RelatedProductsCarouselProps> = ({
  currentProduct,
}) => {
  const { lang, products, productCategories, storeMainSections } = useLanguage();

  const relatedProducts = useMemo(() => {
    const complementaryIds = COMPLEMENTARY_SECTIONS[currentProduct.mainSectionId] || [];

    return products
      .filter((p) => p.id !== currentProduct.id && p.visible !== false)
      .map((p) => {
        let score = 0;
        if (p.categoryId === currentProduct.categoryId) score += 100;
        else if (p.mainSectionId === currentProduct.mainSectionId) score += 50;
        else if (complementaryIds.includes(p.mainSectionId)) score += 25;

        if (p.inStock) score += 5;
        if (p.featured) score += 2;
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.product);
  }, [products, currentProduct.id, currentProduct.categoryId, currentProduct.mainSectionId]);

  if (relatedProducts.length === 0) return null;

  const currentCategory = productCategories.find((c) => c.id === currentProduct.categoryId);
  const currentSection = storeMainSections.find((s) => s.id === currentProduct.mainSectionId);
  const browseTarget = currentCategory || currentSection;

  return (
    <StoreProductRowCarousel
      eyebrow={lang === 'ar' ? 'اختيارات متوافقة' : 'RELATED PICKS'}
      title={lang === 'ar' ? 'منتجات مرتبطة بهذا المنتج' : 'Related Products'}
      subtitle={
        lang === 'ar'
          ? `منتجات ومستلزمات مترابطة ضمن ${currentCategory?.nameAr || currentSection?.nameAr || 'نفس التخصص'}`
          : `Curated alternatives and companions in ${currentCategory?.nameEn || currentSection?.nameEn || 'this section'}`
      }
      products={relatedProducts}
      viewAllTo={browseTarget ? `/store/category/${browseTarget.slug}` : '/store/category/all'}
      viewAllLabel={
        browseTarget
          ? lang === 'ar'
            ? `تصفح ${browseTarget.nameAr}`
            : `Browse ${browseTarget.nameEn}`
          : lang === 'ar'
          ? 'تصفح الكل'
          : 'Browse All'
      }
    />
  );
};

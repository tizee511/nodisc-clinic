import React, { createContext, useCallback, useContext, useState } from 'react';
import { Product } from '../types/clinic';

export function cleanSupplierName(supplier?: string): string {
  if (!supplier) return '';
  return supplier
    .replace(/\(\s*مورد\s+تجريبي\s*\)/gi, '')
    .replace(/\(\s*demo\s+supplier\s*\)/gi, '')
    .trim();
}

interface StoreUIContextValue {
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;

  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;

  wishlistDrawerOpen: boolean;
  openWishlistDrawer: () => void;
  closeWishlistDrawer: () => void;

  barcodeScannerOpen: boolean;
  openBarcodeScanner: () => void;
  closeBarcodeScanner: () => void;

  pharmacistConsultOpen: boolean;
  pharmacistConsultProduct: Product | null;
  openPharmacistConsult: (product?: Product | null) => void;
  closePharmacistConsult: () => void;
}

const StoreUIContext = createContext<StoreUIContextValue | null>(null);

export const StoreUIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [pharmacistConsultOpen, setPharmacistConsultOpen] = useState(false);
  const [pharmacistConsultProduct, setPharmacistConsultProduct] = useState<Product | null>(null);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const openCartDrawer = useCallback(() => {
    setWishlistDrawerOpen(false);
    setCartDrawerOpen(true);
  }, []);

  const closeCartDrawer = useCallback(() => {
    setCartDrawerOpen(false);
  }, []);

  const openWishlistDrawer = useCallback(() => {
    setCartDrawerOpen(false);
    setWishlistDrawerOpen(true);
  }, []);

  const closeWishlistDrawer = useCallback(() => {
    setWishlistDrawerOpen(false);
  }, []);

  const openBarcodeScanner = useCallback(() => {
    setBarcodeScannerOpen(true);
  }, []);

  const closeBarcodeScanner = useCallback(() => {
    setBarcodeScannerOpen(false);
  }, []);

  const openPharmacistConsult = useCallback((product?: Product | null) => {
    setPharmacistConsultProduct(product || null);
    setPharmacistConsultOpen(true);
  }, []);

  const closePharmacistConsult = useCallback(() => {
    setPharmacistConsultOpen(false);
    setPharmacistConsultProduct(null);
  }, []);

  return (
    <StoreUIContext.Provider
      value={{
        quickViewProduct,
        openQuickView,
        closeQuickView,
        cartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        wishlistDrawerOpen,
        openWishlistDrawer,
        closeWishlistDrawer,
        barcodeScannerOpen,
        openBarcodeScanner,
        closeBarcodeScanner,
        pharmacistConsultOpen,
        pharmacistConsultProduct,
        openPharmacistConsult,
        closePharmacistConsult,
      }}
    >
      {children}
    </StoreUIContext.Provider>
  );
};

export const useStoreUI = () => {
  const ctx = useContext(StoreUIContext);
  if (!ctx) {
    throw new Error('useStoreUI must be used within StoreUIProvider');
  }
  return ctx;
};

import React from 'react';
import { useStoreUI } from '../../context/StoreUIContext';
import { StoreQuickViewModal } from './StoreQuickViewModal';
import { StoreCartDrawer } from './StoreCartDrawer';
import { StoreWishlistDrawer } from './StoreWishlistDrawer';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { PharmacistConsultModal } from './PharmacistConsultModal';

export const StoreGlobalOverlays: React.FC = () => {
  const {
    barcodeScannerOpen,
    closeBarcodeScanner,
    pharmacistConsultOpen,
    pharmacistConsultProduct,
    closePharmacistConsult,
  } = useStoreUI();

  return (
    <>
      <StoreQuickViewModal />
      <StoreCartDrawer />
      <StoreWishlistDrawer />
      <BarcodeScannerModal isOpen={barcodeScannerOpen} onClose={closeBarcodeScanner} />
      <PharmacistConsultModal
        isOpen={pharmacistConsultOpen}
        onClose={closePharmacistConsult}
        productName={pharmacistConsultProduct?.name}
        productBarcode={pharmacistConsultProduct?.barcode}
      />
    </>
  );
};

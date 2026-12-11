import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Check,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  VideoOff,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { calculateProductLoyaltyPoints, useClinic } from '../../context/ClinicContext';
import { SafeImage } from '../SafeImage';
import { StockStatusBadge } from './StockStatusBadge';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<{ rawValue?: string }[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, onClose }) => {
  const { lang, products, productCategories } = useLanguage();
  const { addToCart, formatPrice } = useClinic();

  const [barcodeInput, setBarcodeInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCameraError(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCameraScan = async () => {
    setCameraError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        lang === 'ar'
          ? 'المتصفح الحالي لا يدعم الوصول المباشر للكاميرا؛ يمكنك كتابة أو لصق رقم الباركود أدناه.'
          : 'Camera access is not supported in this browser; please enter or paste the barcode below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });

      if (window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a'],
        });
        const tick = async () => {
          if (!videoRef.current || !streamRef.current) return;
          try {
            if (videoRef.current.readyState >= 2) {
              const found = await detector.detect(videoRef.current);
              if (found && found[0]?.rawValue) {
                setBarcodeInput(found[0].rawValue.trim());
                stopCamera();
                return;
              }
            }
          } catch {
            // ignore frame detection error
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setCameraError(
          lang === 'ar'
            ? 'الكاميرا مفتوحة للمعاينة؛ في حال عدم القراءة التلقائية اكتب رقم الباركود يدوياً.'
            : 'Camera preview is open; if auto-scan is unsupported here, enter the barcode manually.'
        );
      }
    } catch {
      setCameraError(
        lang === 'ar'
          ? 'تعذر تشغيل الكاميرا أو لم يُمنح الإذن؛ يمكنك البحث بكتابة رمز الباركود مباشرة.'
          : 'Unable to access camera; please search by entering the barcode code below.'
      );
    }
  };

  const quickSampleBarcodes = useMemo(
    () =>
      products
        .filter((p) => Boolean(p.barcode))
        .slice(0, 5)
        .map((p) => ({ barcode: p.barcode!, name: p.name })),
    [products]
  );

  const matchedProducts = useMemo(() => {
    const q = barcodeInput.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  }, [barcodeInput, products]);

  const handleQuickAdd = (productId: string, option?: string) => {
    const res = addToCart(productId, 1, option);
    if (res.ok) {
      setJustAddedId(productId);
      setTimeout(() => setJustAddedId(null), 1500);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#292933]/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'البحث بالباركود' : 'Barcode Search'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#1B202C] rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#004E4E] via-[#006464] to-[#015555] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-[#ACEC98]/35 inline-flex items-center justify-center">
              <QrCode className="w-5 h-5 text-[#ACEC98]" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-base sm:text-lg leading-tight">
                {lang === 'ar' ? 'البحث والمسح بالباركود' : 'Barcode Lookup & Scanner'}
              </h2>
              <p className="text-[11px] text-[#ACEC98]">
                {lang === 'ar'
                  ? 'امسح عبوة المنتج بالكاميرا أو أدخل رمز الباركود للوصول الفوري'
                  : 'Scan product barcode with camera or type the barcode number'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[78dvh] overflow-y-auto">
          {/* Barcode Input + Camera Toggle */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#667085] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                dir="ltr"
                autoFocus
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: ND-1001 أو ND-5001' : 'e.g. ND-1001 or ND-5001'}
                className="w-full min-h-[44px] ps-10 pe-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] font-mono text-sm focus:border-[#6CBE45] focus:outline-none"
              />
            </div>

            {cameraActive ? (
              <button
                type="button"
                onClick={stopCamera}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <VideoOff className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إيقاف الكاميرا' : 'Stop Camera'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startCameraScan}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#006464] hover:bg-[#039D55] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>{lang === 'ar' ? 'مسح بالكاميرا' : 'Scan with Camera'}</span>
              </button>
            )}
          </div>

          {cameraActive && (
            <div className="relative rounded-xl overflow-hidden border border-[#6CBE45]/50 bg-slate-950 aspect-video max-h-56">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-[#6CBE45]/80 rounded-xl flex items-end justify-center p-2">
                <span className="px-2.5 py-1 rounded bg-slate-900/80 text-[#ACEC98] text-[11px] font-semibold">
                  {lang === 'ar' ? 'وجّه الكاميرا نحو رمز الباركود' : 'Point camera at product barcode'}
                </span>
              </div>
            </div>
          )}

          {cameraError && (
            <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
              {cameraError}
            </p>
          )}

          {/* Quick Sample Barcodes */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#667085] dark:text-[#94A3B8] block">
              {lang === 'ar' ? 'تجربة سريعة بأكواد منتجات الصيدلية:' : 'Quick test barcodes:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickSampleBarcodes.map((sample) => (
                <button
                  key={sample.barcode}
                  type="button"
                  onClick={() => setBarcodeInput(sample.barcode)}
                  className="px-2.5 py-1 rounded-lg bg-[#E9F5E3] dark:bg-[#006464]/35 border border-[#6CBE45]/35 hover:border-[#6CBE45] text-xs font-mono font-bold text-[#006464] dark:text-[#ACEC98] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span dir="ltr">{sample.barcode}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lookup Results */}
          {barcodeInput.trim() && (
            <div className="space-y-2.5 pt-3 border-t border-[#EAECF0] dark:border-[#2C3344]">
              {matchedProducts.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <p className="text-sm font-bold text-[#292933] dark:text-[#F1F5F9]">
                    {lang === 'ar'
                      ? 'لم يتم العثور على منتج مطابق لهذا الباركود'
                      : 'No product found matching this barcode'}
                  </p>
                  <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                    {lang === 'ar'
                      ? 'يمكنك إرسال وصفة طبية أو سؤال الصيدلي لتوفير المنتج.'
                      : 'You can submit a prescription or consult our pharmacist.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {matchedProducts.slice(0, 6).map((prd) => {
                    const cat = productCategories.find((c) => c.id === prd.categoryId);
                    const pts = calculateProductLoyaltyPoints(prd.priceYER);
                    const added = justAddedId === prd.id;
                    return (
                      <div
                        key={prd.id}
                        className="p-3.5 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F7F8FA] dark:bg-[#141720] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SafeImage
                            src={prd.image}
                            alt={prd.name}
                            aspectClass="w-16 h-14 shrink-0 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-white"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              {prd.barcode && (
                                <span
                                  dir="ltr"
                                  className="px-1.5 py-0.5 rounded bg-[#E9F5E3] dark:bg-[#006464]/40 font-mono font-bold text-[#006464] dark:text-[#ACEC98]"
                                >
                                  {prd.barcode}
                                </span>
                              )}
                              <span className="text-[#006464] dark:text-[#6CBE45] font-semibold">
                                {lang === 'ar' ? cat?.nameAr : cat?.nameEn || cat?.nameAr}
                              </span>
                              <StockStatusBadge product={prd} />
                            </div>
                            <Link
                              to={`/store/product/${prd.slug}`}
                              onClick={onClose}
                              className="font-display font-extrabold text-sm text-[#292933] dark:text-[#F1F5F9] hover:text-[#006464] dark:hover:text-[#ACEC98] block truncate"
                            >
                              {prd.name}
                            </Link>
                            <div className="flex items-center gap-2.5 text-xs">
                              <span className="font-extrabold text-[#006464] dark:text-[#ACEC98] font-tabular">
                                {formatPrice(prd.priceYER)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#039D55] dark:text-[#6CBE45] font-bold">
                                <Sparkles className="w-3 h-3" />+{pts}{' '}
                                {lang === 'ar' ? 'نقطة ولاء' : 'pts'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            to={`/store/product/${prd.slug}`}
                            onClick={onClose}
                            className="px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] text-xs font-bold text-[#292933] dark:text-[#E2E8F0] hover:border-[#006464]"
                          >
                            {lang === 'ar' ? 'التفاصيل' : 'Details'}
                          </Link>
                          <button
                            type="button"
                            disabled={!prd.inStock}
                            onClick={() => handleQuickAdd(prd.id, prd.options?.[0])}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1.5 transition-colors ${
                              added
                                ? 'bg-[#039D55]'
                                : 'bg-[#6CBE45] hover:bg-[#039D55] disabled:opacity-40'
                            }`}
                          >
                            {added ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'أُضيف' : 'Added'}</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'أضف للسلة' : 'Add'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

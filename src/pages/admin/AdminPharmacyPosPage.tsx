import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Pill,
  Plus,
  Printer,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Modal,
  PageHeader,
  PermissionGuard,
  StatCard,
  ToastBanner,
} from '../../components/admin/ui';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { selectFefoBatches } from '../../services/erpEngines';
import { PosSaleRecord } from '../../types/adminErp';
import { CustomSelect } from '../../components/ui/select';

export const AdminPharmacyPosPage: React.FC = () => {
  const { products, currentUser } = useDataStore();
  const {
    warehouses,
    batches,
    posShifts,
    setPosShifts,
    posSales,
    coupons,
    completePosSale,
  } = useAdminErp();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('WH-PHARM');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState('عميل صيدلية مباشر');
  const [couponCode, setCouponCode] = useState('');
  const [manualDiscount, setManualDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'epayment' | 'split'>('cash');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [lastReceipt, setLastReceipt] = useState<PosSaleRecord | null>(null);

  const openShift = posShifts.find((s) => s.status === 'open');
  const selectedWarehouse = warehouses.find((w) => w.id === selectedWarehouseId) || warehouses[0];

  const catalogWithFefo = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.barcode || p.id).toLowerCase().includes(q) ||
          (p.supplier || '').toLowerCase().includes(q)
      )
      .map((p) => {
        const fefo = selectFefoBatches(batches, p.id, 1, selectedWarehouseId);
        const expiredQty = batches
          .filter(
            (b) =>
              b.productId === p.id &&
              b.warehouseId === selectedWarehouseId &&
              b.status === 'expired'
          )
          .reduce((s, b) => s + b.quantity, 0);
        return {
          product: p,
          availableValid: fefo.availableQty,
          earliestBatch: fefo.allocations[0],
          expiredQty,
        };
      });
  }, [products, batches, selectedWarehouseId, searchQuery]);

  const addToCart = (productId: string) => {
    const currentInCart = cart.find((c) => c.productId === productId)?.quantity || 0;
    const check = selectFefoBatches(batches, productId, currentInCart + 1, selectedWarehouseId);
    if (!check.ok) {
      setToast({ type: 'error', text: check.error || 'لا تتوفر دفعة صالحة في هذا المستودع.' });
      return;
    }
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === productId);
      if (exists) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const subtotalYER = cart.reduce((s, item) => {
    const p = products.find((x) => x.id === item.productId);
    return s + (p?.priceYER || 0) * item.quantity;
  }, 0);

  const matchedCoupon = coupons.find(
    (c) => c.active && c.code.toUpperCase() === couponCode.trim().toUpperCase()
  );
  const couponDiscount =
    matchedCoupon && subtotalYER >= matchedCoupon.minOrderYER
      ? matchedCoupon.discountType === 'percent'
        ? Math.round((subtotalYER * matchedCoupon.discountValue) / 100)
        : matchedCoupon.discountValue
      : 0;

  const totalDiscount = Math.min(subtotalYER, manualDiscount + couponDiscount);
  const netTotalYER = Math.max(0, subtotalYER - totalDiscount);

  const handleOpenNewShift = () => {
    setPosShifts((prev) => [
      {
        id: `SHF-${Date.now().toString().slice(-4)}`,
        shiftNumber: `POS-SHF-${Math.floor(1000 + Math.random() * 8999)}`,
        branchId: selectedWarehouse?.branchId || 'sanaa-ibn-sina-primary',
        cashierName: currentUser?.name || 'الصيدلي',
        openedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        openingFloatYER: 50000,
        cashSalesYER: 0,
        epaymentSalesYER: 0,
        status: 'open',
      },
      ...prev,
    ]);
    setToast({ type: 'success', text: lang === 'ar' ? 'تم فتح وردية كاشير جديدة.' : 'POS shift opened.' });
  };

  const handleCloseShift = () => {
    if (!openShift) return;
    setPosShifts((prev) =>
      prev.map((s) =>
        s.id === openShift.id
          ? {
              ...s,
              status: 'closed',
              closedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : s
      )
    );
    setToast({
      type: 'success',
      text: lang === 'ar' ? `تم إغلاق وترحيل الوردية ${openShift.shiftNumber}` : 'Shift closed.',
    });
  };

  const handleCheckout = () => {
    if (!openShift) {
      setToast({ type: 'error', text: lang === 'ar' ? 'يرجى فتح وردية أولًا.' : 'Open a POS shift first.' });
      return;
    }
    const res = completePosSale({
      shiftId: openShift.id,
      branchId: selectedWarehouse?.branchId || 'sanaa-ibn-sina-primary',
      warehouseId: selectedWarehouseId,
      customerName,
      items: cart,
      discountYER: totalDiscount,
      paymentMethod,
    });
    if (!res.ok || !res.sale) {
      setToast({ type: 'error', text: res.error || 'تعذر إتمام البيع.' });
      return;
    }
    setCart([]);
    setCouponCode('');
    setManualDiscount(0);
    setLastReceipt(res.sale);
    setToast({
      type: 'success',
      text:
        lang === 'ar'
          ? `تم إصدار الفاتورة ${res.sale.receiptNumber} وخصم الدفعة FEFO وتسجيل القيد المحاسبي.`
          : `Sale ${res.sale.receiptNumber} posted with FEFO deduction.`,
    });
  };

  return (
    <AdminLayout titleAr="نقطة بيع الصيدلية POS" titleEn="Pharmacy POS">
      <PermissionGuard permission="manage_pos">
        {toast && <ToastBanner type={toast.type} message={toast.text} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="نقطة البيع المباشرة للصيدلية (FEFO + ترحيل مالي فوري)"
          titleEn="Clinical Pharmacy Point of Sale (FEFO & Auto-Ledger)"
          subtitleAr="صرف الدفعات الأقرب انتهاءً تلقائيًا ومنع صرف أي دفعة منتهية الصلاحية."
          subtitleEn="Automatic First-Expired-First-Out batch deduction with expired-batch lock."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-[190px]">
                <CustomSelect
                  ariaLabel="POS Warehouse"
                  size="sm"
                  mobileBottomSheet={false}
                  value={selectedWarehouseId}
                  onChange={(val) => {
                    setSelectedWarehouseId(val);
                    setCart([]);
                  }}
                  options={warehouses.map((w) => ({
                    value: w.id,
                    label: lang === 'ar' ? w.nameAr : w.nameEn,
                  }))}
                />
              </div>
              {openShift ? (
                <button
                  type="button"
                  onClick={handleCloseShift}
                  className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  {lang === 'ar' ? `إغلاق وردية ${openShift.shiftNumber}` : `Close ${openShift.shiftNumber}`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenNewShift}
                  className="px-3 py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] text-white text-xs font-semibold"
                >
                  {lang === 'ar' ? 'فتح وردية كاشير' : 'Open POS Shift'}
                </button>
              )}
            </div>
          }
        />

        {/* Shift Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'الوردية النشطة' : 'Active Shift'}
            value={openShift ? openShift.shiftNumber : lang === 'ar' ? 'مغلقة' : 'Closed'}
            subtitle={openShift ? openShift.cashierName : lang === 'ar' ? 'افتح وردية للبدء' : 'Open to sell'}
            icon={Pill}
            domain="pharmacy"
          />
          <StatCard
            title={lang === 'ar' ? 'مبيعات الكاش بالوردية' : 'Shift Cash Sales'}
            value={formatPrice(openShift?.cashSalesYER || 0)}
            icon={Receipt}
            domain="finance"
          />
          <StatCard
            title={lang === 'ar' ? 'المبيعات الإلكترونية' : 'Shift E-Payments'}
            value={formatPrice(openShift?.epaymentSalesYER || 0)}
            icon={CheckCircle2}
            domain="medical"
          />
        </div>

        {/* Main POS Split Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Catalog Grid */}
          <div className="xl:col-span-7 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'بحث سريع بالاسم أو SKU أو الباركود...'
                    : 'Search product by name or SKU...'
                }
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-[#334155] text-xs bg-slate-50 dark:bg-[#0F172A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto">
              {catalogWithFefo.map(({ product, availableValid, earliestBatch, expiredQty }) => (
                <div
                  key={product.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-[#334155] flex flex-col justify-between gap-3 hover:border-[#006464]/50 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#006464] dark:text-[#6CBE45]">
                        {product.barcode || product.id}
                      </span>
                      <span className="font-bold text-xs text-slate-900 dark:text-white tabular-nums">
                        {formatPrice(product.priceYER)}
                      </span>
                    </div>
                    <p className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2">
                      {product.name}
                    </p>
                    {earliestBatch ? (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {lang === 'ar'
                          ? `دفعة FEFO: ${earliestBatch.batchNumber} (${availableValid} متاح · ${earliestBatch.expiryDate})`
                          : `FEFO: ${earliestBatch.batchNumber} (${availableValid} · exp ${earliestBatch.expiryDate})`}
                      </p>
                    ) : (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        {expiredQty > 0
                          ? lang === 'ar'
                            ? `مقفل: ${expiredQty} وحدة منتهية الصلاحية`
                            : `Locked: ${expiredQty} expired`
                          : lang === 'ar'
                          ? 'غير متوفر بهذا المستودع'
                          : 'Out of stock in warehouse'}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={availableValid <= 0}
                    onClick={() => addToCart(product.id)}
                    className="w-full py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إضافة للفاتورة' : 'Add to Receipt'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cart & Checkout Panel */}
          <div className="xl:col-span-5 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 sm:p-5 space-y-4 shadow-xs h-fit">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {lang === 'ar' ? 'فاتورة البيع المباشر' : 'POS Current Receipt'}
            </h2>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'ar' ? 'اسم المراجع / العميل' : 'Customer / Patient'}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
              />
            </div>

            {cart.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-[#334155] rounded-xl">
                {lang === 'ar' ? 'اختر أصنافًا من القائمة لبدء الفاتورة' : 'Select items from catalog to build receipt'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#334155]">
                {cart.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  return (
                    <div key={item.productId} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {formatPrice(p.priceYER)} × {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev
                                .map((c) =>
                                  c.productId === item.productId
                                    ? { ...c, quantity: c.quantity - 1 }
                                    : c
                                )
                                .filter((c) => c.quantity > 0)
                            )
                          }
                          className="p-1 rounded border border-slate-200 dark:border-[#334155]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(item.productId)}
                          className="p-1 rounded border border-slate-200 dark:border-[#334155]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((c) => c.productId !== item.productId))
                          }
                          className="p-1 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-[#334155]">
              <div>
                <label className="block text-[11px] font-medium mb-1">
                  {lang === 'ar' ? 'كوبون خصم (مثل NODISC10)' : 'Coupon Code'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1">
                  {lang === 'ar' ? 'خصم إضافي (ر.ي)' : 'Manual Discount'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={manualDiscount}
                  onChange={(e) => setManualDiscount(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium mb-1">
                {lang === 'ar' ? 'طريقة التحصيل' : 'Payment Method'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'cash', ar: 'نقدي', en: 'Cash' },
                    { id: 'epayment', ar: 'إلكتروني', en: 'E-Pay' },
                    { id: 'split', ar: 'مختلط', en: 'Split' },
                  ] as const
                ).map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`py-2 rounded-lg text-xs font-semibold border ${
                      paymentMethod === pm.id
                        ? 'bg-[#006464] text-white border-[#006464]'
                        : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                    }`}
                  >
                    {lang === 'ar' ? pm.ar : pm.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#ECF8F1] dark:bg-[#0F2922] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                <span className="tabular-nums font-semibold">{formatPrice(subtotalYER)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 dark:text-[#6CBE45]">
                <span>{lang === 'ar' ? 'الخصم المطبق' : 'Discount'}</span>
                <span className="tabular-nums font-semibold">-{formatPrice(totalDiscount)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-1.5 border-t border-emerald-200 dark:border-emerald-800">
                <span>{lang === 'ar' ? 'الصافي المستحق' : 'Net Total'}</span>
                <span className="tabular-nums">{formatPrice(netTotalYER)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0 || !openShift}
              onClick={handleCheckout}
              className="w-full py-3 rounded-xl bg-[#6CBE45] hover:bg-[#039D55] disabled:opacity-40 text-white text-sm font-bold transition-colors"
            >
              {lang === 'ar' ? 'إتمام البيع وإصدار الإيصال' : 'Complete Sale & Issue Receipt'}
            </button>

            {/* Recent POS Receipts */}
            <div className="pt-2 border-t border-slate-200 dark:border-[#334155] space-y-2">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {lang === 'ar' ? 'أحدث فواتير POS' : 'Recent POS Receipts'}
              </p>
              {posSales.slice(0, 3).map((s) => (
                <div
                  key={s.id}
                  onClick={() => setLastReceipt(s)}
                  className="cursor-pointer p-2.5 rounded-lg border border-slate-200 dark:border-[#334155] flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-[#243449]"
                >
                  <div>
                    <p className="font-mono font-bold text-[#006464] dark:text-[#6CBE45]">{s.receiptNumber}</p>
                    <p className="text-[11px] text-slate-500">{s.customerName}</p>
                  </div>
                  <span className="tabular-nums font-bold">{formatPrice(s.totalYER)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Printable POS Receipt Modal */}
        <Modal
          open={!!lastReceipt}
          onClose={() => setLastReceipt(null)}
          title={lastReceipt ? `${lang === 'ar' ? 'إيصال الصيدلية' : 'Receipt'} ${lastReceipt.receiptNumber}` : ''}
          maxWidthClass="max-w-md"
        >
          {lastReceipt && (
            <div className="space-y-4 text-xs">
              <div className="text-center border-b border-dashed border-slate-300 dark:border-[#334155] pb-3">
                <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'صيدلية نوديسك كلينك' : 'NODISC Clinical Pharmacy'}
                </p>
                <p className="font-mono text-slate-500">{lastReceipt.receiptNumber} · {lastReceipt.createdAt}</p>
                <p className="mt-1 font-medium">{lastReceipt.customerName}</p>
              </div>
              <div className="space-y-1.5">
                {lastReceipt.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="truncate">
                      {it.productName} × {it.quantity}
                    </span>
                    <span className="tabular-nums font-semibold shrink-0">
                      {formatPrice(it.unitPriceYER * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-slate-300 dark:border-[#334155] pt-3 flex justify-between font-bold text-sm">
                <span>{lang === 'ar' ? 'الإجمالي المدفوع' : 'Total Paid'}</span>
                <span className="tabular-nums">{formatPrice(lastReceipt.totalYER)}</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white font-semibold inline-flex items-center justify-center gap-1.5 no-print"
              >
                <Printer className="w-4 h-4" />
                <span>{lang === 'ar' ? 'طباعة الإيصال' : 'Print Receipt'}</span>
              </button>
            </div>
          )}
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

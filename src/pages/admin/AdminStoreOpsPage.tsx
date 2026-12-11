import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Plus,
  RotateCcw,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  DataTable,
  DataTableColumn,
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
import {
  BrandRecord,
  CommercialCustomerRecord,
  CouponRecord,
  DeliveryShipmentRecord,
  ReturnRequestRecord,
} from '../../types/adminErp';
import { CustomSelect } from '../../components/ui/select';

export const AdminStoreOpsPage: React.FC = () => {
  const { hasPermission } = useDataStore();
  const {
    shipments,
    setShipments,
    couriers,
    deliveryZones,
    returnsList,
    processReturnRequest,
    commercialCustomers,
    brands,
    setBrands,
    coupons,
    setCoupons,
  } = useAdminErp();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();
  const [searchParams] = useSearchParams();

  const canManageStore = hasPermission('manage_store') || hasPermission('manage_orders');
  const [tab, setTab] = useState<'delivery' | 'returns' | 'customers' | 'brands_coupons'>(() => {
    const t = searchParams.get('tab');
    return t === 'returns' || t === 'customers' || t === 'brands_coupons' ? t : 'delivery';
  });
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'delivery' || t === 'returns' || t === 'customers' || t === 'brands_coupons') {
      setTab(t);
    }
  }, [searchParams]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [couponModal, setCouponModal] = useState(false);

  const [cCode, setCCode] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [cValue, setCValue] = useState(10);
  const [cType, setCType] = useState<'percent' | 'fixed'>('percent');

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    const created: CouponRecord = {
      id: `CPN-${Date.now().toString().slice(-4)}`,
      code: cCode.trim().toUpperCase(),
      titleAr: cTitle.trim() || `كوبون ${cCode.trim().toUpperCase()}`,
      titleEn: cTitle.trim() || cCode.trim().toUpperCase(),
      discountType: cType,
      discountValue: Number(cValue),
      minOrderYER: 10000,
      maxUses: 100,
      usedCount: 0,
      expiresAt: '2026-12-31',
      active: true,
    };
    setCoupons((prev) => [created, ...prev]);
    setCCode('');
    setCTitle('');
    setCouponModal(false);
    setToast({ type: 'success', text: lang === 'ar' ? 'تم إنشاء كوبون الخصم.' : 'Coupon created.' });
  };

  const shipmentCols: DataTableColumn<DeliveryShipmentRecord>[] = [
    {
      key: 'orderNumber',
      headerAr: 'رقم الطلب',
      headerEn: 'Order #',
      exportValue: (r) => r.orderNumber,
      render: (r) => <span className="font-mono font-bold text-[#006464] dark:text-[#6CBE45]">{r.orderNumber}</span>,
    },
    {
      key: 'customer',
      headerAr: 'العميل والعنوان',
      headerEn: 'Customer & Address',
      exportValue: (r) => `${r.customerName} - ${r.address}`,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{r.customerName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.address} · {r.phone}</p>
        </div>
      ),
    },
    {
      key: 'courier',
      headerAr: 'مندوب التوصيل',
      headerEn: 'Courier',
      render: (r) => (
        <div className="min-w-[155px]">
          <CustomSelect
            ariaLabel={`Courier for ${r.orderNumber}`}
            size="sm"
            variant="store"
            mobileBottomSheet={false}
            disabled={!canManageStore}
            value={r.courierId || ''}
            placeholder={lang === 'ar' ? 'اختر المندوب' : 'Assign Courier'}
            onChange={(val) =>
              setShipments((prev) =>
                prev.map((s) =>
                  s.id === r.id
                    ? {
                        ...s,
                        courierId: val,
                        status:
                          s.status === 'pending_assign' && val
                            ? 'out_for_delivery'
                            : s.status,
                      }
                    : s
                )
              )
            }
            options={[
              { value: '', label: lang === 'ar' ? 'اختر المندوب' : 'Assign Courier' },
              ...couriers.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>
      ),
    },
    {
      key: 'cod',
      headerAr: 'التحصيل عند الاستلام',
      headerEn: 'COD',
      exportValue: (r) => r.codExpectedYER,
      render: (r) => (
        <span className="tabular-nums font-semibold">
          {formatPrice(r.codCollectedYER)} / {formatPrice(r.codExpectedYER)}
        </span>
      ),
    },
    {
      key: 'status',
      headerAr: 'حالة الشحنة',
      headerEn: 'Shipment Status',
      render: (r) => (
        <div className="min-w-[165px]">
          <CustomSelect
            ariaLabel={`Status for ${r.orderNumber}`}
            size="sm"
            variant="store"
            mobileBottomSheet={false}
            value={r.status}
            onChange={(val) => {
              const nextStatus = val as DeliveryShipmentRecord['status'];
              setShipments((prev) =>
                prev.map((s) =>
                  s.id === r.id
                    ? {
                        ...s,
                        status: nextStatus,
                        codCollectedYER: nextStatus === 'delivered' ? s.codExpectedYER : s.codCollectedYER,
                        updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                      }
                    : s
                )
              );
              setToast({
                type: 'success',
                text: lang === 'ar' ? `تم تحديث حالة شحنة الطلب ${r.orderNumber}` : `Updated ${r.orderNumber}`,
              });
            }}
            options={[
              { value: 'pending_assign', label: lang === 'ar' ? 'بانتظار الإسناد' : 'Pending Assign' },
              { value: 'out_for_delivery', label: lang === 'ar' ? 'خرج للتوصيل' : 'Out for Delivery' },
              { value: 'delivered', label: lang === 'ar' ? 'تم التسليم والتحصيل' : 'Delivered' },
              { value: 'failed_attempt', label: lang === 'ar' ? 'تعذر التسليم' : 'Failed Attempt' },
            ]}
          />
        </div>
      ),
    },
  ];

  const returnCols: DataTableColumn<ReturnRequestRecord>[] = [
    {
      key: 'num',
      headerAr: 'رقم المرتجع',
      headerEn: 'RMA #',
      exportValue: (r) => r.returnNumber,
      render: (r) => <span className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">{r.returnNumber}</span>,
    },
    {
      key: 'customer',
      headerAr: 'العميل والطلب',
      headerEn: 'Customer & Order',
      exportValue: (r) => `${r.customerName} (${r.orderNumber})`,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{r.customerName}</p>
          <p className="text-[11px] text-slate-500">{r.orderNumber} · {r.reason}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      headerAr: 'المبلغ المسترد',
      headerEn: 'Refund Amount',
      exportValue: (r) => r.refundAmountYER,
      render: (r) => <span className="tabular-nums font-bold">{formatPrice(r.refundAmountYER)}</span>,
    },
    {
      key: 'actions',
      headerAr: 'الإجراء',
      headerEn: 'Action',
      render: (r) =>
        r.status === 'restocked_refunded' ? (
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
            {lang === 'ar' ? 'تم الاسترداد وإعادة المخزون' : 'Restocked & Credited'}
          </span>
        ) : r.status === 'rejected' ? (
          <span className="text-rose-600 font-semibold">{lang === 'ar' ? 'مرفوض' : 'Rejected'}</span>
        ) : (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                const res = processReturnRequest(r.id, 'approve_restock_refund');
                setToast({
                  type: res.ok ? 'success' : 'error',
                  text: res.ok
                    ? lang === 'ar'
                      ? 'تم قبول المرتجع وإعادة الصنف للمخزون وإصدار إشعار دائن.'
                      : 'Return approved, restocked, and credit note posted.'
                    : res.error || 'Error',
                });
              }}
              className="px-2.5 py-1 rounded-lg bg-[#006464] text-white text-[11px] font-semibold"
            >
              {lang === 'ar' ? 'اعتماد وإعادة للمخزون' : 'Approve & Restock'}
            </button>
            <button
              type="button"
              onClick={() => processReturnRequest(r.id, 'reject')}
              className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 dark:text-rose-300 text-[11px] font-semibold"
            >
              {lang === 'ar' ? 'رفض' : 'Reject'}
            </button>
          </div>
        ),
    },
  ];

  const customerCols: DataTableColumn<CommercialCustomerRecord>[] = [
    {
      key: 'name',
      headerAr: 'العميل التجاري (معزول عن EMR)',
      headerEn: 'Store Customer',
      exportValue: (c) => c.fullName,
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{c.fullName}</p>
          <p className="text-[11px] text-slate-500">{c.city} · {c.phone}</p>
        </div>
      ),
    },
    {
      key: 'orders',
      headerAr: 'الطلبات والإنفاق',
      headerEn: 'Orders & Spend',
      exportValue: (c) => c.totalSpentYER,
      render: (c) => (
        <span className="tabular-nums font-semibold">
          {c.totalOrders} · {formatPrice(c.totalSpentYER)}
        </span>
      ),
    },
    {
      key: 'loyalty',
      headerAr: 'نقاط الولاء والمحفظة',
      headerEn: 'Loyalty & Wallet',
      exportValue: (c) => c.loyaltyPoints,
      render: (c) => (
        <span className="tabular-nums">
          {c.loyaltyPoints} pts · {formatPrice(c.walletBalanceYER)}
        </span>
      ),
    },
    {
      key: 'status',
      headerAr: 'التصنيف',
      headerEn: 'Tier',
      render: (c) => (
        <span className="px-2 py-0.5 rounded bg-[#ECF8F1] text-[#006464] dark:bg-[#0F2922] dark:text-[#6CBE45] text-[11px] font-bold uppercase">
          {c.status}
        </span>
      ),
    },
  ];

  const couponCols: DataTableColumn<CouponRecord>[] = [
    {
      key: 'code',
      headerAr: 'الكود',
      headerEn: 'Code',
      exportValue: (c) => c.code,
      render: (c) => <span className="font-mono font-bold text-[#006464] dark:text-[#6CBE45]">{c.code}</span>,
    },
    {
      key: 'title',
      headerAr: 'الوصف',
      headerEn: 'Description',
      exportValue: (c) => c.titleAr,
      render: (c) => <span>{lang === 'ar' ? c.titleAr : c.titleEn}</span>,
    },
    {
      key: 'value',
      headerAr: 'الخصم',
      headerEn: 'Discount',
      exportValue: (c) => c.discountValue,
      render: (c) => (
        <span className="tabular-nums font-bold">
          {c.discountType === 'percent' ? `${c.discountValue}%` : formatPrice(c.discountValue)}
        </span>
      ),
    },
    {
      key: 'usage',
      headerAr: 'الاستخدام',
      headerEn: 'Usage',
      render: (c) => (
        <span className="tabular-nums">
          {c.usedCount} / {c.maxUses}
        </span>
      ),
    },
  ];

  const brandCols: DataTableColumn<BrandRecord>[] = [
    {
      key: 'name',
      headerAr: 'العلامة التجارية',
      headerEn: 'Brand',
      exportValue: (b) => b.nameAr,
      render: (b) => <span className="font-bold">{lang === 'ar' ? b.nameAr : b.nameEn}</span>,
    },
    {
      key: 'country',
      headerAr: 'المنشأ',
      headerEn: 'Origin',
      exportValue: (b) => b.country,
      render: (b) => <span>{b.country}</span>,
    },
    {
      key: 'active',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (b) => (
        <button
          type="button"
          onClick={() =>
            setBrands((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))
          }
          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
            b.active
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
              : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}
        >
          {b.active ? (lang === 'ar' ? 'نشط' : 'Active') : lang === 'ar' ? 'موقوف' : 'Inactive'}
        </button>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="عمليات المتجر والتوصيل والمرتجعات" titleEn="Store CRM & Delivery Operations">
      <PermissionGuard permission="manage_delivery">
        {toast && <ToastBanner type={toast.type} message={toast.text} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="التوصيل والمندوبون، المرتجعات، العملاء التجاريون والكوبونات"
          titleEn="Delivery Couriers, Returns RMA, Commercial CRM & Promotions"
          subtitleAr="بيانات العملاء التجاريين والتوصيل معزولة كليًا عن السجل الطبي للمرضى (EMR)."
          subtitleEn="Commercial CRM and delivery tracking are isolated from clinical medical records."
          actions={
            canManageStore && (
              <button
                type="button"
                onClick={() => setCouponModal(true)}
                className="px-3.5 py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إنشاء كوبون خصم' : 'New Coupon'}</span>
              </button>
            )
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            title={lang === 'ar' ? 'الشحنات الجارية' : 'Active Shipments'}
            value={shipments.filter((s) => s.status !== 'delivered').length}
            icon={Truck}
            domain="pharmacy"
          />
          <StatCard
            title={lang === 'ar' ? 'مناطق التوصيل' : 'Delivery Zones'}
            value={deliveryZones.filter((z) => z.active).length}
            icon={MapPin}
            domain="medical"
          />
          {canManageStore && (
            <>
              <StatCard
                title={lang === 'ar' ? 'طلبات الإرجاع' : 'Return Requests'}
                value={returnsList.length}
                icon={RotateCcw}
                domain="warning"
              />
              <StatCard
                title={lang === 'ar' ? 'العملاء التجاريون' : 'Commercial Customers'}
                value={commercialCustomers.length}
                icon={Users}
                domain="pharmacy"
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('delivery')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'delivery'
                ? 'bg-[#006464] text-white border-[#006464]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'الشحنات والتوصيل والمندوبون' : 'Shipments & Couriers'}
          </button>
          {canManageStore && (
            <>
              <button
                type="button"
                onClick={() => setTab('returns')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  tab === 'returns'
                    ? 'bg-[#006464] text-white border-[#006464]'
                    : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                }`}
              >
                {lang === 'ar' ? 'المرتجعات والإشعارات الدائنة' : 'Returns & Credit Notes'}
              </button>
              <button
                type="button"
                onClick={() => setTab('customers')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  tab === 'customers'
                    ? 'bg-[#006464] text-white border-[#006464]'
                    : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                }`}
              >
                {lang === 'ar' ? 'العملاء والولاء (CRM)' : 'Store Customers CRM'}
              </button>
              <button
                type="button"
                onClick={() => setTab('brands_coupons')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  tab === 'brands_coupons'
                    ? 'bg-[#006464] text-white border-[#006464]'
                    : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                }`}
              >
                {lang === 'ar' ? 'العلامات التجارية والكوبونات' : 'Brands & Coupons'}
              </button>
            </>
          )}
        </div>

        {tab === 'delivery' && (
          <DataTable data={shipments} columns={shipmentCols} rowKey={(s) => s.id} exportFilename="nodisc-shipments" />
        )}
        {tab === 'returns' && canManageStore && (
          <DataTable data={returnsList} columns={returnCols} rowKey={(r) => r.id} exportFilename="nodisc-returns" />
        )}
        {tab === 'customers' && canManageStore && (
          <DataTable data={commercialCustomers} columns={customerCols} rowKey={(c) => c.id} exportFilename="nodisc-store-customers" />
        )}
        {tab === 'brands_coupons' && canManageStore && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DataTable data={coupons} columns={couponCols} rowKey={(c) => c.id} exportFilename="nodisc-coupons" />
            <DataTable data={brands} columns={brandCols} rowKey={(b) => b.id} exportFilename="nodisc-brands" />
          </div>
        )}

        <Modal
          open={couponModal}
          onClose={() => setCouponModal(false)}
          title={lang === 'ar' ? 'إنشاء كوبون خصم جديد' : 'Create Promotion Coupon'}
        >
          <form onSubmit={handleAddCoupon} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'كود الكوبون' : 'Coupon Code'}</label>
              <input type="text" required dir="ltr" value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="CARE15" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs uppercase" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الوصف' : 'Description'}</label>
              <input type="text" value={cTitle} onChange={(e) => setCTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                size="sm"
                variant="store"
                label={lang === 'ar' ? 'نوع الخصم' : 'Type'}
                value={cType}
                onChange={(val) => setCType(val as 'percent' | 'fixed')}
                options={[
                  { value: 'percent', label: lang === 'ar' ? 'نسبة مئوية %' : 'Percentage %' },
                  { value: 'fixed', label: lang === 'ar' ? 'مبلغ ثابت (ر.ي)' : 'Fixed YER' },
                ]}
              />
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'القيمة' : 'Value'}</label>
                <input type="number" min={1} value={cValue} onChange={(e) => setCValue(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ الكوبون' : 'Save Coupon'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

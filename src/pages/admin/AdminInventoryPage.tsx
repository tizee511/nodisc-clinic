import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRightLeft,
  ClipboardCheck,
  Package,
  Trash2,
  Warehouse,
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
import { InventoryBatchRecord, InventoryMovementEntry } from '../../types/adminErp';
import { CustomSelect, SearchableSelect } from '../../components/ui/select';

export const AdminInventoryPage: React.FC = () => {
  const { products, currentUser } = useDataStore();
  const {
    warehouses,
    batches,
    inventoryMovements,
    stocktakes,
    transferWarehouseStock,
    markBatchDamaged,
    postStocktakeSession,
  } = useAdminErp();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'batches' | 'warehouses' | 'movements' | 'stocktake'>(() => {
    const t = searchParams.get('tab');
    return t === 'warehouses' || t === 'movements' || t === 'stocktake' ? t : 'batches';
  });
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'batches' || t === 'warehouses' || t === 'movements' || t === 'stocktake') {
      setTab(t);
    }
  }, [searchParams]);
  const [whFilter, setWhFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'near_expiry' | 'expired'>('all');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Transfer Modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [tProductId, setTProductId] = useState(products[0]?.id || 'prd-lumbar-brace');
  const [tFromWh, setTFromWh] = useState('WH-MAIN');
  const [tToWh, setTToWh] = useState('WH-PHARM');
  const [tQty, setTQty] = useState(1);
  const [tReason, setTReason] = useState('تزويد منفذ الصيدلية');

  // Stocktake Modal
  const [stocktakeOpen, setStocktakeOpen] = useState(false);
  const [stWhId, setStWhId] = useState('WH-PHARM');
  const [stProductId, setStProductId] = useState(products[0]?.id || '');
  const [stCountedQty, setStCountedQty] = useState(0);

  const filteredBatches = useMemo(
    () =>
      batches.filter((b) => {
        if (whFilter !== 'all' && b.warehouseId !== whFilter) return false;
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        return b.quantity > 0;
      }),
    [batches, whFilter, statusFilter]
  );

  const expiredBatchesCount = batches.filter((b) => b.quantity > 0 && b.status === 'expired').length;
  const nearExpiryCount = batches.filter((b) => b.quantity > 0 && b.status === 'near_expiry').length;
  const totalValuationYER = batches.reduce((s, b) => s + b.quantity * b.unitCostYER, 0);

  const productName = (id: string) => products.find((p) => p.id === id)?.name || id;
  const whName = (id: string) =>
    warehouses.find((w) => w.id === id)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || id;

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const res = transferWarehouseStock({
      productId: tProductId,
      fromWarehouseId: tFromWh,
      toWarehouseId: tToWh,
      quantity: Number(tQty),
      reason: tReason,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error || 'تعذر التحويل' });
      return;
    }
    setTransferOpen(false);
    setToast({
      type: 'success',
      text: lang === 'ar' ? 'تم التحويل المخزني وفق أولوية FEFO وتسجيل الحركتين.' : 'FEFO transfer complete.',
    });
  };

  const handleStocktakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prd = products.find((p) => p.id === stProductId);
    if (!prd) return;
    const systemQty = batches
      .filter((b) => b.productId === prd.id && b.warehouseId === stWhId)
      .reduce((s, b) => s + b.quantity, 0);
    const variance = Number(stCountedQty) - systemQty;
    const unitCostYER = prd.wholesalePriceYER || prd.priceYER;

    postStocktakeSession({
      sessionNumber: `STK-2026-${Math.floor(20 + Math.random() * 79)}`,
      warehouseId: stWhId,
      createdAt: new Date().toISOString().slice(0, 10),
      conductedBy: currentUser?.name || 'مسؤول المخزون',
      lines: [
        {
          productId: prd.id,
          productName: prd.name,
          systemQty,
          countedQty: Number(stCountedQty),
          variance,
          unitCostYER,
        },
      ],
      totalVarianceValueYER: variance * unitCostYER,
      notes: 'تسوية جرد فورية من لوحة المخزون',
    });
    setStocktakeOpen(false);
    setToast({
      type: 'success',
      text: lang === 'ar' ? 'تم ترحيل جلسة الجرد وتحديث الأرصدة ودفتر الحركة.' : 'Stocktake posted.',
    });
  };

  const batchCols: DataTableColumn<InventoryBatchRecord>[] = [
    {
      key: 'batch',
      headerAr: 'رقم الدفعة',
      headerEn: 'Batch #',
      exportValue: (b) => b.batchNumber,
      render: (b) => <span className="font-mono font-bold text-[#006464] dark:text-[#6CBE45]">{b.batchNumber}</span>,
    },
    {
      key: 'product',
      headerAr: 'الصنف والمستودع',
      headerEn: 'Product & Warehouse',
      exportValue: (b) => `${productName(b.productId)} (${whName(b.warehouseId)})`,
      render: (b) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{productName(b.productId)}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{whName(b.warehouseId)}</p>
        </div>
      ),
    },
    {
      key: 'expiry',
      headerAr: 'تاريخ الانتهاء',
      headerEn: 'Expiry Date',
      sortable: true,
      sortValue: (b) => b.expiryDate,
      exportValue: (b) => b.expiryDate,
      render: (b) => <span className="font-mono tabular-nums">{b.expiryDate}</span>,
    },
    {
      key: 'qty',
      headerAr: 'الكمية المتاحة',
      headerEn: 'Available Qty',
      sortable: true,
      sortValue: (b) => b.quantity,
      exportValue: (b) => b.quantity,
      render: (b) => (
        <span className="tabular-nums font-bold">
          {b.quantity - b.reservedQty} / {b.quantity}
        </span>
      ),
    },
    {
      key: 'status',
      headerAr: 'حالة الصلاحية',
      headerEn: 'FEFO Status',
      render: (b) => (
        <span
          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
            b.status === 'expired'
              ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-200 dark:border-rose-800'
              : b.status === 'near_expiry'
              ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
          }`}
        >
          {b.status === 'expired'
            ? lang === 'ar'
              ? 'منتهي — مقفل'
              : 'Expired'
            : b.status === 'near_expiry'
            ? lang === 'ar'
              ? 'قريب الانتهاء'
              : 'Near Expiry'
            : lang === 'ar'
            ? 'سليم'
            : 'Valid'}
        </span>
      ),
    },
    {
      key: 'action',
      headerAr: 'سحب / إتلاف',
      headerEn: 'Write-off',
      render: (b) => (
        <button
          type="button"
          onClick={() => {
            const res = markBatchDamaged(
              b.id,
              b.quantity,
              b.status === 'expired' ? 'سحب دفعة منتهية الصلاحية' : 'إتلاف/عزل مخزني'
            );
            setToast({
              type: res.ok ? 'success' : 'error',
              text: res.ok
                ? lang === 'ar'
                  ? `تم عزل وسحب الدفعة ${b.batchNumber} من الرصيد المتاح.`
                  : `Quarantined ${b.batchNumber}`
                : res.error || 'Error',
            });
          }}
          className="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-rose-50 dark:hover:bg-rose-900/20"
        >
          <Trash2 className="w-3 h-3" />
          <span>{lang === 'ar' ? 'سحب وإتلاف' : 'Write-off'}</span>
        </button>
      ),
    },
  ];

  const movementCols: DataTableColumn<InventoryMovementEntry>[] = [
    {
      key: 'time',
      headerAr: 'الوقت والمرجع',
      headerEn: 'Time & Ref',
      exportValue: (m) => `${m.timestamp} ${m.referenceDoc}`,
      render: (m) => (
        <div>
          <p className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">{m.referenceDoc}</p>
          <p className="text-[11px] text-slate-500">{m.timestamp}</p>
        </div>
      ),
    },
    {
      key: 'product',
      headerAr: 'الصنف والدفعة',
      headerEn: 'Item & Batch',
      exportValue: (m) => m.productName,
      render: (m) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{m.productName}</p>
          <p className="text-[11px] text-slate-500">
            {whName(m.warehouseId)} {m.batchNumber ? `· ${m.batchNumber}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      headerAr: 'نوع الحركة',
      headerEn: 'Type',
      exportValue: (m) => m.type,
      render: (m) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0F172A] text-[11px] font-semibold">
          {m.type}
        </span>
      ),
    },
    {
      key: 'delta',
      headerAr: 'التغيير',
      headerEn: 'Delta',
      exportValue: (m) => m.delta,
      render: (m) => (
        <span
          className={`font-mono font-bold tabular-nums ${
            m.delta >= 0
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-rose-700 dark:text-rose-400'
          }`}
          dir="ltr"
        >
          {m.delta > 0 ? `+${m.delta}` : m.delta}
        </span>
      ),
    },
    {
      key: 'reason',
      headerAr: 'البيان والمسؤول',
      headerEn: 'Reason & Actor',
      exportValue: (m) => `${m.reason} (${m.actorName})`,
      render: (m) => (
        <div>
          <p>{m.reason}</p>
          <p className="text-[11px] text-slate-500">{m.actorName}</p>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="المستودعات والمخزون FEFO والجرد" titleEn="Multi-Warehouse FEFO Inventory">
      <PermissionGuard permission="manage_inventory">
        {toast && <ToastBanner type={toast.type} message={toast.text} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="إدارة المستودعات المتعددة، دفعات الصلاحية FEFO، ودفتر الحركات"
          titleEn="Multi-Warehouse FEFO Batches, Transfers, Stocktake & Ledger"
          subtitleAr="تتبع دقيق لكل دفعة وتاريخ انتهاء صلاحية ومنع البيع من الدفعات المنتهية."
          subtitleEn="Batch-level FEFO tracking, warehouse transfers, stocktake variance, and immutable ledger."
          actions={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTransferOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تحويل بين مستودعات' : 'Warehouse Transfer'}</span>
              </button>
              <button
                type="button"
                onClick={() => setStocktakeOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>{lang === 'ar' ? 'جلسة جرد وتسوية' : 'New Stocktake'}</span>
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            title={lang === 'ar' ? 'المستودعات النشطة' : 'Active Warehouses'}
            value={warehouses.length}
            icon={Warehouse}
            domain="pharmacy"
          />
          <StatCard
            title={lang === 'ar' ? 'دفعات منتهية مقفلة' : 'Expired Locked Batches'}
            value={expiredBatchesCount}
            icon={AlertTriangle}
            domain="danger"
          />
          <StatCard
            title={lang === 'ar' ? 'قريبة الانتهاء (≤90 يوم)' : 'Near Expiry Batches'}
            value={nearExpiryCount}
            icon={Package}
            domain="warning"
          />
          <StatCard
            title={lang === 'ar' ? 'تقييم المخزون بالتكلفة' : 'Cost Valuation'}
            value={formatPrice(totalValuationYER)}
            icon={ClipboardCheck}
            domain="finance"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'batches', ar: 'دفعات الصلاحية FEFO', en: 'FEFO Batches' },
              { id: 'warehouses', ar: 'المستودعات', en: 'Warehouses' },
              { id: 'movements', ar: 'دفتر حركات المخزون', en: 'Movement Ledger' },
              { id: 'stocktake', ar: 'سجل جلسات الجرد', en: 'Stocktake Sessions' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                tab === t.id
                  ? 'bg-[#006464] text-white border-[#006464]'
                  : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
              }`}
            >
              {lang === 'ar' ? t.ar : t.en}
            </button>
          ))}
        </div>

        {tab === 'batches' && (
          <DataTable
            data={filteredBatches}
            columns={batchCols}
            rowKey={(b) => b.id}
            exportFilename="nodisc-fefo-batches"
            headerExtra={
              <div className="flex flex-wrap gap-2">
                <div className="min-w-[165px]">
                  <CustomSelect
                    ariaLabel="Filter warehouse"
                    size="sm"
                    mobileBottomSheet={false}
                    value={whFilter === 'all' ? '' : whFilter}
                    onChange={(val) => setWhFilter(val || 'all')}
                    options={[
                      { value: '', label: lang === 'ar' ? 'كل المستودعات' : 'All Warehouses' },
                      ...warehouses.map((w) => ({
                        value: w.id,
                        label: lang === 'ar' ? w.nameAr : w.nameEn,
                      })),
                    ]}
                  />
                </div>
                <div className="min-w-[155px]">
                  <CustomSelect
                    ariaLabel="Filter expiry status"
                    size="sm"
                    mobileBottomSheet={false}
                    value={statusFilter}
                    onChange={(val) => setStatusFilter(val as 'all' | 'active' | 'near_expiry' | 'expired')}
                    options={[
                      { value: 'all', label: lang === 'ar' ? 'كل الحالات' : 'All Statuses' },
                      { value: 'active', label: lang === 'ar' ? 'سليم' : 'Valid' },
                      { value: 'near_expiry', label: lang === 'ar' ? 'قريب الانتهاء' : 'Near Expiry' },
                      { value: 'expired', label: lang === 'ar' ? 'منتهي الصلاحية' : 'Expired' },
                    ]}
                  />
                </div>
              </div>
            }
          />
        )}

        {tab === 'warehouses' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {warehouses.map((w) => {
              const wBatches = batches.filter((b) => b.warehouseId === w.id && b.quantity > 0);
              const totalUnits = wBatches.reduce((s, b) => s + b.quantity, 0);
              return (
                <div
                  key={w.id}
                  className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-2"
                >
                  <span className="font-mono text-xs font-bold text-[#006464] dark:text-[#6CBE45]">
                    {w.code}
                  </span>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    {lang === 'ar' ? w.nameAr : w.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ar' ? `المسؤول: ${w.managerName}` : `Manager: ${w.managerName}`}
                  </p>
                  <p className="text-xs font-semibold tabular-nums pt-2 border-t border-slate-100 dark:border-[#334155]">
                    {wBatches.length} {lang === 'ar' ? 'دفعات نشطة' : 'batches'} · {totalUnits}{' '}
                    {lang === 'ar' ? 'وحدة' : 'units'}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'movements' && (
          <DataTable
            data={inventoryMovements}
            columns={movementCols}
            rowKey={(m) => m.id}
            exportFilename="nodisc-inventory-ledger"
          />
        )}

        {tab === 'stocktake' && (
          <div className="space-y-3">
            {stocktakes.map((st) => (
              <div
                key={st.id}
                className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    {st.sessionNumber} · {whName(st.warehouseId)}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                    {st.createdAt} · {st.conductedBy} · {st.notes}
                  </p>
                </div>
                <span className="font-bold tabular-nums">
                  {lang === 'ar'
                    ? `قيمة الفروقات: ${formatPrice(st.totalVarianceValueYER)}`
                    : `Variance: ${formatPrice(st.totalVarianceValueYER)}`}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Transfer Modal */}
        <Modal
          open={transferOpen}
          onClose={() => setTransferOpen(false)}
          title={lang === 'ar' ? 'تحويل مخزني بين المستودعات (FEFO)' : 'Inter-Warehouse FEFO Transfer'}
        >
          <form onSubmit={handleTransfer} className="space-y-3">
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'الصنف' : 'Product'}
              value={tProductId}
              onChange={setTProductId}
              options={products.map((p) => ({
                value: p.id,
                label: p.name,
                subtitle: p.barcode || p.id,
              }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'من مستودع' : 'From Warehouse'}
                value={tFromWh}
                onChange={setTFromWh}
                options={warehouses.map((w) => ({
                  value: w.id,
                  label: lang === 'ar' ? w.nameAr : w.nameEn,
                }))}
              />
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'إلى مستودع' : 'To Warehouse'}
                value={tToWh}
                onChange={setTToWh}
                options={warehouses.map((w) => ({
                  value: w.id,
                  label: lang === 'ar' ? w.nameAr : w.nameEn,
                }))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الكمية' : 'Quantity'}</label>
              <input type="number" min={1} value={tQty} onChange={(e) => setTQty(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'سبب التحويل' : 'Reason'}</label>
              <input type="text" value={tReason} onChange={(e) => setTReason(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
              {lang === 'ar' ? 'تنفيذ التحويل' : 'Execute Transfer'}
            </button>
          </form>
        </Modal>

        {/* Stocktake Modal */}
        <Modal
          open={stocktakeOpen}
          onClose={() => setStocktakeOpen(false)}
          title={lang === 'ar' ? 'تسوية جرد فعلي للصنف' : 'Post Physical Stocktake'}
        >
          <form onSubmit={handleStocktakeSubmit} className="space-y-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'المستودع' : 'Warehouse'}
              value={stWhId}
              onChange={setStWhId}
              options={warehouses.map((w) => ({
                value: w.id,
                label: lang === 'ar' ? w.nameAr : w.nameEn,
              }))}
            />
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'الصنف' : 'Product'}
              value={stProductId}
              onChange={setStProductId}
              options={products.map((p) => ({
                value: p.id,
                label: p.name,
                subtitle: p.barcode || p.id,
              }))}
            />
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الكمية الفعلية المعدودة' : 'Physical Counted Qty'}</label>
              <input type="number" min={0} value={stCountedQty} onChange={(e) => setStCountedQty(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'ترحيل الجرد وتسوية الفرق' : 'Post Stocktake Variance'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

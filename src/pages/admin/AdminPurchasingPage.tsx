import React, { useState } from 'react';
import { PackageCheck, Plus, ShoppingBag, Users } from 'lucide-react';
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
import { PurchaseOrderRecord, SupplierRecord } from '../../types/adminErp';
import { CustomSelect, SearchableSelect } from '../../components/ui/select';
import { CitySelect } from '../../shared/components/forms';

export const AdminPurchasingPage: React.FC = () => {
  const { products } = useDataStore();
  const {
    suppliers,
    setSuppliers,
    purchaseOrders,
    setPurchaseOrders,
    warehouses,
    receivePurchaseOrder,
  } = useAdminErp();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();

  const [tab, setTab] = useState<'pos' | 'suppliers'>('pos');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [receivingPo, setReceivingPo] = useState<PurchaseOrderRecord | null>(null);

  // New PO form
  const [poSupplierId, setPoSupplierId] = useState(suppliers[0]?.id || 'SUP-01');
  const [poWarehouseId, setPoWarehouseId] = useState(warehouses[0]?.id || 'WH-MAIN');
  const [poProductId, setPoProductId] = useState(products[0]?.id || '');
  const [poQty, setPoQty] = useState(10);
  const [poUnitCost, setPoUnitCost] = useState(8000);

  // Receive PO inputs
  const [receiveInputs, setReceiveInputs] = useState<
    Record<string, { qty: number; batch: string; expiry: string }>
  >({});

  // New Supplier form
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supCity, setSupCity] = useState('');
  const [supTerms, setSupTerms] = useState('آجل 30 يومًا');

  const supplierName = (id: string) =>
    suppliers.find((s) => s.id === id)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || id;

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    const prd = products.find((p) => p.id === poProductId);
    if (!prd) return;
    const totalCostYER = Number(poQty) * Number(poUnitCost);
    const created: PurchaseOrderRecord = {
      id: `PO-${Date.now().toString().slice(-4)}`,
      poNumber: `PO-2026-${Math.floor(100 + Math.random() * 899)}`,
      supplierId: poSupplierId,
      warehouseId: poWarehouseId,
      createdAt: new Date().toISOString().slice(0, 10),
      expectedDate: new Date().toISOString().slice(0, 10),
      status: 'approved',
      lines: [
        {
          productId: prd.id,
          productName: prd.name,
          orderedQty: Number(poQty),
          receivedQty: 0,
          unitCostYER: Number(poUnitCost),
        },
      ],
      totalCostYER,
      notes: 'أمر شراء معتمد جاهز للاستلام',
    };
    setPurchaseOrders((prev) => [created, ...prev]);
    setPoModalOpen(false);
    setToast({
      type: 'success',
      text: lang === 'ar' ? `تم إصدار أمر الشراء ${created.poNumber}` : `Created ${created.poNumber}`,
    });
  };

  const openReceiveModal = (po: PurchaseOrderRecord) => {
    const initial: Record<string, { qty: number; batch: string; expiry: string }> = {};
    po.lines.forEach((l, idx) => {
      initial[l.productId] = {
        qty: Math.max(0, l.orderedQty - l.receivedQty),
        batch: `LOT-${Date.now().toString().slice(-3)}-${idx + 1}`,
        expiry: '2028-10-30',
      };
    });
    setReceiveInputs(initial);
    setReceivingPo(po);
  };

  const handleConfirmReceive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingPo) return;
    const lines = receivingPo.lines.map((l) => {
      const inp = receiveInputs[l.productId];
      return {
        productId: l.productId,
        qtyToReceive: inp?.qty || 0,
        batchNumber: inp?.batch || 'LOT-DEFAULT',
        expiryDate: inp?.expiry || '2028-12-31',
      };
    });
    const res = receivePurchaseOrder(receivingPo.id, lines);
    if (!res.ok) {
      setToast({ type: 'error', text: res.error || 'Error' });
      return;
    }
    setReceivingPo(null);
    setToast({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم استلام الكميات، إنشاء الدفعات FEFO، وإثبات فاتورة المورد والقيد المحاسبي.'
          : 'PO received with FEFO batches, supplier bill, and journal entry.',
    });
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    const created: SupplierRecord = {
      id: `SUP-${Date.now().toString().slice(-3)}`,
      code: `SUP-${Math.floor(10 + Math.random() * 89)}`,
      nameAr: supName.trim(),
      nameEn: supName.trim(),
      contactPerson: supContact.trim() || 'مسؤول المبيعات',
      phone: supPhone.trim() || '+967 1 000 000',
      email: 'orders@supplier.example',
      city: supCity.trim() || 'غير محدد',
      paymentTerms: supTerms,
      balancePayableYER: 0,
      active: true,
    };
    setSuppliers((prev) => [created, ...prev]);
    setSupName('');
    setSupContact('');
    setSupPhone('');
    setSupCity('');
    setSupplierModalOpen(false);
    setToast({ type: 'success', text: lang === 'ar' ? 'تمت إضافة المورد.' : 'Supplier added.' });
  };

  const poCols: DataTableColumn<PurchaseOrderRecord>[] = [
    {
      key: 'poNumber',
      headerAr: 'رقم الأمر',
      headerEn: 'PO #',
      exportValue: (r) => r.poNumber,
      render: (r) => <span className="font-mono font-bold text-[#006464] dark:text-[#6CBE45]">{r.poNumber}</span>,
    },
    {
      key: 'supplier',
      headerAr: 'المورد والأصناف',
      headerEn: 'Supplier & Lines',
      exportValue: (r) => supplierName(r.supplierId),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{supplierName(r.supplierId)}</p>
          <p className="text-[11px] text-slate-500">
            {r.lines.length} {lang === 'ar' ? 'أصناف' : 'lines'} · {r.createdAt}
          </p>
        </div>
      ),
    },
    {
      key: 'cost',
      headerAr: 'القيمة',
      headerEn: 'Total Cost',
      exportValue: (r) => r.totalCostYER,
      render: (r) => <span className="tabular-nums font-bold">{formatPrice(r.totalCostYER)}</span>,
    },
    {
      key: 'status',
      headerAr: 'الحالة والاستلام',
      headerEn: 'Status & Receive',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
              r.status === 'received'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800'
            }`}
          >
            {r.status}
          </span>
          {(r.status === 'approved' || r.status === 'partially_received') && (
            <button
              type="button"
              onClick={() => openReceiveModal(r)}
              className="px-2.5 py-1 rounded-lg bg-[#006464] text-white text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <PackageCheck className="w-3 h-3" />
              <span>{lang === 'ar' ? 'استلام للمخزون' : 'Receive Stock'}</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  const supplierCols: DataTableColumn<SupplierRecord>[] = [
    {
      key: 'name',
      headerAr: 'المورد',
      headerEn: 'Supplier',
      exportValue: (s) => s.nameAr,
      render: (s) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{lang === 'ar' ? s.nameAr : s.nameEn}</p>
          <p className="text-[11px] text-slate-500">{s.contactPerson} · {s.phone}</p>
        </div>
      ),
    },
    {
      key: 'terms',
      headerAr: 'شروط السداد',
      headerEn: 'Payment Terms',
      exportValue: (s) => s.paymentTerms,
      render: (s) => <span>{s.paymentTerms}</span>,
    },
    {
      key: 'payable',
      headerAr: 'الرصيد الدائن المستحق',
      headerEn: 'Balance Payable',
      exportValue: (s) => s.balancePayableYER,
      render: (s) => (
        <span className="tabular-nums font-bold text-amber-700 dark:text-[#D4A843]">
          {formatPrice(s.balancePayableYER)}
        </span>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="الموردون وأوامر الشراء" titleEn="Suppliers & Purchasing">
      <PermissionGuard permission="manage_purchasing">
        {toast && <ToastBanner type={toast.type} message={toast.text} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="إدارة الموردين وأوامر الشراء واستلام الدفعات"
          titleEn="Suppliers Ledger, Purchase Orders & Batch Receiving"
          subtitleAr="استلام البضاعة يولد دفعات FEFO تلقائيًا وفاتورة مورد وقيد مشتريات متوازن."
          subtitleEn="Receiving POs creates FEFO batches, supplier bills, and balanced journal entries."
          actions={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPoModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'أمر شراء جديد' : 'New PO'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSupplierModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة مورد' : 'Add Supplier'}</span>
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'الموردون النشطون' : 'Active Suppliers'}
            value={suppliers.length}
            icon={Users}
            domain="pharmacy"
          />
          <StatCard
            title={lang === 'ar' ? 'أوامر شراء بانتظار الاستلام' : 'Pending POs'}
            value={purchaseOrders.filter((p) => p.status === 'approved' || p.status === 'partially_received').length}
            icon={ShoppingBag}
            domain="warning"
          />
          <StatCard
            title={lang === 'ar' ? 'إجمالي ذمم الموردين' : 'Total Payables'}
            value={formatPrice(suppliers.reduce((s, x) => s + x.balancePayableYER, 0))}
            icon={PackageCheck}
            domain="finance"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('pos')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'pos'
                ? 'bg-[#006464] text-white border-[#006464]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'أوامر الشراء والاستلام' : 'Purchase Orders'}
          </button>
          <button
            type="button"
            onClick={() => setTab('suppliers')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'suppliers'
                ? 'bg-[#006464] text-white border-[#006464]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'سجل الموردين' : 'Suppliers Directory'}
          </button>
        </div>

        {tab === 'pos' ? (
          <DataTable data={purchaseOrders} columns={poCols} rowKey={(r) => r.id} exportFilename="nodisc-purchase-orders" />
        ) : (
          <DataTable data={suppliers} columns={supplierCols} rowKey={(s) => s.id} exportFilename="nodisc-suppliers" />
        )}

        {/* Create PO Modal */}
        <Modal
          open={poModalOpen}
          onClose={() => setPoModalOpen(false)}
          title={lang === 'ar' ? 'إنشاء أمر شراء معتمد' : 'Create Approved Purchase Order'}
        >
          <form onSubmit={handleCreatePo} className="space-y-3">
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'المورد' : 'Supplier'}
              value={poSupplierId}
              onChange={setPoSupplierId}
              options={suppliers.map((s) => ({
                value: s.id,
                label: lang === 'ar' ? s.nameAr : s.nameEn,
                subtitle: s.city,
              }))}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'المستودع المستلم' : 'Receiving Warehouse'}
              value={poWarehouseId}
              onChange={setPoWarehouseId}
              options={warehouses.map((w) => ({
                value: w.id,
                label: lang === 'ar' ? w.nameAr : w.nameEn,
              }))}
            />
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'الصنف' : 'Product'}
              value={poProductId}
              onChange={setPoProductId}
              options={products.map((p) => ({
                value: p.id,
                label: p.name,
                subtitle: p.barcode || p.id,
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الكمية المطلوبة' : 'Quantity'}</label>
                <input type="number" min={1} value={poQty} onChange={(e) => setPoQty(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'سعر الوحدة (ر.ي)' : 'Unit Cost YER'}</label>
                <input type="number" min={0} value={poUnitCost} onChange={(e) => setPoUnitCost(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
              {lang === 'ar' ? 'اعتماد أمر الشراء' : 'Approve & Save PO'}
            </button>
          </form>
        </Modal>

        {/* Receive PO Modal */}
        <Modal
          open={!!receivingPo}
          onClose={() => setReceivingPo(null)}
          title={receivingPo ? `${lang === 'ar' ? 'استلام بضاعة' : 'Receive PO'} ${receivingPo.poNumber}` : ''}
        >
          {receivingPo && (
            <form onSubmit={handleConfirmReceive} className="space-y-4">
              {receivingPo.lines.map((l) => {
                const inp = receiveInputs[l.productId] || { qty: 0, batch: '', expiry: '2028-12-31' };
                return (
                  <div
                    key={l.productId}
                    className="p-3 rounded-xl border border-slate-200 dark:border-[#334155] space-y-2 text-xs"
                  >
                    <p className="font-bold text-slate-900 dark:text-white">{l.productName}</p>
                    <p className="text-[11px] text-slate-500">
                      {lang === 'ar'
                        ? `المتبقي للاستلام: ${l.orderedQty - l.receivedQty} من ${l.orderedQty}`
                        : `Remaining: ${l.orderedQty - l.receivedQty} of ${l.orderedQty}`}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] mb-1">{lang === 'ar' ? 'الكمية المستلمة' : 'Recv Qty'}</label>
                        <input
                          type="number"
                          min={0}
                          max={l.orderedQty - l.receivedQty}
                          value={inp.qty}
                          onChange={(e) =>
                            setReceiveInputs((prev) => ({
                              ...prev,
                              [l.productId]: { ...inp, qty: Number(e.target.value) },
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-[#334155]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] mb-1">{lang === 'ar' ? 'رقم الدفعة' : 'Batch #'}</label>
                        <input
                          type="text"
                          required
                          dir="ltr"
                          value={inp.batch}
                          onChange={(e) =>
                            setReceiveInputs((prev) => ({
                              ...prev,
                              [l.productId]: { ...inp, batch: e.target.value },
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-[#334155]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] mb-1">{lang === 'ar' ? 'تاريخ الانتهاء' : 'Expiry'}</label>
                        <input
                          type="date"
                          required
                          value={inp.expiry}
                          onChange={(e) =>
                            setReceiveInputs((prev) => ({
                              ...prev,
                              [l.productId]: { ...inp, expiry: e.target.value },
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-[#334155]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
                {lang === 'ar' ? 'تأكيد الاستلام وترحيل المخزون والمحاسبة' : 'Confirm Receive & Post'}
              </button>
            </form>
          )}
        </Modal>

        {/* Add Supplier Modal */}
        <Modal
          open={supplierModalOpen}
          onClose={() => setSupplierModalOpen(false)}
          title={lang === 'ar' ? 'إضافة مورد جديد' : 'Add Supplier'}
        >
          <form onSubmit={handleAddSupplier} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'اسم الشركة / المورد' : 'Supplier Name'}</label>
              <input type="text" required value={supName} onChange={(e) => setSupName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'المسؤول' : 'Contact Person'}</label>
                <input type="text" value={supContact} onChange={(e) => setSupContact(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الهاتف' : 'Phone'}</label>
                <input type="text" dir="ltr" value={supPhone} onChange={(e) => setSupPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CitySelect
                size="sm"
                label={lang === 'ar' ? 'المدينة' : 'City'}
                value={supCity}
                onChange={setSupCity}
              />
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'شروط السداد' : 'Payment Terms'}</label>
                <input type="text" value={supTerms} onChange={(e) => setSupTerms(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ المورد' : 'Save Supplier'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

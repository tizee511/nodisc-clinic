import React, { createContext, useContext, useState } from 'react';
import {
  AccountRecord,
  AdminTaskItem,
  BranchRecord,
  BrandRecord,
  CashboxRecord,
  ClinicalReferral,
  CommercialCustomerRecord,
  CostCenterRecord,
  CouponRecord,
  CourierRecord,
  DebtRecord,
  DeliveryShipmentRecord,
  DeliveryZoneRecord,
  ExpenseRecord,
  FollowUpTask,
  InventoryBatchRecord,
  InventoryMovementEntry,
  InvoiceRecord,
  JournalEntryLine,
  JournalEntryRecord,
  MedicalNoteRecord,
  PainProgramRecord,
  PatientRecord,
  PosSaleRecord,
  PosShiftRecord,
  PurchaseOrderRecord,
  RehabSessionRecord,
  ReturnRequestRecord,
  StaffEmployee,
  StocktakeSessionRecord,
  SupplierRecord,
  SurgicalCaseRecord,
  VisitRecord,
  VoucherRecord,
  WaitingQueueItem,
} from '../types/adminErp';
import {
  accountsSeed,
  adminTasksSeed,
  branchesSeed,
  brandsSeed,
  cashboxesSeed,
  commercialCustomersSeed,
  costCentersSeed,
  couponsSeed,
  couriersSeed,
  debtsSeed,
  deliveryZonesSeed,
  expensesSeed,
  followUpTasksSeed,
  inventoryBatchesSeed,
  inventoryMovementsSeed,
  invoicesSeed,
  journalEntriesSeed,
  medicalNotesSeed,
  painProgramsSeed,
  patientsSeed,
  posSalesSeed,
  posShiftsSeed,
  purchaseOrdersSeed,
  referralsSeed,
  rehabSessionsSeed,
  returnsSeed,
  shipmentsSeed,
  staffEmployeesSeed,
  stocktakesSeed,
  suppliersSeed,
  surgicalCasesSeed,
  visitsSeed,
  vouchersSeed,
  waitingQueueSeed,
  warehousesSeed,
} from '../data/adminErpSeed';
import { WarehouseRecord } from '../types/adminErp';
import { useDataStore } from './DataStoreContext';
import {
  classifyBatchStatus,
  selectFefoBatches,
  validateDoubleEntry,
} from '../services/erpEngines';

const nowStamp = () => {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
};

const todayDate = () => new Date().toISOString().slice(0, 10);

interface AdminErpContextValue {
  activeBranchId: string;
  setActiveBranchId: (branchId: string) => void;

  branches: BranchRecord[];
  setBranches: React.Dispatch<React.SetStateAction<BranchRecord[]>>;
  staff: StaffEmployee[];
  setStaff: React.Dispatch<React.SetStateAction<StaffEmployee[]>>;

  patients: PatientRecord[];
  setPatients: React.Dispatch<React.SetStateAction<PatientRecord[]>>;
  visits: VisitRecord[];
  setVisits: React.Dispatch<React.SetStateAction<VisitRecord[]>>;
  medicalNotes: MedicalNoteRecord[];
  referrals: ClinicalReferral[];
  setReferrals: React.Dispatch<React.SetStateAction<ClinicalReferral[]>>;
  followUps: FollowUpTask[];
  setFollowUps: React.Dispatch<React.SetStateAction<FollowUpTask[]>>;
  waitingQueue: WaitingQueueItem[];
  setWaitingQueue: React.Dispatch<React.SetStateAction<WaitingQueueItem[]>>;

  surgicalCases: SurgicalCaseRecord[];
  setSurgicalCases: React.Dispatch<React.SetStateAction<SurgicalCaseRecord[]>>;
  painPrograms: PainProgramRecord[];
  setPainPrograms: React.Dispatch<React.SetStateAction<PainProgramRecord[]>>;
  rehabSessions: RehabSessionRecord[];
  setRehabSessions: React.Dispatch<React.SetStateAction<RehabSessionRecord[]>>;

  warehouses: WarehouseRecord[];
  setWarehouses: React.Dispatch<React.SetStateAction<WarehouseRecord[]>>;
  batches: InventoryBatchRecord[];
  setBatches: React.Dispatch<React.SetStateAction<InventoryBatchRecord[]>>;
  inventoryMovements: InventoryMovementEntry[];
  suppliers: SupplierRecord[];
  setSuppliers: React.Dispatch<React.SetStateAction<SupplierRecord[]>>;
  purchaseOrders: PurchaseOrderRecord[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrderRecord[]>>;
  stocktakes: StocktakeSessionRecord[];
  setStocktakes: React.Dispatch<React.SetStateAction<StocktakeSessionRecord[]>>;

  brands: BrandRecord[];
  setBrands: React.Dispatch<React.SetStateAction<BrandRecord[]>>;
  coupons: CouponRecord[];
  setCoupons: React.Dispatch<React.SetStateAction<CouponRecord[]>>;
  commercialCustomers: CommercialCustomerRecord[];
  setCommercialCustomers: React.Dispatch<React.SetStateAction<CommercialCustomerRecord[]>>;
  deliveryZones: DeliveryZoneRecord[];
  setDeliveryZones: React.Dispatch<React.SetStateAction<DeliveryZoneRecord[]>>;
  couriers: CourierRecord[];
  setCouriers: React.Dispatch<React.SetStateAction<CourierRecord[]>>;
  shipments: DeliveryShipmentRecord[];
  setShipments: React.Dispatch<React.SetStateAction<DeliveryShipmentRecord[]>>;
  returnsList: ReturnRequestRecord[];
  setReturnsList: React.Dispatch<React.SetStateAction<ReturnRequestRecord[]>>;

  posShifts: PosShiftRecord[];
  setPosShifts: React.Dispatch<React.SetStateAction<PosShiftRecord[]>>;
  posSales: PosSaleRecord[];

  accounts: AccountRecord[];
  setAccounts: React.Dispatch<React.SetStateAction<AccountRecord[]>>;
  journalEntries: JournalEntryRecord[];
  invoices: InvoiceRecord[];
  vouchers: VoucherRecord[];
  cashboxes: CashboxRecord[];
  setCashboxes: React.Dispatch<React.SetStateAction<CashboxRecord[]>>;
  costCenters: CostCenterRecord[];
  expenses: ExpenseRecord[];
  debts: DebtRecord[];
  tasks: AdminTaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<AdminTaskItem[]>>;

  // Integrated Transactional Actions
  createClinicVisitAndInvoice: (input: {
    patientId: string;
    branchId: string;
    departmentId: VisitRecord['departmentId'];
    doctorId: string;
    serviceId: string;
    serviceTitle: string;
    feeYER: number;
    paidNowYER: number;
    visitType: string;
    adminNote?: string;
    appointmentRef?: string;
  }) => { ok: boolean; visitId?: string; invoiceId?: string; error?: string };

  addMedicalNote: (note: Omit<MedicalNoteRecord, 'id' | 'createdAt' | 'restrictedToClinicalRoles'>) => {
    ok: boolean;
    error?: string;
  };

  completePosSale: (input: {
    shiftId: string;
    branchId: string;
    warehouseId: string;
    customerName: string;
    patientId?: string;
    items: { productId: string; quantity: number }[];
    discountYER: number;
    paymentMethod: 'cash' | 'epayment' | 'split';
  }) => { ok: boolean; sale?: PosSaleRecord; error?: string };

  receivePurchaseOrder: (
    poId: string,
    receiptLines: { productId: string; qtyToReceive: number; batchNumber: string; expiryDate: string }[]
  ) => { ok: boolean; error?: string };

  transferWarehouseStock: (input: {
    productId: string;
    fromWarehouseId: string;
    toWarehouseId: string;
    quantity: number;
    reason: string;
  }) => { ok: boolean; error?: string };

  markBatchDamaged: (batchId: string, qtyToWriteOff: number, reason: string) => {
    ok: boolean;
    error?: string;
  };

  postStocktakeSession: (session: Omit<StocktakeSessionRecord, 'id' | 'status'>) => {
    ok: boolean;
    error?: string;
  };

  processReturnRequest: (
    returnId: string,
    action: 'approve_restock_refund' | 'reject'
  ) => { ok: boolean; error?: string };

  postManualJournalEntry: (input: {
    date: string;
    description: string;
    branchId: string;
    lines: JournalEntryLine[];
  }) => { ok: boolean; entry?: JournalEntryRecord; error?: string };

  recordVoucher: (input: {
    type: 'receipt' | 'payment';
    branchId: string;
    cashboxId: string;
    partyName: string;
    amountYER: number;
    method: 'cash' | 'epayment' | 'bank_transfer';
    linkedInvoiceId?: string;
    linkedDebtId?: string;
    notes: string;
  }) => { ok: boolean; voucher?: VoucherRecord; error?: string };

  recordExpense: (input: {
    branchId: string;
    costCenterId: string;
    categoryAr: string;
    description: string;
    vendorName: string;
    amountYER: number;
    cashboxId: string;
    paymentStatus: 'paid' | 'payable';
  }) => { ok: boolean; expense?: ExpenseRecord; error?: string };

  resetErpDemoData: () => void;
}

const AdminErpContext = createContext<AdminErpContextValue | null>(null);

export const AdminErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, products, hasPermission, adjustInventory, recordAudit } = useDataStore();

  const [activeBranchId, setActiveBranchId] = useState<string>('all');
  const [branches, setBranches] = useState<BranchRecord[]>(branchesSeed);
  const [staff, setStaff] = useState<StaffEmployee[]>(staffEmployeesSeed);

  const [patients, setPatients] = useState<PatientRecord[]>(patientsSeed);
  const [visits, setVisits] = useState<VisitRecord[]>(visitsSeed);
  const [medicalNotes, setMedicalNotes] = useState<MedicalNoteRecord[]>(medicalNotesSeed);
  const [referrals, setReferrals] = useState<ClinicalReferral[]>(referralsSeed);
  const [followUps, setFollowUps] = useState<FollowUpTask[]>(followUpTasksSeed);
  const [waitingQueue, setWaitingQueue] = useState<WaitingQueueItem[]>(waitingQueueSeed);

  const [surgicalCases, setSurgicalCases] = useState<SurgicalCaseRecord[]>(surgicalCasesSeed);
  const [painPrograms, setPainPrograms] = useState<PainProgramRecord[]>(painProgramsSeed);
  const [rehabSessions, setRehabSessions] = useState<RehabSessionRecord[]>(rehabSessionsSeed);

  const [warehouses, setWarehouses] = useState<WarehouseRecord[]>(warehousesSeed);
  const [batches, setBatches] = useState<InventoryBatchRecord[]>(inventoryBatchesSeed);
  const [inventoryMovements, setInventoryMovements] =
    useState<InventoryMovementEntry[]>(inventoryMovementsSeed);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>(suppliersSeed);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>(purchaseOrdersSeed);
  const [stocktakes, setStocktakes] = useState<StocktakeSessionRecord[]>(stocktakesSeed);

  const [brands, setBrands] = useState<BrandRecord[]>(brandsSeed);
  const [coupons, setCoupons] = useState<CouponRecord[]>(couponsSeed);
  const [commercialCustomers, setCommercialCustomers] =
    useState<CommercialCustomerRecord[]>(commercialCustomersSeed);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZoneRecord[]>(deliveryZonesSeed);
  const [couriers, setCouriers] = useState<CourierRecord[]>(couriersSeed);
  const [shipments, setShipments] = useState<DeliveryShipmentRecord[]>(shipmentsSeed);
  const [returnsList, setReturnsList] = useState<ReturnRequestRecord[]>(returnsSeed);

  const [posShifts, setPosShifts] = useState<PosShiftRecord[]>(posShiftsSeed);
  const [posSales, setPosSales] = useState<PosSaleRecord[]>(posSalesSeed);

  const [accounts, setAccounts] = useState<AccountRecord[]>(accountsSeed);
  const [journalEntries, setJournalEntries] = useState<JournalEntryRecord[]>(journalEntriesSeed);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(invoicesSeed);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>(vouchersSeed);
  const [cashboxes, setCashboxes] = useState<CashboxRecord[]>(cashboxesSeed);
  const [costCenters] = useState<CostCenterRecord[]>(costCentersSeed);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(expensesSeed);
  const [debts, setDebts] = useState<DebtRecord[]>(debtsSeed);
  const [tasks, setTasks] = useState<AdminTaskItem[]>(adminTasksSeed);

  const actorName = currentUser?.name || 'المشرف';

  const appendPostedJournal = (
    sourceModule: JournalEntryRecord['sourceModule'],
    sourceRef: string,
    description: string,
    branchId: string,
    lines: JournalEntryLine[]
  ): { ok: boolean; entry?: JournalEntryRecord; error?: string } => {
    const check = validateDoubleEntry(lines);
    if (!check.valid) return { ok: false, error: check.error };
    const entry: JournalEntryRecord = {
      id: `JE-${Date.now().toString().slice(-5)}`,
      entryNumber: `JE-2026-${Math.floor(200 + Math.random() * 799)}`,
      date: todayDate(),
      sourceModule,
      sourceRef,
      description,
      branchId,
      lines,
      totalDebitYER: check.totalDebitYER,
      totalCreditYER: check.totalCreditYER,
      status: 'posted',
      createdBy: actorName,
    };
    setJournalEntries((prev) => [entry, ...prev]);
    return { ok: true, entry };
  };

  const createClinicVisitAndInvoice: AdminErpContextValue['createClinicVisitAndInvoice'] = (input) => {
    const patient = patients.find((p) => p.id === input.patientId);
    if (!patient) return { ok: false, error: 'ملف المريض غير موجود.' };
    if (input.feeYER < 0 || input.paidNowYER < 0 || input.paidNowYER > input.feeYER) {
      return { ok: false, error: 'قيم الرسوم أو المدفوع غير صالحة.' };
    }

    const visitId = `VIS-${Date.now().toString().slice(-4)}`;
    const invoiceId = `INV-C-${Date.now().toString().slice(-4)}`;
    const invoiceNumber = `INV-CLN-2026-${Math.floor(200 + Math.random() * 799)}`;
    const remaining = input.feeYER - input.paidNowYER;

    const lines: JournalEntryLine[] = [];
    if (input.paidNowYER > 0) {
      lines.push({
        accountId: 'ACC-1010',
        accountCode: '1010',
        accountNameAr: 'الصندوق النقدي الرئيسي',
        debitYER: input.paidNowYER,
        creditYER: 0,
      });
    }
    if (remaining > 0) {
      lines.push({
        accountId: 'ACC-1100',
        accountCode: '1100',
        accountNameAr: 'ذمم المرضى والعملاء',
        debitYER: remaining,
        creditYER: 0,
      });
    }
    lines.push({
      accountId: 'ACC-4100',
      accountCode: '4100',
      accountNameAr: 'إيرادات العيادات والاستشارات والتأهيل',
      debitYER: 0,
      creditYER: input.feeYER,
      costCenterId: 'CC-CLINIC',
    });

    const jeResult =
      input.feeYER > 0
        ? appendPostedJournal(
            'clinic',
            invoiceNumber,
            `فاتورة عيادة: ${patient.fullName} — ${input.serviceTitle}`,
            input.branchId,
            lines
          )
        : { ok: true, entry: undefined };

    if (!jeResult.ok) return { ok: false, error: jeResult.error };

    const newVisit: VisitRecord = {
      id: visitId,
      appointmentRef: input.appointmentRef,
      patientId: patient.id,
      branchId: input.branchId,
      departmentId: input.departmentId,
      doctorId: input.doctorId,
      serviceId: input.serviceId,
      visitDate: todayDate(),
      status: 'checked_in',
      visitType: input.visitType,
      adminNote: input.adminNote,
      invoiceId,
      createdAt: nowStamp(),
    };
    setVisits((prev) => [newVisit, ...prev]);

    const newInvoice: InvoiceRecord = {
      id: invoiceId,
      invoiceNumber,
      type: 'clinic_service',
      branchId: input.branchId,
      partyName: patient.fullName,
      partyPhone: patient.phone,
      referenceDoc: visitId,
      issuedAt: todayDate(),
      dueDate: todayDate(),
      subtotalYER: input.feeYER,
      discountYER: 0,
      taxYER: 0,
      totalYER: input.feeYER,
      paidYER: input.paidNowYER,
      status:
        remaining === 0 ? 'paid' : input.paidNowYER > 0 ? 'partially_paid' : 'unpaid',
      items: [
        {
          description: input.serviceTitle,
          quantity: 1,
          unitPriceYER: input.feeYER,
          lineTotalYER: input.feeYER,
        },
      ],
      journalEntryId: jeResult.entry?.id,
    };
    setInvoices((prev) => [newInvoice, ...prev]);

    if (input.paidNowYER > 0) {
      setVouchers((prev) => [
        {
          id: `VCH-${Date.now().toString().slice(-4)}`,
          voucherNumber: `RV-2026-${Math.floor(600 + Math.random() * 399)}`,
          type: 'receipt',
          date: todayDate(),
          branchId: input.branchId,
          cashboxId: 'CBX-MAIN',
          partyName: patient.fullName,
          amountYER: input.paidNowYER,
          method: 'cash',
          linkedInvoiceId: invoiceId,
          notes: `تحصيل زيارة ${visitId}`,
          createdBy: actorName,
          journalEntryId: jeResult.entry?.id,
        },
        ...prev,
      ]);
    }

    if (remaining > 0) {
      setDebts((prev) => [
        {
          id: `DBT-${Date.now().toString().slice(-4)}`,
          partyType: 'patient',
          partyId: patient.id,
          partyName: patient.fullName,
          phone: patient.phone,
          invoiceId,
          invoiceNumber,
          issuedAt: todayDate(),
          dueDate: todayDate(),
          originalAmountYER: input.feeYER,
          settledAmountYER: input.paidNowYER,
          remainingYER: remaining,
          status: input.paidNowYER > 0 ? 'partial' : 'open',
        },
        ...prev,
      ]);
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              totalVisits: p.totalVisits + 1,
              lastVisitAt: todayDate(),
              outstandingBalanceYER: p.outstandingBalanceYER + remaining,
            }
          : p
      )
    );

    recordAudit('المرضى والزيارات', `تسجيل زيارة وإصدار فاتورة (${invoiceNumber})`, patient.fullName);
    return { ok: true, visitId, invoiceId };
  };

  const addMedicalNote: AdminErpContextValue['addMedicalNote'] = (note) => {
    if (!hasPermission('edit_emr')) {
      return { ok: false, error: 'صلاحية توثيق الملاحظات السريرية مخصصة للأطباء والأخصائيين فقط.' };
    }
    const id = `EMR-${Date.now().toString().slice(-4)}`;
    const record: MedicalNoteRecord = {
      ...note,
      id,
      createdAt: nowStamp(),
      restrictedToClinicalRoles: true,
    };
    setMedicalNotes((prev) => [record, ...prev]);
    setVisits((prev) =>
      prev.map((v) => (v.id === note.visitId ? { ...v, medicalNoteId: id, status: 'completed' } : v))
    );
    recordAudit('الملف الطبي EMR', 'إضافة ملاحظة سريرية موثقة', note.patientId);
    return { ok: true };
  };

  const completePosSale: AdminErpContextValue['completePosSale'] = (input) => {
    if (input.items.length === 0) {
      return { ok: false, error: 'سلة البيع فارغة.' };
    }
    const shift = posShifts.find((s) => s.id === input.shiftId && s.status === 'open');
    if (!shift) {
      return { ok: false, error: 'يرجى فتح وردية كاشير أولًا قبل إتمام البيع.' };
    }

    // Validate FEFO for each product in selected warehouse
    const allocationsPerItem: {
      productId: string;
      productName: string;
      unitPrice: number;
      qty: number;
      batchAllocations: ReturnType<typeof selectFefoBatches>['allocations'];
    }[] = [];

    for (const entry of input.items) {
      const prd = products.find((p) => p.id === entry.productId);
      if (!prd) return { ok: false, error: `المنتج ${entry.productId} غير موجود.` };
      const fefo = selectFefoBatches(batches, prd.id, entry.quantity, input.warehouseId);
      if (!fefo.ok) {
        return { ok: false, error: `${prd.name}: ${fefo.error}` };
      }
      allocationsPerItem.push({
        productId: prd.id,
        productName: prd.name,
        unitPrice: prd.priceYER,
        qty: entry.quantity,
        batchAllocations: fefo.allocations,
      });
    }

    const subtotalYER = allocationsPerItem.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const totalYER = Math.max(0, subtotalYER - Math.max(0, input.discountYER));
    const receiptNumber = `POS-2026-${Math.floor(500 + Math.random() * 499)}`;
    const invoiceId = `INV-POS-${Date.now().toString().slice(-4)}`;
    const invoiceNumber = `INV-${receiptNumber}`;

    // Deduct FEFO batches + create movements + sync DataStore products
    setBatches((prev) =>
      prev.map((b) => {
        let deducted = 0;
        for (const item of allocationsPerItem) {
          for (const alloc of item.batchAllocations) {
            if (alloc.batchId === b.id) deducted += alloc.allocatedQty;
          }
        }
        if (deducted === 0) return b;
        return { ...b, quantity: Math.max(0, b.quantity - deducted) };
      })
    );

    const newMovements: InventoryMovementEntry[] = [];
    for (const item of allocationsPerItem) {
      adjustInventory(item.productId, -item.qty, `مبيعات POS (${receiptNumber})`);
      const currentPrd = products.find((p) => p.id === item.productId);
      const afterQty = Math.max(0, (currentPrd?.stockQty || 0) - item.qty);
      for (const alloc of item.batchAllocations) {
        newMovements.push({
          id: `MOV-${Date.now().toString().slice(-4)}-${alloc.batchNumber}`,
          timestamp: nowStamp(),
          productId: item.productId,
          productName: item.productName,
          warehouseId: input.warehouseId,
          batchId: alloc.batchId,
          batchNumber: alloc.batchNumber,
          type: 'pos_out',
          delta: -alloc.allocatedQty,
          balanceAfter: afterQty,
          referenceDoc: receiptNumber,
          reason: `صرف نقطة بيع الصيدلية POS (FEFO)`,
          actorName,
        });
      }
    }
    setInventoryMovements((prev) => [...newMovements, ...prev]);

    const debitAcc =
      input.paymentMethod === 'epayment'
        ? { id: 'ACC-1020', code: '1020', nameAr: 'البنوك والمحافظ الإلكترونية' }
        : { id: 'ACC-1015', code: '1015', nameAr: 'صندوق الصيدلية POS' };

    const je = appendPostedJournal(
      'pos',
      receiptNumber,
      `مبيعات نقطة بيع الصيدلية ${receiptNumber}`,
      input.branchId,
      [
        {
          accountId: debitAcc.id,
          accountCode: debitAcc.code,
          accountNameAr: debitAcc.nameAr,
          debitYER: totalYER,
          creditYER: 0,
        },
        {
          accountId: 'ACC-4200',
          accountCode: '4200',
          accountNameAr: 'إيرادات الصيدلية والمتجر الإلكتروني',
          debitYER: 0,
          creditYER: totalYER,
          costCenterId: 'CC-PHARM',
        },
      ]
    );

    const sale: PosSaleRecord = {
      id: `POS-${Date.now().toString().slice(-4)}`,
      receiptNumber,
      shiftId: input.shiftId,
      branchId: input.branchId,
      warehouseId: input.warehouseId,
      createdAt: nowStamp(),
      customerName: input.customerName || 'عميل مباشر',
      patientId: input.patientId,
      items: allocationsPerItem.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        batchNumber: i.batchAllocations[0]?.batchNumber,
        quantity: i.qty,
        unitPriceYER: i.unitPrice,
      })),
      subtotalYER,
      discountYER: input.discountYER,
      totalYER,
      paymentMethod: input.paymentMethod,
      cashierName: actorName,
      invoiceId,
    };

    setPosSales((prev) => [sale, ...prev]);
    setPosShifts((prev) =>
      prev.map((s) =>
        s.id === input.shiftId
          ? {
              ...s,
              cashSalesYER:
                s.cashSalesYER + (input.paymentMethod === 'cash' ? totalYER : input.paymentMethod === 'split' ? Math.round(totalYER / 2) : 0),
              epaymentSalesYER:
                s.epaymentSalesYER + (input.paymentMethod === 'epayment' ? totalYER : input.paymentMethod === 'split' ? Math.floor(totalYER / 2) : 0),
            }
          : s
      )
    );

    setInvoices((prev) => [
      {
        id: invoiceId,
        invoiceNumber,
        type: 'pos_sale',
        branchId: input.branchId,
        partyName: sale.customerName,
        referenceDoc: receiptNumber,
        issuedAt: todayDate(),
        dueDate: todayDate(),
        subtotalYER,
        discountYER: input.discountYER,
        taxYER: 0,
        totalYER,
        paidYER: totalYER,
        status: 'paid',
        items: allocationsPerItem.map((i) => ({
          description: i.productName,
          quantity: i.qty,
          unitPriceYER: i.unitPrice,
          lineTotalYER: i.unitPrice * i.qty,
        })),
        journalEntryId: je.entry?.id,
      },
      ...prev,
    ]);

    recordAudit('نقطة البيع POS', `إتمام فاتورة بيع مباشر (${receiptNumber})`, sale.customerName);
    return { ok: true, sale };
  };

  const receivePurchaseOrder: AdminErpContextValue['receivePurchaseOrder'] = (poId, receiptLines) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return { ok: false, error: 'أمر الشراء غير موجود.' };
    if (po.status === 'cancelled' || po.status === 'received') {
      return { ok: false, error: 'أمر الشراء مستلم بالكامل أو ملغى.' };
    }
    const supplier = suppliers.find((s) => s.id === po.supplierId);
    const warehouse = warehouses.find((w) => w.id === po.warehouseId);
    const branchId = warehouse?.branchId || branches[0]?.id || 'sanaa-ibn-sina-primary';

    let receivedValueYER = 0;
    const createdBatches: InventoryBatchRecord[] = [];
    const createdMovements: InventoryMovementEntry[] = [];

    const updatedPoLines = po.lines.map((line) => {
      const rec = receiptLines.find((r) => r.productId === line.productId);
      if (!rec || rec.qtyToReceive <= 0) return line;
      const remainingToOrder = line.orderedQty - line.receivedQty;
      const take = Math.min(remainingToOrder, rec.qtyToReceive);
      if (take <= 0) return line;

      receivedValueYER += take * line.unitCostYER;
      const batchId = `BAT-${Date.now().toString().slice(-4)}-${line.productId.slice(-2)}`;
      const batchNumber = rec.batchNumber.trim() || `LOT-${Date.now().toString().slice(-4)}`;
      const expiryDate = rec.expiryDate || '2028-12-31';

      createdBatches.push({
        id: batchId,
        productId: line.productId,
        warehouseId: po.warehouseId,
        batchNumber,
        expiryDate,
        quantity: take,
        reservedQty: 0,
        unitCostYER: line.unitCostYER,
        status: classifyBatchStatus(expiryDate),
        receivedAt: todayDate(),
        supplierId: po.supplierId,
      });

      const prd = products.find((p) => p.id === line.productId);
      adjustInventory(line.productId, take, `استلام أمر شراء ${po.poNumber}`);
      createdMovements.push({
        id: `MOV-${Date.now().toString().slice(-4)}-${line.productId.slice(-3)}`,
        timestamp: nowStamp(),
        productId: line.productId,
        productName: line.productName,
        warehouseId: po.warehouseId,
        batchId,
        batchNumber,
        type: 'purchase_in',
        delta: take,
        balanceAfter: (prd?.stockQty || 0) + take,
        referenceDoc: po.poNumber,
        reason: `استلام مشتريات من المورد ${supplier?.nameAr || po.supplierId}`,
        actorName,
      });

      return {
        ...line,
        receivedQty: line.receivedQty + take,
        batchNumber,
        expiryDate,
      };
    });

    if (receivedValueYER <= 0) {
      return { ok: false, error: 'أدخل كمية مستلمة صالحة لسطر واحد على الأقل.' };
    }

    const allReceived = updatedPoLines.every((l) => l.receivedQty >= l.orderedQty);
    const invoiceId = `INV-P-${Date.now().toString().slice(-4)}`;
    const invoiceNumber = `BILL-SUP-2026-${Math.floor(300 + Math.random() * 699)}`;

    const je = appendPostedJournal(
      'purchasing',
      po.poNumber,
      `استلام مشتريات ${po.poNumber} من ${supplier?.nameAr || ''}`,
      branchId,
      [
        {
          accountId: 'ACC-1200',
          accountCode: '1200',
          accountNameAr: 'المخزون الدوائي والمستلزمات',
          debitYER: receivedValueYER,
          creditYER: 0,
        },
        {
          accountId: 'ACC-2100',
          accountCode: '2100',
          accountNameAr: 'ذمم الموردين الدائنة',
          debitYER: 0,
          creditYER: receivedValueYER,
        },
      ]
    );

    setBatches((prev) => [...createdBatches, ...prev]);
    setInventoryMovements((prev) => [...createdMovements, ...prev]);
    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.id === poId
          ? {
              ...p,
              lines: updatedPoLines,
              status: allReceived ? 'received' : 'partially_received',
              invoiceId,
            }
          : p
      )
    );

    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === po.supplierId
          ? { ...s, balancePayableYER: s.balancePayableYER + receivedValueYER }
          : s
      )
    );

    setInvoices((prev) => [
      {
        id: invoiceId,
        invoiceNumber,
        type: 'purchase_bill',
        branchId,
        partyName: supplier?.nameAr || po.supplierId,
        partyPhone: supplier?.phone,
        referenceDoc: po.poNumber,
        issuedAt: todayDate(),
        dueDate: po.expectedDate,
        subtotalYER: receivedValueYER,
        discountYER: 0,
        taxYER: 0,
        totalYER: receivedValueYER,
        paidYER: 0,
        status: 'unpaid',
        items: createdBatches.map((b) => {
          const line = updatedPoLines.find((l) => l.productId === b.productId);
          return {
            description: `${line?.productName || b.productId} (دفعة ${b.batchNumber})`,
            quantity: b.quantity,
            unitPriceYER: b.unitCostYER,
            lineTotalYER: b.quantity * b.unitCostYER,
          };
        }),
        journalEntryId: je.entry?.id,
      },
      ...prev,
    ]);

    setDebts((prev) => [
      {
        id: `DBT-${Date.now().toString().slice(-4)}`,
        partyType: 'supplier',
        partyId: po.supplierId,
        partyName: supplier?.nameAr || po.supplierId,
        phone: supplier?.phone,
        invoiceId,
        invoiceNumber,
        issuedAt: todayDate(),
        dueDate: po.expectedDate,
        originalAmountYER: receivedValueYER,
        settledAmountYER: 0,
        remainingYER: receivedValueYER,
        status: 'open',
      },
      ...prev,
    ]);

    recordAudit('المشتريات', `استلام أمر الشراء ${po.poNumber} وإثبات فاتورة المورد`, po.poNumber);
    return { ok: true };
  };

  const transferWarehouseStock: AdminErpContextValue['transferWarehouseStock'] = ({
    productId,
    fromWarehouseId,
    toWarehouseId,
    quantity,
    reason,
  }) => {
    if (fromWarehouseId === toWarehouseId) {
      return { ok: false, error: 'يجب اختيار مستودع وجهة مختلف عن المستودع المصدر.' };
    }
    const prd = products.find((p) => p.id === productId);
    if (!prd) return { ok: false, error: 'المنتج غير موجود.' };

    const fefo = selectFefoBatches(batches, productId, quantity, fromWarehouseId);
    if (!fefo.ok) return { ok: false, error: fefo.error };

    const transferRef = `TRF-${Date.now().toString().slice(-5)}`;
    const newBatches: InventoryBatchRecord[] = [];
    const movements: InventoryMovementEntry[] = [];

    setBatches((prev) => {
      const updated = prev.map((b) => {
        const matched = fefo.allocations.find((a) => a.batchId === b.id);
        if (!matched) return b;
        return { ...b, quantity: b.quantity - matched.allocatedQty };
      });
      for (const alloc of fefo.allocations) {
        const newB: InventoryBatchRecord = {
          id: `BAT-TRF-${Date.now().toString().slice(-4)}-${alloc.batchNumber.slice(-2)}`,
          productId,
          warehouseId: toWarehouseId,
          batchNumber: alloc.batchNumber,
          expiryDate: alloc.expiryDate,
          quantity: alloc.allocatedQty,
          reservedQty: 0,
          unitCostYER: alloc.unitCostYER,
          status: classifyBatchStatus(alloc.expiryDate),
          receivedAt: todayDate(),
        };
        newBatches.push(newB);
        movements.push(
          {
            id: `MOV-OUT-${Date.now().toString().slice(-4)}-${alloc.batchNumber}`,
            timestamp: nowStamp(),
            productId,
            productName: prd.name,
            warehouseId: fromWarehouseId,
            batchId: alloc.batchId,
            batchNumber: alloc.batchNumber,
            type: 'transfer_out',
            delta: -alloc.allocatedQty,
            balanceAfter: prd.stockQty,
            referenceDoc: transferRef,
            reason: reason || 'تحويل مخزني بين المستودعات',
            actorName,
          },
          {
            id: `MOV-IN-${Date.now().toString().slice(-4)}-${alloc.batchNumber}`,
            timestamp: nowStamp(),
            productId,
            productName: prd.name,
            warehouseId: toWarehouseId,
            batchId: newB.id,
            batchNumber: alloc.batchNumber,
            type: 'transfer_in',
            delta: alloc.allocatedQty,
            balanceAfter: prd.stockQty,
            referenceDoc: transferRef,
            reason: reason || 'استلام تحويل مخزني',
            actorName,
          }
        );
      }
      return [...newBatches, ...updated];
    });

    setInventoryMovements((prev) => [...movements, ...prev]);
    recordAudit('المخزون', `تحويل ${quantity} من ${prd.name} (${transferRef})`, fromWarehouseId);
    return { ok: true };
  };

  const markBatchDamaged: AdminErpContextValue['markBatchDamaged'] = (
    batchId,
    qtyToWriteOff,
    reason
  ) => {
    const batch = batches.find((b) => b.id === batchId);
    if (!batch) return { ok: false, error: 'الدفعة غير موجودة.' };
    if (qtyToWriteOff <= 0 || qtyToWriteOff > batch.quantity) {
      return { ok: false, error: 'الكمية المراد إتلافها غير صالحة.' };
    }
    const prd = products.find((p) => p.id === batch.productId);
    const remaining = batch.quantity - qtyToWriteOff;

    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? {
              ...b,
              quantity: remaining,
              status: remaining === 0 ? 'damaged' : b.status,
            }
          : b
      )
    );
    adjustInventory(batch.productId, -qtyToWriteOff, `إتلاف/سحب دفعة ${batch.batchNumber}: ${reason}`);
    setInventoryMovements((prev) => [
      {
        id: `MOV-DMG-${Date.now().toString().slice(-4)}`,
        timestamp: nowStamp(),
        productId: batch.productId,
        productName: prd?.name || batch.productId,
        warehouseId: batch.warehouseId,
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        type: 'damage_out',
        delta: -qtyToWriteOff,
        balanceAfter: Math.max(0, (prd?.stockQty || 0) - qtyToWriteOff),
        referenceDoc: `DMG-${batch.batchNumber}`,
        reason: reason || 'سحب دفعة منتهية/تالفة',
        actorName,
      },
      ...prev,
    ]);
    recordAudit('المخزون', `إتلاف/عزل دفعة ${batch.batchNumber}`, prd?.name || batch.productId);
    return { ok: true };
  };

  const postStocktakeSession: AdminErpContextValue['postStocktakeSession'] = (session) => {
    const id = `STK-${Date.now().toString().slice(-4)}`;
    const posted: StocktakeSessionRecord = {
      ...session,
      id,
      status: 'posted',
    };

    const movements: InventoryMovementEntry[] = [];
    for (const line of session.lines) {
      if (line.variance !== 0) {
        adjustInventory(
          line.productId,
          line.variance,
          `تسوية جرد ${session.sessionNumber}`
        );
        movements.push({
          id: `MOV-STK-${Date.now().toString().slice(-4)}-${line.productId.slice(-2)}`,
          timestamp: nowStamp(),
          productId: line.productId,
          productName: line.productName,
          warehouseId: session.warehouseId,
          type: 'stocktake_adj',
          delta: line.variance,
          balanceAfter: line.countedQty,
          referenceDoc: session.sessionNumber,
          reason: session.notes || 'تسوية فروقات الجرد الرسمي',
          actorName,
        });
      }
    }
    if (movements.length > 0) {
      setInventoryMovements((prev) => [...movements, ...prev]);
    }
    setStocktakes((prev) => [posted, ...prev]);
    recordAudit('الجرد المخزني', `ترحيل جلسة الجرد ${session.sessionNumber}`, session.warehouseId);
    return { ok: true };
  };

  const processReturnRequest: AdminErpContextValue['processReturnRequest'] = (returnId, action) => {
    const req = returnsList.find((r) => r.id === returnId);
    if (!req) return { ok: false, error: 'طلب الإرجاع غير موجود.' };
    if (req.status === 'restocked_refunded' || req.status === 'rejected') {
      return { ok: false, error: 'تمت معالجة هذا المرتجع مسبقًا.' };
    }

    if (action === 'reject') {
      setReturnsList((prev) =>
        prev.map((r) => (r.id === returnId ? { ...r, status: 'rejected' } : r))
      );
      recordAudit('المرتجعات', 'رفض طلب إرجاع', req.returnNumber);
      return { ok: true };
    }

    const creditNoteId = `INV-CR-${Date.now().toString().slice(-4)}`;
    const creditNoteNumber = `CRN-2026-${Math.floor(100 + Math.random() * 899)}`;

    const movements: InventoryMovementEntry[] = [];
    for (const item of req.items) {
      if (item.condition === 'resellable') {
        adjustInventory(item.productId, item.quantity, `إرجاع سليم للمخزون (${req.returnNumber})`);
      }
      const prd = products.find((p) => p.id === item.productId);
      movements.push({
        id: `MOV-RET-${Date.now().toString().slice(-4)}-${item.productId.slice(-2)}`,
        timestamp: nowStamp(),
        productId: item.productId,
        productName: item.productName,
        warehouseId: 'WH-MAIN',
        type: item.condition === 'resellable' ? 'return_in' : 'damage_out',
        delta: item.condition === 'resellable' ? item.quantity : 0,
        balanceAfter: (prd?.stockQty || 0) + (item.condition === 'resellable' ? item.quantity : 0),
        referenceDoc: req.returnNumber,
        reason:
          item.condition === 'resellable'
            ? 'إعادة للمخزون الصالح عبر إشعار مرتجع'
            : 'توثيق مرتجع تالف غير قابل لإعادة البيع',
        actorName,
      });
    }
    setInventoryMovements((prev) => [...movements, ...prev]);

    const je = appendPostedJournal(
      'return',
      req.returnNumber,
      `إشعار دائن ومرتجع مبيعات ${req.returnNumber} (${req.customerName})`,
      branches[0]?.id || 'sanaa-ibn-sina-primary',
      [
        {
          accountId: 'ACC-4200',
          accountCode: '4200',
          accountNameAr: 'إيرادات الصيدلية والمتجر الإلكتروني',
          debitYER: req.refundAmountYER,
          creditYER: 0,
          costCenterId: 'CC-PHARM',
        },
        {
          accountId: 'ACC-1010',
          accountCode: '1010',
          accountNameAr: 'الصندوق النقدي الرئيسي',
          debitYER: 0,
          creditYER: req.refundAmountYER,
        },
      ]
    );

    setInvoices((prev) => [
      {
        id: creditNoteId,
        invoiceNumber: creditNoteNumber,
        type: 'credit_note',
        branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
        partyName: req.customerName,
        referenceDoc: req.returnNumber,
        issuedAt: todayDate(),
        dueDate: todayDate(),
        subtotalYER: req.refundAmountYER,
        discountYER: 0,
        taxYER: 0,
        totalYER: req.refundAmountYER,
        paidYER: req.refundAmountYER,
        status: 'credited',
        items: req.items.map((i) => ({
          description: `مرتجع: ${i.productName}`,
          quantity: i.quantity,
          unitPriceYER: i.unitPrice,
          lineTotalYER: i.quantity * i.unitPrice,
        })),
        journalEntryId: je.entry?.id,
      },
      ...prev,
    ]);

    setReturnsList((prev) =>
      prev.map((r) =>
        r.id === returnId
          ? { ...r, status: 'restocked_refunded', creditNoteId }
          : r
      )
    );
    recordAudit('المرتجعات', `اعتماد الإرجاع وإصدار إشعار دائن ${creditNoteNumber}`, req.returnNumber);
    return { ok: true };
  };

  const postManualJournalEntry: AdminErpContextValue['postManualJournalEntry'] = (input) => {
    const res = appendPostedJournal(
      'manual',
      `MAN-${Date.now().toString().slice(-4)}`,
      input.description,
      input.branchId,
      input.lines
    );
    if (!res.ok) return res;
    recordAudit('المحاسبة', `ترحيل قيد يدوي متوازن (${res.entry?.entryNumber})`, input.description);
    return res;
  };

  const recordVoucher: AdminErpContextValue['recordVoucher'] = (input) => {
    if (input.amountYER <= 0) {
      return { ok: false, error: 'المبلغ يجب أن يكون أكبر من صفر.' };
    }
    const cashbox = cashboxes.find((c) => c.id === input.cashboxId);
    if (!cashbox) return { ok: false, error: 'الصندوق أو الحساب غير موجود.' };
    const cashAccount = accounts.find((a) => a.id === cashbox.accountId) || accounts[0];
    const voucherNumber = `${input.type === 'receipt' ? 'RV' : 'PV'}-2026-${Math.floor(600 + Math.random() * 399)}`;

    const contraAccount =
      input.type === 'receipt'
        ? { id: 'ACC-1100', code: '1100', nameAr: 'ذمم المرضى والعملاء' }
        : { id: 'ACC-2100', code: '2100', nameAr: 'ذمم الموردين الدائنة' };

    const lines: JournalEntryLine[] =
      input.type === 'receipt'
        ? [
            {
              accountId: cashAccount.id,
              accountCode: cashAccount.code,
              accountNameAr: cashAccount.nameAr,
              debitYER: input.amountYER,
              creditYER: 0,
            },
            {
              accountId: contraAccount.id,
              accountCode: contraAccount.code,
              accountNameAr: contraAccount.nameAr,
              debitYER: 0,
              creditYER: input.amountYER,
            },
          ]
        : [
            {
              accountId: contraAccount.id,
              accountCode: contraAccount.code,
              accountNameAr: contraAccount.nameAr,
              debitYER: input.amountYER,
              creditYER: 0,
            },
            {
              accountId: cashAccount.id,
              accountCode: cashAccount.code,
              accountNameAr: cashAccount.nameAr,
              debitYER: 0,
              creditYER: input.amountYER,
            },
          ];

    const je = appendPostedJournal(
      'manual',
      voucherNumber,
      `${input.type === 'receipt' ? 'سند قبض' : 'سند صرف'}: ${input.partyName}`,
      input.branchId,
      lines
    );

    const voucher: VoucherRecord = {
      id: `VCH-${Date.now().toString().slice(-4)}`,
      voucherNumber,
      type: input.type,
      date: todayDate(),
      branchId: input.branchId,
      cashboxId: input.cashboxId,
      partyName: input.partyName,
      amountYER: input.amountYER,
      method: input.method,
      linkedInvoiceId: input.linkedInvoiceId,
      notes: input.notes,
      createdBy: actorName,
      journalEntryId: je.entry?.id,
    };

    setVouchers((prev) => [voucher, ...prev]);

    if (input.linkedInvoiceId) {
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== input.linkedInvoiceId) return inv;
          const nextPaid = Math.min(inv.totalYER, inv.paidYER + input.amountYER);
          return {
            ...inv,
            paidYER: nextPaid,
            status:
              nextPaid >= inv.totalYER ? 'paid' : nextPaid > 0 ? 'partially_paid' : 'unpaid',
          };
        })
      );
    }

    if (input.linkedDebtId) {
      setDebts((prev) =>
        prev.map((d) => {
          if (d.id !== input.linkedDebtId) return d;
          const nextSettled = Math.min(d.originalAmountYER, d.settledAmountYER + input.amountYER);
          const nextRem = Math.max(0, d.originalAmountYER - nextSettled);
          return {
            ...d,
            settledAmountYER: nextSettled,
            remainingYER: nextRem,
            status: nextRem === 0 ? 'settled' : 'partial',
          };
        })
      );
    }

    recordAudit('السندات المالية', `${input.type === 'receipt' ? 'سند قبض' : 'سند صرف'} (${voucherNumber})`, input.partyName);
    return { ok: true, voucher };
  };

  const recordExpense: AdminErpContextValue['recordExpense'] = (input) => {
    if (input.amountYER <= 0) {
      return { ok: false, error: 'مبلغ المصروف يجب أن يكون أكبر من صفر.' };
    }
    const cashbox = cashboxes.find((c) => c.id === input.cashboxId) || cashboxes[0];
    const cashAcc = accounts.find((a) => a.id === cashbox.accountId) || accounts[0];
    const expenseNumber = `EXP-2026-${Math.floor(100 + Math.random() * 899)}`;

    const creditAcc =
      input.paymentStatus === 'paid'
        ? { id: cashAcc.id, code: cashAcc.code, nameAr: cashAcc.nameAr }
        : { id: 'ACC-2100', code: '2100', nameAr: 'ذمم الموردين الدائنة' };

    const je = appendPostedJournal(
      'expense',
      expenseNumber,
      `مصروف تشغيلي: ${input.description}`,
      input.branchId,
      [
        {
          accountId: 'ACC-5200',
          accountCode: '5200',
          accountNameAr: 'المصروفات التشغيلية والإدارية',
          debitYER: input.amountYER,
          creditYER: 0,
          costCenterId: input.costCenterId,
        },
        {
          accountId: creditAcc.id,
          accountCode: creditAcc.code,
          accountNameAr: creditAcc.nameAr,
          debitYER: 0,
          creditYER: input.amountYER,
        },
      ]
    );

    const expense: ExpenseRecord = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      expenseNumber,
      date: todayDate(),
      branchId: input.branchId,
      costCenterId: input.costCenterId,
      categoryAr: input.categoryAr,
      description: input.description,
      vendorName: input.vendorName,
      amountYER: input.amountYER,
      cashboxId: input.cashboxId,
      paymentStatus: input.paymentStatus,
      approvedBy: actorName,
      journalEntryId: je.entry?.id,
    };

    setExpenses((prev) => [expense, ...prev]);
    recordAudit('المصروفات', `تسجيل مصروف (${expenseNumber})`, input.categoryAr);
    return { ok: true, expense };
  };

  const resetErpDemoData = () => {
    setActiveBranchId('all');
    setBranches(branchesSeed);
    setStaff(staffEmployeesSeed);
    setPatients(patientsSeed);
    setVisits(visitsSeed);
    setMedicalNotes(medicalNotesSeed);
    setReferrals(referralsSeed);
    setFollowUps(followUpTasksSeed);
    setWaitingQueue(waitingQueueSeed);
    setSurgicalCases(surgicalCasesSeed);
    setPainPrograms(painProgramsSeed);
    setRehabSessions(rehabSessionsSeed);
    setWarehouses(warehousesSeed);
    setBatches(inventoryBatchesSeed);
    setInventoryMovements(inventoryMovementsSeed);
    setSuppliers(suppliersSeed);
    setPurchaseOrders(purchaseOrdersSeed);
    setStocktakes(stocktakesSeed);
    setBrands(brandsSeed);
    setCoupons(couponsSeed);
    setCommercialCustomers(commercialCustomersSeed);
    setDeliveryZones(deliveryZonesSeed);
    setCouriers(couriersSeed);
    setShipments(shipmentsSeed);
    setReturnsList(returnsSeed);
    setPosShifts(posShiftsSeed);
    setPosSales(posSalesSeed);
    setAccounts(accountsSeed);
    setJournalEntries(journalEntriesSeed);
    setInvoices(invoicesSeed);
    setVouchers(vouchersSeed);
    setCashboxes(cashboxesSeed);
    setExpenses(expensesSeed);
    setDebts(debtsSeed);
    setTasks(adminTasksSeed);
  };

  return (
    <AdminErpContext.Provider
      value={{
        activeBranchId,
        setActiveBranchId,
        branches,
        setBranches,
        staff,
        setStaff,
        patients,
        setPatients,
        visits,
        setVisits,
        medicalNotes,
        referrals,
        setReferrals,
        followUps,
        setFollowUps,
        waitingQueue,
        setWaitingQueue,
        surgicalCases,
        setSurgicalCases,
        painPrograms,
        setPainPrograms,
        rehabSessions,
        setRehabSessions,
        warehouses,
        setWarehouses,
        batches,
        setBatches,
        inventoryMovements,
        suppliers,
        setSuppliers,
        purchaseOrders,
        setPurchaseOrders,
        stocktakes,
        setStocktakes,
        brands,
        setBrands,
        coupons,
        setCoupons,
        commercialCustomers,
        setCommercialCustomers,
        deliveryZones,
        setDeliveryZones,
        couriers,
        setCouriers,
        shipments,
        setShipments,
        returnsList,
        setReturnsList,
        posShifts,
        setPosShifts,
        posSales,
        accounts,
        setAccounts,
        journalEntries,
        invoices,
        vouchers,
        cashboxes,
        setCashboxes,
        costCenters,
        expenses,
        debts,
        tasks,
        setTasks,
        createClinicVisitAndInvoice,
        addMedicalNote,
        completePosSale,
        receivePurchaseOrder,
        transferWarehouseStock,
        markBatchDamaged,
        postStocktakeSession,
        processReturnRequest,
        postManualJournalEntry,
        recordVoucher,
        recordExpense,
        resetErpDemoData,
      }}
    >
      {children}
    </AdminErpContext.Provider>
  );
};

export const useAdminErp = () => {
  const ctx = useContext(AdminErpContext);
  if (!ctx) throw new Error('useAdminErp must be used within AdminErpProvider');
  return ctx;
};

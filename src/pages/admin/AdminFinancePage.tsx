import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Landmark,
  Plus,
  Printer,
  Receipt,
  Scale,
  Trash2,
  Wallet,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  ChartCard,
  DataTable,
  DataTableColumn,
  FilterBar,
  Modal,
  PageHeader,
  PermissionGuard,
  StatCard,
  ToastBanner,
} from '../../components/admin/ui';
import { CustomSelect, SearchableSelect } from '../../components/ui/select';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useClinic } from '../../context/ClinicContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  AgingBucket,
  buildFinancialStatements,
  calculateAgingBucket,
  summarizeDebtAging,
  validateDoubleEntry,
} from '../../services/erpEngines';
import {
  DebtRecord,
  ExpenseRecord,
  InvoiceRecord,
  JournalEntryLine,
  JournalEntryRecord,
  VoucherRecord,
} from '../../types/adminErp';

type FinanceTab =
  | 'invoices'
  | 'vouchers'
  | 'cashboxes_expenses'
  | 'debts'
  | 'journal'
  | 'statements';

const INVOICE_TYPE_META: Record<
  InvoiceRecord['type'],
  { ar: string; en: string; badge: string }
> = {
  clinic_service: {
    ar: 'فاتورة عيادة',
    en: 'Clinic Service',
    badge:
      'bg-[#F0F7FB] text-[#1B4965] border-sky-200 dark:bg-[#173C52] dark:text-[#97CDE9] dark:border-sky-800',
  },
  store_order: {
    ar: 'طلب متجر',
    en: 'Store Order',
    badge:
      'bg-[#ECF8F1] text-[#006464] border-emerald-200 dark:bg-[#0F2922] dark:text-[#6CBE45] dark:border-emerald-800',
  },
  pos_sale: {
    ar: 'بيع صيدلية POS',
    en: 'Pharmacy POS',
    badge:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800',
  },
  purchase_bill: {
    ar: 'فاتورة مورد',
    en: 'Supplier Bill',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  },
  credit_note: {
    ar: 'إشعار دائن',
    en: 'Credit Note',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
  },
};

const INVOICE_STATUS_META: Record<
  InvoiceRecord['status'],
  { ar: string; en: string; badge: string }
> = {
  paid: {
    ar: 'مدفوعة',
    en: 'Paid',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  },
  partially_paid: {
    ar: 'مدفوعة جزئيًا',
    en: 'Partial',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  },
  unpaid: {
    ar: 'غير مدفوعة',
    en: 'Unpaid',
    badge:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
  },
  credited: {
    ar: 'مرتجع دائن',
    en: 'Credited',
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
};

export const AdminFinancePage: React.FC = () => {
  const { currentUser, hasPermission } = useDataStore();
  const {
    activeBranchId,
    branches,
    accounts,
    journalEntries,
    invoices,
    vouchers,
    cashboxes,
    costCenters,
    expenses,
    debts,
    postManualJournalEntry,
    recordVoucher,
    recordExpense,
  } = useAdminErp();
  const { formatPrice } = useClinic();
  const { lang } = useLanguage();

  const canAccess =
    hasPermission('manage_finance') || currentUser?.roleId === 'auditor';
  const isReadOnly = !hasPermission('manage_finance');
  const canPostManualJe = hasPermission('post_journal_entries');

  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<FinanceTab>(() => {
    const t = searchParams.get('tab');
    return t === 'vouchers' ||
      t === 'cashboxes_expenses' ||
      t === 'debts' ||
      t === 'journal' ||
      t === 'statements'
      ? t
      : 'invoices';
  });
  useEffect(() => {
    const t = searchParams.get('tab');
    if (
      t === 'invoices' ||
      t === 'vouchers' ||
      t === 'cashboxes_expenses' ||
      t === 'debts' ||
      t === 'journal' ||
      t === 'statements'
    ) {
      setActiveTab(t);
    }
  }, [searchParams]);
  const [invoiceTypeFilter, setInvoiceTypeFilter] = useState<string>('all');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>('all');
  const [debtPartyFilter, setDebtPartyFilter] = useState<string>('all');
  const [journalView, setJournalView] = useState<'entries' | 'coa'>('entries');
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Modals
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
  const [selectedJournal, setSelectedJournal] = useState<JournalEntryRecord | null>(null);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [jeModalOpen, setJeModalOpen] = useState(false);

  // Voucher form
  const [vType, setVType] = useState<'receipt' | 'payment'>('receipt');
  const [vBranchId, setVBranchId] = useState(
    branches[0]?.id || 'sanaa-ibn-sina-primary'
  );
  const [vCashboxId, setVCashboxId] = useState(cashboxes[0]?.id || 'CBX-MAIN');
  const [vPartyName, setVPartyName] = useState('');
  const [vAmountYER, setVAmountYER] = useState<number>(0);
  const [vMethod, setVMethod] = useState<'cash' | 'epayment' | 'bank_transfer'>('cash');
  const [vLinkedInvoiceId, setVLinkedInvoiceId] = useState<string>('');
  const [vLinkedDebtId, setVLinkedDebtId] = useState<string>('');
  const [vNotes, setVNotes] = useState('');

  // Expense form
  const [expBranchId, setExpBranchId] = useState(
    branches[0]?.id || 'sanaa-ibn-sina-primary'
  );
  const [expCostCenterId, setExpCostCenterId] = useState(
    costCenters[0]?.id || 'CC-CLINIC'
  );
  const [expCategoryAr, setExpCategoryAr] = useState('مستلزمات تشغيلية وطبية');
  const [expDescription, setExpDescription] = useState('');
  const [expVendorName, setExpVendorName] = useState('');
  const [expAmountYER, setExpAmountYER] = useState<number>(0);
  const [expCashboxId, setExpCashboxId] = useState(cashboxes[0]?.id || 'CBX-MAIN');
  const [expStatus, setExpStatus] = useState<'paid' | 'payable'>('paid');

  // Manual Journal Entry form
  const [jeDate, setJeDate] = useState(new Date().toISOString().slice(0, 10));
  const [jeBranchId, setJeBranchId] = useState(
    branches[0]?.id || 'sanaa-ibn-sina-primary'
  );
  const [jeDescription, setJeDescription] = useState('');
  const [jeLines, setJeLines] = useState<JournalEntryLine[]>([
    {
      accountId: accounts[0]?.id || 'ACC-1010',
      accountCode: accounts[0]?.code || '1010',
      accountNameAr: accounts[0]?.nameAr || 'الصندوق النقدي الرئيسي',
      debitYER: 0,
      creditYER: 0,
    },
    {
      accountId: accounts[7]?.id || 'ACC-4100',
      accountCode: accounts[7]?.code || '4100',
      accountNameAr: accounts[7]?.nameAr || 'إيرادات العيادات والاستشارات والتأهيل',
      debitYER: 0,
      creditYER: 0,
    },
  ]);

  const branchJournalEntries = useMemo(
    () =>
      activeBranchId === 'all'
        ? journalEntries
        : journalEntries.filter((j) => j.branchId === activeBranchId),
    [journalEntries, activeBranchId]
  );

  const statements = useMemo(
    () => buildFinancialStatements(accounts, branchJournalEntries),
    [accounts, branchJournalEntries]
  );

  const branchInvoices = useMemo(
    () =>
      invoices.filter((inv) => {
        if (activeBranchId !== 'all' && inv.branchId !== activeBranchId) return false;
        if (invoiceTypeFilter !== 'all' && inv.type !== invoiceTypeFilter) return false;
        if (invoiceStatusFilter !== 'all' && inv.status !== invoiceStatusFilter)
          return false;
        return true;
      }),
    [invoices, activeBranchId, invoiceTypeFilter, invoiceStatusFilter]
  );

  const branchVouchers = useMemo(
    () =>
      activeBranchId === 'all'
        ? vouchers
        : vouchers.filter((v) => v.branchId === activeBranchId),
    [vouchers, activeBranchId]
  );

  const branchExpenses = useMemo(
    () =>
      activeBranchId === 'all'
        ? expenses
        : expenses.filter((e) => e.branchId === activeBranchId),
    [expenses, activeBranchId]
  );

  const filteredDebts = useMemo(
    () =>
      debts.filter((d) => {
        if (debtPartyFilter === 'receivable') return d.partyType !== 'supplier';
        if (debtPartyFilter === 'payable') return d.partyType === 'supplier';
        return true;
      }),
    [debts, debtPartyFilter]
  );

  const cashboxesWithLiveBalance = useMemo(
    () =>
      cashboxes
        .filter((c) => activeBranchId === 'all' || c.branchId === activeBranchId)
        .map((c) => {
          const tbRow = statements.trial.rows.find((r) => r.accountId === c.accountId);
          return {
            ...c,
            liveBalanceYER: tbRow ? tbRow.netBalanceYER : c.openingBalanceYER,
          };
        }),
    [cashboxes, activeBranchId, statements.trial.rows]
  );

  const totalLiquidityYER = cashboxesWithLiveBalance.reduce(
    (s, c) => s + c.liveBalanceYER,
    0
  );

  const openReceivablesYER = debts
    .filter((d) => d.partyType !== 'supplier' && d.status !== 'settled')
    .reduce((s, d) => s + d.remainingYER, 0);

  const openPayablesYER = debts
    .filter((d) => d.partyType === 'supplier' && d.status !== 'settled')
    .reduce((s, d) => s + d.remainingYER, 0);

  const receivablesAging = useMemo(
    () => summarizeDebtAging(debts.filter((d) => d.partyType !== 'supplier')),
    [debts]
  );
  const payablesAging = useMemo(
    () => summarizeDebtAging(debts.filter((d) => d.partyType === 'supplier')),
    [debts]
  );

  const agingChartData = useMemo(
    () =>
      (['0-30', '31-60', '61-90', '90+'] as AgingBucket[]).map((bucket) => ({
        bucket:
          lang === 'ar'
            ? bucket === '90+'
              ? '+90 يوم'
              : `${bucket} يوم`
            : `${bucket}d`,
        receivables: receivablesAging[bucket],
        payables: payablesAging[bucket],
      })),
    [receivablesAging, payablesAging, lang]
  );

  const costCenterChartData = useMemo(
    () =>
      costCenters.map((cc) => ({
        name: lang === 'ar' ? cc.nameAr : cc.nameEn,
        amount: branchExpenses
          .filter((e) => e.costCenterId === cc.id)
          .reduce((s, e) => s + e.amountYER, 0),
      })),
    [costCenters, branchExpenses, lang]
  );

  const plChartData = useMemo(
    () => [
      {
        name: lang === 'ar' ? 'الإيرادات' : 'Revenues',
        amount: statements.revenuesYER,
      },
      {
        name: lang === 'ar' ? 'المصروفات والتكلفة' : 'Expenses & COGS',
        amount: statements.expensesYER,
      },
      {
        name: lang === 'ar' ? 'صافي الربح' : 'Net Profit',
        amount: Math.max(0, statements.netProfitYER),
      },
    ],
    [statements, lang]
  );

  const jeValidation = useMemo(() => validateDoubleEntry(jeLines), [jeLines]);

  const openVoucherForInvoice = (inv: InvoiceRecord) => {
    const remaining = Math.max(0, inv.totalYER - inv.paidYER);
    const linkedDebt = debts.find((d) => d.invoiceId === inv.id && d.status !== 'settled');
    setVType(inv.type === 'purchase_bill' ? 'payment' : 'receipt');
    setVBranchId(inv.branchId);
    setVPartyName(inv.partyName);
    setVAmountYER(remaining);
    setVLinkedInvoiceId(inv.id);
    setVLinkedDebtId(linkedDebt?.id || '');
    setVNotes(
      lang === 'ar'
        ? `سداد الفاتورة ${inv.invoiceNumber}`
        : `Settlement for ${inv.invoiceNumber}`
    );
    setVoucherModalOpen(true);
  };

  const openVoucherForDebt = (debt: DebtRecord) => {
    setVType(debt.partyType === 'supplier' ? 'payment' : 'receipt');
    setVPartyName(debt.partyName);
    setVAmountYER(debt.remainingYER);
    setVLinkedInvoiceId(debt.invoiceId);
    setVLinkedDebtId(debt.id);
    setVNotes(
      lang === 'ar'
        ? `تسوية ذمة (${debt.invoiceNumber})`
        : `Debt settlement (${debt.invoiceNumber})`
    );
    setVoucherModalOpen(true);
  };

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vPartyName.trim() || vAmountYER <= 0) {
      setToast({
        type: 'error',
        message:
          lang === 'ar'
            ? 'يرجى إدخال اسم الطرف ومبلغ صحيح.'
            : 'Please provide party name and valid amount.',
      });
      return;
    }
    const res = recordVoucher({
      type: vType,
      branchId: vBranchId,
      cashboxId: vCashboxId,
      partyName: vPartyName.trim(),
      amountYER: Number(vAmountYER),
      method: vMethod,
      linkedInvoiceId: vLinkedInvoiceId || undefined,
      linkedDebtId: vLinkedDebtId || undefined,
      notes: vNotes.trim(),
    });
    if (!res.ok) {
      setToast({ type: 'error', message: res.error || 'Error' });
      return;
    }
    setVoucherModalOpen(false);
    setVPartyName('');
    setVAmountYER(0);
    setVLinkedInvoiceId('');
    setVLinkedDebtId('');
    setVNotes('');
    setToast({
      type: 'success',
      message:
        lang === 'ar'
          ? `تم إصدار السند (${res.voucher?.voucherNumber}) وترحيل القيد المزدوج تلقائيًا.`
          : `Voucher ${res.voucher?.voucherNumber} posted with double-entry journal.`,
    });
  };

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDescription.trim() || !expVendorName.trim() || expAmountYER <= 0) {
      setToast({
        type: 'error',
        message:
          lang === 'ar'
            ? 'يرجى تعبئة وصف المصروف والجهة والمبلغ.'
            : 'Please complete description, vendor, and amount.',
      });
      return;
    }
    const res = recordExpense({
      branchId: expBranchId,
      costCenterId: expCostCenterId,
      categoryAr: expCategoryAr,
      description: expDescription.trim(),
      vendorName: expVendorName.trim(),
      amountYER: Number(expAmountYER),
      cashboxId: expCashboxId,
      paymentStatus: expStatus,
    });
    if (!res.ok) {
      setToast({ type: 'error', message: res.error || 'Error' });
      return;
    }
    setExpenseModalOpen(false);
    setExpDescription('');
    setExpVendorName('');
    setExpAmountYER(0);
    setToast({
      type: 'success',
      message:
        lang === 'ar'
          ? `تم اعتماد المصروف (${res.expense?.expenseNumber}) وترحيله محاسبيًا.`
          : `Expense ${res.expense?.expenseNumber} recorded & posted.`,
    });
  };

  const handlePostManualJe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jeDescription.trim()) {
      setToast({
        type: 'error',
        message:
          lang === 'ar' ? 'أدخل بيان القيد المحاسبي.' : 'Enter journal description.',
      });
      return;
    }
    const res = postManualJournalEntry({
      date: jeDate,
      branchId: jeBranchId,
      description: jeDescription.trim(),
      lines: jeLines,
    });
    if (!res.ok) {
      setToast({ type: 'error', message: res.error || 'Validation failed' });
      return;
    }
    setJeModalOpen(false);
    setJeDescription('');
    setToast({
      type: 'success',
      message:
        lang === 'ar'
          ? `تم ترحيل القيد المزدوج (${res.entry?.entryNumber}) بنجاح.`
          : `Journal entry ${res.entry?.entryNumber} posted.`,
    });
  };

  const exportTrialBalanceCsv = () => {
    const header = [
      lang === 'ar' ? 'الرمز' : 'Code',
      lang === 'ar' ? 'الحساب' : 'Account',
      lang === 'ar' ? 'النوع' : 'Type',
      lang === 'ar' ? 'مدين (ر.ي)' : 'Debit',
      lang === 'ar' ? 'دائن (ر.ي)' : 'Credit',
      lang === 'ar' ? 'الرصيد الصافي' : 'Net Balance',
    ];
    const rows = statements.trial.rows.map((r) => [
      r.code,
      lang === 'ar' ? r.nameAr : r.nameEn,
      r.type,
      String(r.debitTotalYER),
      String(r.creditTotalYER),
      String(r.netBalanceYER),
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nodisc-trial-balance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const invoiceColumns: DataTableColumn<InvoiceRecord>[] = [
    {
      key: 'invoiceNumber',
      headerAr: 'رقم الفاتورة',
      headerEn: 'Invoice #',
      sortable: true,
      sortValue: (r) => r.invoiceNumber,
      exportValue: (r) => r.invoiceNumber,
      render: (r) => (
        <div className="space-y-0.5">
          <span className="font-bold text-slate-900 dark:text-white tabular-nums block">
            {r.invoiceNumber}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {r.issuedAt} · {r.referenceDoc}
          </span>
        </div>
      ),
    },
    {
      key: 'type',
      headerAr: 'المصدر',
      headerEn: 'Source',
      render: (r) => {
        const meta = INVOICE_TYPE_META[r.type];
        return (
          <span
            className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${meta.badge}`}
          >
            {lang === 'ar' ? meta.ar : meta.en}
          </span>
        );
      },
    },
    {
      key: 'partyName',
      headerAr: 'الطرف',
      headerEn: 'Party',
      sortable: true,
      sortValue: (r) => r.partyName,
      exportValue: (r) => r.partyName,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {r.partyName}
          </p>
          {r.partyPhone && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">
              {r.partyPhone}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'totalYER',
      headerAr: 'الإجمالي',
      headerEn: 'Total',
      sortable: true,
      sortValue: (r) => r.totalYER,
      exportValue: (r) => r.totalYER,
      render: (r) => (
        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
          {formatPrice(r.totalYER)}
        </span>
      ),
    },
    {
      key: 'paidYER',
      headerAr: 'المدفوع / المتبقي',
      headerEn: 'Paid / Due',
      render: (r) => {
        const rem = Math.max(0, r.totalYER - r.paidYER);
        return (
          <div className="tabular-nums text-[11px]">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 block">
              {formatPrice(r.paidYER)}
            </span>
            {rem > 0 && (
              <span className="text-rose-600 dark:text-rose-400">
                {lang === 'ar' ? `متبقي: ${formatPrice(rem)}` : `Due: ${formatPrice(rem)}`}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (r) => {
        const meta = INVOICE_STATUS_META[r.status];
        return (
          <span
            className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${meta.badge}`}
          >
            {lang === 'ar' ? meta.ar : meta.en}
          </span>
        );
      },
    },
    {
      key: 'actions',
      headerAr: 'إجراءات',
      headerEn: 'Actions',
      render: (r) => {
        const rem = Math.max(0, r.totalYER - r.paidYER);
        return (
          <div
            className="flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedInvoice(r)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#334155] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1"
            >
              <Printer className="w-3 h-3" />
              <span>{lang === 'ar' ? 'عرض' : 'View'}</span>
            </button>
            {!isReadOnly && rem > 0 && r.status !== 'credited' && (
              <button
                type="button"
                onClick={() => openVoucherForInvoice(r)}
                className="px-2.5 py-1 rounded-lg bg-[#D4A843] text-[#0B1F2B] hover:bg-[#c59a38] text-[11px] font-bold"
              >
                {r.type === 'purchase_bill'
                  ? lang === 'ar'
                    ? 'سند صرف'
                    : 'Pay'
                  : lang === 'ar'
                  ? 'سند قبض'
                  : 'Collect'}
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const voucherColumns: DataTableColumn<VoucherRecord>[] = [
    {
      key: 'voucherNumber',
      headerAr: 'رقم السند',
      headerEn: 'Voucher #',
      sortable: true,
      sortValue: (v) => v.voucherNumber,
      exportValue: (v) => v.voucherNumber,
      render: (v) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white tabular-nums block">
            {v.voucherNumber}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {v.date}
          </span>
        </div>
      ),
    },
    {
      key: 'type',
      headerAr: 'النوع',
      headerEn: 'Type',
      render: (v) =>
        v.type === 'receipt' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800">
            <ArrowDownLeft className="w-3 h-3" />
            {lang === 'ar' ? 'سند قبض' : 'Receipt'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800">
            <ArrowUpRight className="w-3 h-3" />
            {lang === 'ar' ? 'سند صرف' : 'Payment'}
          </span>
        ),
    },
    {
      key: 'partyName',
      headerAr: 'الطرف',
      headerEn: 'Party',
      exportValue: (v) => v.partyName,
      render: (v) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">{v.partyName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
            {v.notes}
          </p>
        </div>
      ),
    },
    {
      key: 'cashbox',
      headerAr: 'الصندوق / الحساب',
      headerEn: 'Cashbox',
      render: (v) => {
        const cbx = cashboxes.find((c) => c.id === v.cashboxId);
        return (
          <span className="text-slate-700 dark:text-slate-200">
            {cbx ? (lang === 'ar' ? cbx.nameAr : cbx.nameEn) : v.cashboxId}
          </span>
        );
      },
    },
    {
      key: 'amountYER',
      headerAr: 'المبلغ',
      headerEn: 'Amount',
      sortable: true,
      sortValue: (v) => v.amountYER,
      exportValue: (v) => v.amountYER,
      render: (v) => (
        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
          {formatPrice(v.amountYER)}
        </span>
      ),
    },
    {
      key: 'createdBy',
      headerAr: 'الموظف',
      headerEn: 'By',
      render: (v) => (
        <span className="text-slate-600 dark:text-slate-300">{v.createdBy}</span>
      ),
    },
  ];

  const expenseColumns: DataTableColumn<ExpenseRecord>[] = [
    {
      key: 'expenseNumber',
      headerAr: 'المرجع',
      headerEn: 'Expense #',
      exportValue: (e) => e.expenseNumber,
      render: (e) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white tabular-nums block">
            {e.expenseNumber}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {e.date}
          </span>
        </div>
      ),
    },
    {
      key: 'categoryAr',
      headerAr: 'البند والبيان',
      headerEn: 'Category & Details',
      exportValue: (e) => e.description,
      render: (e) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{e.categoryAr}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {e.description} · {e.vendorName}
          </p>
        </div>
      ),
    },
    {
      key: 'costCenter',
      headerAr: 'مركز التكلفة',
      headerEn: 'Cost Center',
      render: (e) => {
        const cc = costCenters.find((c) => c.id === e.costCenterId);
        return (
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px]">
            {cc ? (lang === 'ar' ? cc.nameAr : cc.nameEn) : e.costCenterId}
          </span>
        );
      },
    },
    {
      key: 'amountYER',
      headerAr: 'المبلغ',
      headerEn: 'Amount',
      sortable: true,
      sortValue: (e) => e.amountYER,
      exportValue: (e) => e.amountYER,
      render: (e) => (
        <span className="font-bold text-rose-700 dark:text-rose-400 tabular-nums">
          {formatPrice(e.amountYER)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (e) => (
        <span
          className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
            e.paymentStatus === 'paid'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800'
          }`}
        >
          {e.paymentStatus === 'paid'
            ? lang === 'ar'
              ? 'مدفوع'
              : 'Paid'
            : lang === 'ar'
            ? 'آجل مستحق'
            : 'Payable'}
        </span>
      ),
    },
  ];

  const debtColumns: DataTableColumn<DebtRecord>[] = [
    {
      key: 'partyName',
      headerAr: 'الطرف والهاتف',
      headerEn: 'Party',
      exportValue: (d) => d.partyName,
      render: (d) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{d.partyName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {d.invoiceNumber} {d.phone ? `· ${d.phone}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'partyType',
      headerAr: 'التصنيف',
      headerEn: 'Direction',
      render: (d) =>
        d.partyType === 'supplier' ? (
          <span className="px-2 py-0.5 rounded-md border text-[11px] font-semibold bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800">
            {lang === 'ar' ? 'ذمة دائنة (مورد)' : 'Supplier Payable'}
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-md border text-[11px] font-semibold bg-[#F0F7FB] text-[#1B4965] border-sky-200 dark:bg-[#173C52] dark:text-[#97CDE9] dark:border-sky-800">
            {lang === 'ar' ? 'ذمة مدينة (مريض/عميل)' : 'Receivable'}
          </span>
        ),
    },
    {
      key: 'aging',
      headerAr: 'عمر الدين',
      headerEn: 'Aging Bucket',
      render: (d) => {
        const bucket = calculateAgingBucket(d.dueDate);
        return (
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold tabular-nums">
            {bucket} {lang === 'ar' ? 'يوم' : 'd'} · {d.dueDate}
          </span>
        );
      },
    },
    {
      key: 'remainingYER',
      headerAr: 'المتبقي / الأصلي',
      headerEn: 'Remaining / Orig',
      sortable: true,
      sortValue: (d) => d.remainingYER,
      exportValue: (d) => d.remainingYER,
      render: (d) => (
        <div className="tabular-nums">
          <span className="font-bold text-slate-900 dark:text-white block">
            {formatPrice(d.remainingYER)}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {lang === 'ar' ? 'من' : 'of'} {formatPrice(d.originalAmountYER)}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      headerAr: 'تسوية',
      headerEn: 'Settle',
      render: (d) =>
        d.status === 'settled' ? (
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lang === 'ar' ? 'مسددة' : 'Settled'}
          </span>
        ) : isReadOnly ? (
          <span className="text-[11px] text-slate-400">—</span>
        ) : (
          <button
            type="button"
            onClick={() => openVoucherForDebt(d)}
            className="px-2.5 py-1 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-[11px] font-semibold"
          >
            {lang === 'ar' ? 'تسوية بسند' : 'Settle'}
          </button>
        ),
    },
  ];

  const journalColumns: DataTableColumn<JournalEntryRecord>[] = [
    {
      key: 'entryNumber',
      headerAr: 'رقم القيد',
      headerEn: 'Entry #',
      sortable: true,
      sortValue: (j) => j.entryNumber,
      exportValue: (j) => j.entryNumber,
      render: (j) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white tabular-nums block">
            {j.entryNumber}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {j.date} · {j.sourceRef}
          </span>
        </div>
      ),
    },
    {
      key: 'sourceModule',
      headerAr: 'الوحدة',
      headerEn: 'Module',
      render: (j) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold uppercase">
          {j.sourceModule}
        </span>
      ),
    },
    {
      key: 'description',
      headerAr: 'البيان المحاسبي',
      headerEn: 'Description',
      exportValue: (j) => j.description,
      render: (j) => (
        <div>
          <p className="font-medium text-slate-900 dark:text-white">{j.description}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {j.lines.length} {lang === 'ar' ? 'سطور' : 'lines'} · {j.createdBy}
          </p>
        </div>
      ),
    },
    {
      key: 'totalDebitYER',
      headerAr: 'المدين = الدائن',
      headerEn: 'Debit = Credit',
      sortable: true,
      sortValue: (j) => j.totalDebitYER,
      exportValue: (j) => j.totalDebitYER,
      render: (j) => (
        <span className="font-bold text-[#9B7125] dark:text-[#D4A843] tabular-nums">
          {formatPrice(j.totalDebitYER)}
        </span>
      ),
    },
    {
      key: 'actions',
      headerAr: 'التفاصيل',
      headerEn: 'Inspect',
      render: (j) => (
        <button
          type="button"
          onClick={() => setSelectedJournal(j)}
          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#334155] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449]"
        >
          {lang === 'ar' ? 'عرض السطور' : 'Lines'}
        </button>
      ),
    },
  ];

  const tabs: {
    id: FinanceTab;
    ar: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'invoices', ar: 'الفواتير', en: 'Invoices', icon: Receipt },
    { id: 'vouchers', ar: 'السندات (قبض/صرف)', en: 'Vouchers', icon: ArrowDownLeft },
    {
      id: 'cashboxes_expenses',
      ar: 'الصناديق والمصروفات',
      en: 'Cashboxes & Expenses',
      icon: Wallet,
    },
    { id: 'debts', ar: 'الذمم وأعمار الديون', en: 'Debts & Aging', icon: Clock },
    {
      id: 'journal',
      ar: 'دليل الحسابات والقيود',
      en: 'COA & Journal',
      icon: BookOpen,
    },
    {
      id: 'statements',
      ar: 'الميزان والقوائم المالية',
      en: 'Trial Balance & Statements',
      icon: Scale,
    },
  ];

  if (!canAccess) {
    return (
      <AdminLayout titleAr="المالية والمحاسبة" titleEn="Finance & Accounting">
        <PermissionGuard permission="manage_finance" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titleAr="المالية والمحاسبة" titleEn="Finance & Accounting">
      <PageHeader
        titleAr="النظام المالي والمحاسبي المزدوج"
        titleEn="Double-Entry Finance & Accounting"
        subtitleAr="ربط محاسبي فوري للفواتير الطبية، الصيدلية POS، المتجر، المشتريات، الصناديق والذمم"
        subtitleEn="Unified double-entry accounting across Clinic, Pharmacy POS, Store, Purchasing, Cashboxes & Aging"
        actions={
          !isReadOnly ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setVType('receipt');
                  setVLinkedInvoiceId('');
                  setVLinkedDebtId('');
                  setVPartyName('');
                  setVAmountYER(0);
                  setVNotes('');
                  setVoucherModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#D4A843] hover:bg-[#c59a38] text-[#0B1F2B] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'سند قبض / صرف' : 'New Voucher'}</span>
              </button>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#243449] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تسجيل مصروف' : 'New Expense'}</span>
              </button>
              {canPostManualJe && (
                <button
                  type="button"
                  onClick={() => setJeModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'قيد يومية يدوي' : 'Manual Journal'}</span>
                </button>
              )}
            </>
          ) : (
            <span className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-semibold">
              {lang === 'ar'
                ? 'وضع المراجعة والتدقيق (للقراءة فقط)'
                : 'Auditor View (Read-Only)'}
            </span>
          )
        }
      />

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={lang === 'ar' ? 'السيولة النقدية والبنكية' : 'Cash & Bank Liquidity'}
          value={formatPrice(totalLiquidityYER)}
          subtitle={
            lang === 'ar'
              ? `${cashboxesWithLiveBalance.length} صناديق وحسابات نشطة`
              : `${cashboxesWithLiveBalance.length} active cashboxes`
          }
          icon={Landmark}
          domain="finance"
        />
        <StatCard
          title={lang === 'ar' ? 'إجمالي الإيرادات المرحلة' : 'Posted Revenues'}
          value={formatPrice(statements.revenuesYER)}
          subtitle={
            lang === 'ar'
              ? `${invoices.length} فاتورة في النظام`
              : `${invoices.length} invoices recorded`
          }
          icon={FileText}
          domain="pharmacy"
        />
        <StatCard
          title={lang === 'ar' ? 'صافي الربح المحاسبي' : 'Net Accounting Profit'}
          value={formatPrice(statements.netProfitYER)}
          subtitle={
            lang === 'ar'
              ? `المصروفات: ${formatPrice(statements.expensesYER)}`
              : `Expenses: ${formatPrice(statements.expensesYER)}`
          }
          icon={Scale}
          domain="medical"
        />
        <StatCard
          title={lang === 'ar' ? 'الذمم المدينة / الدائنة' : 'Receivables / Payables'}
          value={formatPrice(openReceivablesYER)}
          subtitle={
            lang === 'ar'
              ? `مستحق للموردين: ${formatPrice(openPayablesYER)}`
              : `Supplier Payables: ${formatPrice(openPayablesYER)}`
          }
          icon={Clock}
          domain="warning"
        />
      </div>

      {/* Sub-navigation Tabs */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-1.5 flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#1B4965] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#243449]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#D4A843]' : ''}`} />
              <span>{lang === 'ar' ? tab.ar : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          <FilterBar>
            <CustomSelect
              size="sm"
              value={invoiceTypeFilter}
              onChange={setInvoiceTypeFilter}
              className="w-full sm:w-48"
              options={[
                { value: 'all', label: lang === 'ar' ? 'كل أنواع الفواتير' : 'All Types' },
                { value: 'clinic_service', label: lang === 'ar' ? 'فواتير العيادة' : 'Clinic Service' },
                { value: 'pos_sale', label: lang === 'ar' ? 'مبيعات الصيدلية POS' : 'Pharmacy POS' },
                { value: 'store_order', label: lang === 'ar' ? 'طلبات المتجر' : 'Store Orders' },
                { value: 'purchase_bill', label: lang === 'ar' ? 'فواتير الموردين' : 'Supplier Bills' },
                { value: 'credit_note', label: lang === 'ar' ? 'إشعارات دائنة' : 'Credit Notes' },
              ]}
            />
            <CustomSelect
              size="sm"
              value={invoiceStatusFilter}
              onChange={setInvoiceStatusFilter}
              className="w-full sm:w-44"
              options={[
                { value: 'all', label: lang === 'ar' ? 'كل حالات السداد' : 'All Statuses' },
                { value: 'paid', label: lang === 'ar' ? 'مدفوعة' : 'Paid' },
                { value: 'partially_paid', label: lang === 'ar' ? 'مدفوعة جزئيًا' : 'Partial' },
                { value: 'unpaid', label: lang === 'ar' ? 'غير مدفوعة' : 'Unpaid' },
                { value: 'credited', label: lang === 'ar' ? 'إشعار دائن' : 'Credited' },
              ]}
            />
          </FilterBar>

          <DataTable
            data={branchInvoices}
            columns={invoiceColumns}
            rowKey={(r) => r.id}
            searchPlaceholderAr="بحث برقم الفاتورة أو اسم المريض/العميل..."
            searchPlaceholderEn="Search invoice # or party..."
            exportFilename="nodisc-invoices"
            enablePrint
          />
        </div>
      )}

      {/* TAB 2: VOUCHERS */}
      {activeTab === 'vouchers' && (
        <DataTable
          data={branchVouchers}
          columns={voucherColumns}
          rowKey={(v) => v.id}
          searchPlaceholderAr="بحث برقم السند أو الطرف..."
          searchPlaceholderEn="Search voucher # or party..."
          exportFilename="nodisc-vouchers"
        />
      )}

      {/* TAB 3: CASHBOXES & EXPENSES */}
      {activeTab === 'cashboxes_expenses' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cashboxesWithLiveBalance.map((cbx) => (
              <div
                key={cbx.id}
                className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 space-y-2 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FBF8EE] text-[#9B7125] dark:bg-[#D4A843]/15 dark:text-[#D4A843]">
                    {cbx.code}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {cbx.type === 'ewallet'
                      ? lang === 'ar'
                        ? 'محفظة / بنك'
                        : 'E-Wallet / Bank'
                      : lang === 'ar'
                      ? 'صندوق نقدي'
                      : 'Cash Drawer'}
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  {lang === 'ar' ? cbx.nameAr : cbx.nameEn}
                </p>
                <p className="font-display font-bold text-xl text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                  {formatPrice(cbx.liveBalanceYER)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {lang === 'ar'
                    ? `الرصيد الافتتاحي: ${formatPrice(cbx.openingBalanceYER)}`
                    : `Opening: ${formatPrice(cbx.openingBalanceYER)}`}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <ChartCard
                title={
                  lang === 'ar'
                    ? 'توزيع المصروفات حسب مراكز التكلفة'
                    : 'Expenses by Cost Center'
                }
                type="bar"
                data={costCenterChartData}
                xKey="name"
                series={[
                  {
                    dataKey: 'amount',
                    name: lang === 'ar' ? 'المصروف (ر.ي)' : 'Expense (YER)',
                    color: '#D4A843',
                  },
                ]}
                valueFormatter={(v) => formatPrice(v)}
                height={260}
              />
            </div>
            <div className="lg:col-span-7">
              <DataTable
                data={branchExpenses}
                columns={expenseColumns}
                rowKey={(e) => e.id}
                searchPlaceholderAr="بحث في المصروفات..."
                searchPlaceholderEn="Search expenses..."
                exportFilename="nodisc-expenses"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DEBTS & AGING */}
      {activeTab === 'debts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {(['0-30', '31-60', '61-90', '90+'] as AgingBucket[]).map((bucket) => (
              <div
                key={bucket}
                className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 space-y-1.5"
              >
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                  {lang === 'ar' ? `عمر الاستحقاق (${bucket} يوم)` : `Aging (${bucket} days)`}
                </span>
                <p className="font-display font-bold text-base text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                  {lang === 'ar' ? 'لنا: ' : 'AR: '}
                  {formatPrice(receivablesAging[bucket])}
                </p>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {lang === 'ar' ? 'علينا: ' : 'AP: '}
                  {formatPrice(payablesAging[bucket])}
                </p>
              </div>
            ))}
          </div>

          <ChartCard
            title={
              lang === 'ar'
                ? 'تحليل أعمار الذمم المدينة مقابل الدائنة'
                : 'Receivables vs Payables Aging Analysis'
            }
            type="bar"
            data={agingChartData}
            xKey="bucket"
            series={[
              {
                dataKey: 'receivables',
                name: lang === 'ar' ? 'ذمم المرضى والعملاء' : 'Receivables',
                color: '#1B4965',
              },
              {
                dataKey: 'payables',
                name: lang === 'ar' ? 'مستحقات الموردين' : 'Payables',
                color: '#D4A843',
              },
            ]}
            valueFormatter={(v) => formatPrice(v)}
            height={240}
          />

          <FilterBar>
            <CustomSelect
              size="sm"
              value={debtPartyFilter}
              onChange={setDebtPartyFilter}
              className="w-full sm:w-52"
              options={[
                { value: 'all', label: lang === 'ar' ? 'كل الذمم (لنا وعلينا)' : 'All Debts' },
                { value: 'receivable', label: lang === 'ar' ? 'الذمم المدينة (مرضى/عملاء)' : 'Receivables Only' },
                { value: 'payable', label: lang === 'ar' ? 'الذمم الدائنة (موردون)' : 'Supplier Payables Only' },
              ]}
            />
          </FilterBar>

          <DataTable
            data={filteredDebts}
            columns={debtColumns}
            rowKey={(d) => d.id}
            searchPlaceholderAr="بحث باسم المدين/المورد أو رقم الفاتورة..."
            searchPlaceholderEn="Search party or invoice..."
            exportFilename="nodisc-debts-aging"
          />
        </div>
      )}

      {/* TAB 5: COA & JOURNAL */}
      {activeTab === 'journal' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setJournalView('entries')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                journalView === 'entries'
                  ? 'bg-[#1B4965] text-white'
                  : 'bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'دفتر القيود اليومية' : 'Journal Entries'} ({branchJournalEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setJournalView('coa')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                journalView === 'coa'
                  ? 'bg-[#1B4965] text-white'
                  : 'bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'دليل الحسابات (COA)' : 'Chart of Accounts'} ({accounts.length})
            </button>
          </div>

          {journalView === 'entries' ? (
            <DataTable
              data={branchJournalEntries}
              columns={journalColumns}
              rowKey={(j) => j.id}
              searchPlaceholderAr="بحث برقم القيد أو البيان..."
              searchPlaceholderEn="Search journal entry..."
              exportFilename="nodisc-journal-entries"
            />
          ) : (
            <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                    <tr>
                      <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الكود' : 'Code'}</th>
                      <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'اسم الحساب' : 'Account'}</th>
                      <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'التصنيف' : 'Type'}</th>
                      <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'طبيعة الحساب' : 'Normal Side'}</th>
                      <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الرصيد الحالي' : 'Current Balance'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                    {statements.trial.rows.map((row) => (
                      <tr key={row.accountId} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                        <td className="px-4 py-2.5 font-bold text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                          {row.code}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                          {lang === 'ar' ? row.nameAr : row.nameEn}
                        </td>
                        <td className="px-4 py-2.5 uppercase text-slate-600 dark:text-slate-300">
                          {row.type}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                          {accounts.find((a) => a.id === row.accountId)?.normalSide}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatPrice(row.netBalanceYER)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: TRIAL BALANCE & STATEMENTS */}
      {activeTab === 'statements' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                  statements.trial.isBalanced
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800'
                }`}
              >
                {statements.trial.isBalanced
                  ? lang === 'ar'
                    ? 'ميزان المراجعة متوازن (المدين = الدائن)'
                    : 'Trial Balance Balanced'
                  : lang === 'ar'
                  ? 'يوجد فرق في الميزان'
                  : 'Unbalanced'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportTrialBalanceCsv}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تصدير الميزان CSV' : 'Export CSV'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1.5 no-print"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'طباعة القوائم' : 'Print'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <ChartCard
                title={lang === 'ar' ? 'قائمة الدخل (الأرباح والخسائر)' : 'Income Statement Summary'}
                type="bar"
                data={plChartData}
                xKey="name"
                series={[
                  {
                    dataKey: 'amount',
                    name: lang === 'ar' ? 'القيمة (ر.ي)' : 'Amount (YER)',
                    color: '#1B4965',
                  },
                ]}
                valueFormatter={(v) => formatPrice(v)}
                height={250}
              />
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {lang === 'ar' ? 'ملخص المركز المالي وقائمة الدخل' : 'Balance Sheet & P&L Summary'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#ECF8F1] dark:bg-[#0F2922] border border-emerald-200 dark:border-emerald-800 space-y-1">
                  <span className="text-[#006464] dark:text-[#6CBE45] font-semibold block">
                    {lang === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenues'}
                  </span>
                  <span className="font-display font-bold text-base text-slate-900 dark:text-white tabular-nums">
                    {formatPrice(statements.revenuesYER)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 space-y-1">
                  <span className="text-rose-800 dark:text-rose-300 font-semibold block">
                    {lang === 'ar' ? 'إجمالي المصروفات' : 'Total Expenses'}
                  </span>
                  <span className="font-display font-bold text-base text-slate-900 dark:text-white tabular-nums">
                    {formatPrice(statements.expensesYER)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F0F7FB] dark:bg-[#173C52] border border-sky-200 dark:border-sky-800 space-y-1">
                  <span className="text-[#1B4965] dark:text-[#97CDE9] font-semibold block">
                    {lang === 'ar' ? 'إجمالي الأصول' : 'Total Assets'}
                  </span>
                  <span className="font-display font-bold text-base text-slate-900 dark:text-white tabular-nums">
                    {formatPrice(statements.assetsYER)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FBF8EE] dark:bg-[#D4A843]/15 border border-amber-200 dark:border-[#D4A843]/30 space-y-1">
                  <span className="text-[#9B7125] dark:text-[#D4A843] font-semibold block">
                    {lang === 'ar'
                      ? 'الالتزامات + حقوق الملكية والربح'
                      : 'Liabilities + Equity & Profit'}
                  </span>
                  <span className="font-display font-bold text-base text-slate-900 dark:text-white tabular-nums">
                    {formatPrice(statements.liabilitiesYER + statements.equityWithProfitYER)}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'ar'
                  ? `معادلة الميزانية: الأصول (${formatPrice(statements.assetsYER)}) = الالتزامات (${formatPrice(statements.liabilitiesYER)}) + حقوق الملكية وصافي الربح (${formatPrice(statements.equityWithProfitYER)}).`
                  : `Accounting Equation: Assets (${formatPrice(statements.assetsYER)}) = Liabilities (${formatPrice(statements.liabilitiesYER)}) + Equity & Net Profit (${formatPrice(statements.equityWithProfitYER)}).`}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between">
              <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {lang === 'ar' ? 'ميزان المراجعة التفصيلي' : 'Detailed Trial Balance'}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {statements.trial.rows.length} {lang === 'ar' ? 'حساب' : 'accounts'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الكود' : 'Code'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الحساب' : 'Account'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'مجموع المدين' : 'Total Debit'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'مجموع الدائن' : 'Total Credit'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الرصيد الصافي' : 'Net Balance'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                  {statements.trial.rows.map((r) => (
                    <tr key={r.accountId} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                      <td className="px-4 py-2.5 font-bold text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                        {r.code}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                        {lang === 'ar' ? r.nameAr : r.nameEn}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-700 dark:text-slate-200">
                        {formatPrice(r.debitTotalYER)}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-700 dark:text-slate-200">
                        {formatPrice(r.creditTotalYER)}
                      </td>
                      <td className="px-4 py-2.5 font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatPrice(r.netBalanceYER)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 dark:bg-[#0F172A] font-bold">
                    <td className="px-4 py-3" colSpan={2}>
                      {lang === 'ar' ? 'الإجمالي العام لميزان المراجعة' : 'Trial Balance Grand Total'}
                    </td>
                    <td className="px-4 py-3 text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                      {formatPrice(statements.trial.totalDebitsYER)}
                    </td>
                    <td className="px-4 py-3 text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
                      {formatPrice(statements.trial.totalCreditsYER)}
                    </td>
                    <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400">
                      {statements.trial.isBalanced
                        ? lang === 'ar'
                          ? 'متطابق ✓'
                          : 'Balanced ✓'
                        : '—'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* INVOICE PRINT / PREVIEW MODAL */}
      <Modal
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={
          selectedInvoice
            ? `${lang === 'ar' ? 'تفاصيل الفاتورة' : 'Invoice Details'} — ${selectedInvoice.invoiceNumber}`
            : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedInvoice && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#334155]">
              <div>
                <p className="font-display font-bold text-base text-[#1B4965] dark:text-[#5FA8D3]">
                  NODISC CLINIC — نوديسك كلينك
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الطرف:' : 'Party:'}{' '}
                  <strong className="text-slate-900 dark:text-white">{selectedInvoice.partyName}</strong>
                </p>
                {selectedInvoice.partyPhone && (
                  <p className="text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">
                    {selectedInvoice.partyPhone}
                  </p>
                )}
              </div>
              <div className="text-end tabular-nums space-y-0.5">
                <p className="font-bold text-slate-900 dark:text-white">{selectedInvoice.invoiceNumber}</p>
                <p className="text-slate-500 dark:text-slate-400">{selectedInvoice.issuedAt}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'المرجع:' : 'Ref:'} {selectedInvoice.referenceDoc}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-[#334155] rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'البيان' : 'Description'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'الكمية' : 'Qty'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'السعر' : 'Unit'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                  {selectedInvoice.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">{it.description}</td>
                      <td className="px-3 py-2 tabular-nums">{it.quantity}</td>
                      <td className="px-3 py-2 tabular-nums">{formatPrice(it.unitPriceYER)}</td>
                      <td className="px-3 py-2 font-bold tabular-nums">{formatPrice(it.lineTotalYER)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#0F172A] tabular-nums">
              <div>
                <span className="text-slate-500 block">{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {formatPrice(selectedInvoice.totalYER)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">{lang === 'ar' ? 'المدفوع' : 'Paid'}</span>
                <span className="font-bold text-sm text-emerald-700 dark:text-emerald-400">
                  {formatPrice(selectedInvoice.paidYER)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">{lang === 'ar' ? 'المتبقي' : 'Remaining'}</span>
                <span className="font-bold text-sm text-rose-700 dark:text-rose-400">
                  {formatPrice(Math.max(0, selectedInvoice.totalYER - selectedInvoice.paidYER))}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#1B4965] text-white font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'طباعة الفاتورة' : 'Print Invoice'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* INSPECT JOURNAL ENTRY MODAL */}
      <Modal
        open={Boolean(selectedJournal)}
        onClose={() => setSelectedJournal(null)}
        title={
          selectedJournal
            ? `${lang === 'ar' ? 'تفاصيل القيد' : 'Journal Entry'} — ${selectedJournal.entryNumber}`
            : ''
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedJournal && (
          <div className="space-y-4 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white">{selectedJournal.description}</p>
            <div className="overflow-x-auto border border-slate-200 dark:border-[#334155] rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'الكود' : 'Code'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'الحساب' : 'Account'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'مدين' : 'Debit'}</th>
                    <th className="px-3 py-2 text-start">{lang === 'ar' ? 'دائن' : 'Credit'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                  {selectedJournal.lines.map((line, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-bold tabular-nums">{line.accountCode}</td>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">
                        {line.accountNameAr}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-emerald-700 dark:text-emerald-400">
                        {line.debitYER > 0 ? formatPrice(line.debitYER) : '—'}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-amber-700 dark:text-amber-400">
                        {line.creditYER > 0 ? formatPrice(line.creditYER) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      {/* NEW VOUCHER MODAL */}
      <Modal
        open={voucherModalOpen}
        onClose={() => setVoucherModalOpen(false)}
        title={lang === 'ar' ? 'إصدار سند قبض / صرف مالي' : 'Create Financial Voucher'}
      >
        <form onSubmit={handleCreateVoucher} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'نوع السند' : 'Voucher Type'}
              value={vType}
              onChange={(val) => setVType(val as 'receipt' | 'payment')}
              options={[
                { value: 'receipt', label: lang === 'ar' ? 'سند قبض (تحصيل)' : 'Receipt Voucher' },
                { value: 'payment', label: lang === 'ar' ? 'سند صرف (دفع)' : 'Payment Voucher' },
              ]}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الصندوق / البنك' : 'Cashbox'}
              value={vCashboxId}
              onChange={setVCashboxId}
              options={cashboxes.map((c) => ({
                value: c.id,
                label: lang === 'ar' ? c.nameAr : c.nameEn,
              }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'الطرف (المستلم منه / المصروف له)' : 'Party Name'}
              </span>
              <input
                type="text"
                required
                value={vPartyName}
                onChange={(e) => setVPartyName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'المبلغ (ر.ي)' : 'Amount (YER)'}
              </span>
              <input
                type="number"
                min={1}
                required
                value={vAmountYER || ''}
                onChange={(e) => setVAmountYER(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الطريقة' : 'Method'}
              value={vMethod}
              onChange={(val) => setVMethod(val as 'cash' | 'epayment' | 'bank_transfer')}
              options={[
                { value: 'cash', label: lang === 'ar' ? 'نقدي' : 'Cash' },
                { value: 'epayment', label: lang === 'ar' ? 'محفظة إلكترونية' : 'E-Payment' },
                { value: 'bank_transfer', label: lang === 'ar' ? 'تحويل بنكي' : 'Bank Transfer' },
              ]}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الفرع' : 'Branch'}
              value={vBranchId}
              onChange={setVBranchId}
              options={branches.map((b) => ({
                value: b.id,
                label: lang === 'ar' ? b.nameAr : b.nameEn,
              }))}
            />
          </div>

          <label className="space-y-1 block">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {lang === 'ar' ? 'البيان والملاحظات' : 'Notes'}
            </span>
            <input
              type="text"
              value={vNotes}
              onChange={(e) => setVNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setVoucherModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] font-semibold"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#D4A843] text-[#0B1F2B] font-bold"
            >
              {lang === 'ar' ? 'اعتماد وترحيل السند' : 'Post Voucher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* NEW EXPENSE MODAL */}
      <Modal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title={lang === 'ar' ? 'تسجيل مصروف تشغيلي' : 'Record Operating Expense'}
      >
        <form onSubmit={handleCreateExpense} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'مركز التكلفة' : 'Cost Center'}
              value={expCostCenterId}
              onChange={setExpCostCenterId}
              options={costCenters.map((cc) => ({
                value: cc.id,
                label: lang === 'ar' ? cc.nameAr : cc.nameEn,
              }))}
            />
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'تصنيف المصروف' : 'Category'}
              </span>
              <input
                type="text"
                required
                value={expCategoryAr}
                onChange={(e) => setExpCategoryAr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'الجهة المستفيدة / المورد' : 'Vendor'}
              </span>
              <input
                type="text"
                required
                value={expVendorName}
                onChange={(e) => setExpVendorName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'المبلغ (ر.ي)' : 'Amount (YER)'}
              </span>
              <input
                type="number"
                min={1}
                required
                value={expAmountYER || ''}
                onChange={(e) => setExpAmountYER(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الفرع' : 'Branch'}
              value={expBranchId}
              onChange={setExpBranchId}
              options={branches.map((b) => ({
                value: b.id,
                label: lang === 'ar' ? b.nameAr : b.nameEn,
              }))}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الصندوق' : 'Cashbox'}
              value={expCashboxId}
              onChange={setExpCashboxId}
              options={cashboxes.map((c) => ({
                value: c.id,
                label: lang === 'ar' ? c.nameAr : c.nameEn,
              }))}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'حالة الدفع' : 'Payment'}
              value={expStatus}
              onChange={(val) => setExpStatus(val as 'paid' | 'payable')}
              options={[
                { value: 'paid', label: lang === 'ar' ? 'مدفوع نقدًا/بنكيًا' : 'Paid Now' },
                { value: 'payable', label: lang === 'ar' ? 'آجل على الحساب' : 'Payable' },
              ]}
            />
          </div>

          <label className="space-y-1 block">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {lang === 'ar' ? 'وصف المصروف' : 'Description'}
            </span>
            <input
              type="text"
              required
              value={expDescription}
              onChange={(e) => setExpDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] font-semibold"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1B4965] text-white font-semibold"
            >
              {lang === 'ar' ? 'اعتماد المصروف' : 'Post Expense'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MANUAL BALANCED JOURNAL ENTRY MODAL */}
      <Modal
        open={jeModalOpen}
        onClose={() => setJeModalOpen(false)}
        title={lang === 'ar' ? 'ترحيل قيد يومية يدوي (Double-Entry)' : 'Post Manual Journal Entry'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handlePostManualJe} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'التاريخ' : 'Date'}
              </span>
              <input
                type="date"
                value={jeDate}
                onChange={(e) => setJeDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
              />
            </label>
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الفرع' : 'Branch'}
              value={jeBranchId}
              onChange={setJeBranchId}
              options={branches.map((b) => ({
                value: b.id,
                label: lang === 'ar' ? b.nameAr : b.nameEn,
              }))}
            />
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'ar' ? 'بيان القيد' : 'Description'}
              </span>
              <input
                type="text"
                required
                value={jeDescription}
                onChange={(e) => setJeDescription(e.target.value)}
                placeholder={lang === 'ar' ? 'تسوية / إيداع بنكي...' : 'Adjustment...'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A]"
              />
            </label>
          </div>

          <div className="space-y-2">
            {jeLines.map((line, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#334155]"
              >
                <div className="col-span-12 sm:col-span-5">
                  <SearchableSelect
                    ariaLabel={lang === 'ar' ? 'الحساب المحاسبي' : 'Account'}
                    size="sm"
                    clearable={false}
                    mobileBottomSheet={false}
                    value={line.accountId}
                    onChange={(val) => {
                      const acc = accounts.find((a) => a.id === val);
                      if (!acc) return;
                      setJeLines((prev) =>
                        prev.map((l, i) =>
                          i === idx
                            ? {
                                ...l,
                                accountId: acc.id,
                                accountCode: acc.code,
                                accountNameAr: acc.nameAr,
                              }
                            : l
                        )
                      );
                    }}
                    options={accounts.map((acc) => ({
                      value: acc.id,
                      label: `${acc.code} — ${lang === 'ar' ? acc.nameAr : acc.nameEn}`,
                      keywords: [acc.code, acc.nameAr, acc.nameEn],
                    }))}
                  />
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder={lang === 'ar' ? 'مدين' : 'Debit'}
                  value={line.debitYER || ''}
                  onChange={(e) =>
                    setJeLines((prev) =>
                      prev.map((l, i) =>
                        i === idx
                          ? { ...l, debitYER: Number(e.target.value), creditYER: 0 }
                          : l
                      )
                    )
                  }
                  className="col-span-5 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#1E293B] tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  placeholder={lang === 'ar' ? 'دائن' : 'Credit'}
                  value={line.creditYER || ''}
                  onChange={(e) =>
                    setJeLines((prev) =>
                      prev.map((l, i) =>
                        i === idx
                          ? { ...l, creditYER: Number(e.target.value), debitYER: 0 }
                          : l
                      )
                    )
                  }
                  className="col-span-5 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#1E293B] tabular-nums"
                />
                <button
                  type="button"
                  disabled={jeLines.length <= 2}
                  onClick={() =>
                    setJeLines((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="col-span-2 sm:col-span-1 p-1.5 text-rose-600 disabled:opacity-30 flex justify-center"
                  aria-label="Remove line"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setJeLines((prev) => [
                  ...prev,
                  {
                    accountId: accounts[0].id,
                    accountCode: accounts[0].code,
                    accountNameAr: accounts[0].nameAr,
                    debitYER: 0,
                    creditYER: 0,
                  },
                ])
              }
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إضافة سطر' : 'Add Line'}</span>
            </button>
          </div>

          <div
            className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 tabular-nums ${
              jeValidation.valid
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
            }`}
          >
            <span>
              {lang === 'ar' ? 'المدين:' : 'Debit:'}{' '}
              <strong>{formatPrice(jeValidation.totalDebitYER)}</strong> ·{' '}
              {lang === 'ar' ? 'الدائن:' : 'Credit:'}{' '}
              <strong>{formatPrice(jeValidation.totalCreditYER)}</strong>
            </span>
            <span className="font-bold">
              {jeValidation.valid
                ? lang === 'ar'
                  ? 'القيد متوازن ✓'
                  : 'Balanced ✓'
                : jeValidation.error}
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setJeModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] font-semibold"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={!jeValidation.valid}
              className="px-4 py-2 rounded-lg bg-[#1B4965] text-white font-semibold disabled:opacity-45"
            >
              {lang === 'ar' ? 'ترحيل القيد المزدوج' : 'Post Journal Entry'}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};

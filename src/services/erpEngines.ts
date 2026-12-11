import {
  AccountRecord,
  DebtRecord,
  InventoryBatchRecord,
  JournalEntryLine,
  JournalEntryRecord,
} from '../types/adminErp';
import { AppointmentSubmission, DepartmentId, ScheduleSettings } from '../types/clinic';

export interface DoubleEntryValidationResult {
  valid: boolean;
  totalDebitYER: number;
  totalCreditYER: number;
  error?: string;
}

export function validateDoubleEntry(lines: JournalEntryLine[]): DoubleEntryValidationResult {
  if (!lines || lines.length < 2) {
    return {
      valid: false,
      totalDebitYER: 0,
      totalCreditYER: 0,
      error: 'يجب أن يحتوي القيد المزدوج على سطرين على الأقل (مدين ودائن).',
    };
  }

  let totalDebitYER = 0;
  let totalCreditYER = 0;

  for (const line of lines) {
    if (line.debitYER < 0 || line.creditYER < 0) {
      return {
        valid: false,
        totalDebitYER: 0,
        totalCreditYER: 0,
        error: 'لا يُسمح بقيم سالبة في سطور القيد المحاسبي.',
      };
    }
    if (line.debitYER > 0 && line.creditYER > 0) {
      return {
        valid: false,
        totalDebitYER: 0,
        totalCreditYER: 0,
        error: 'لا يمكن إدخال مبلغ مدين ودائن في نفس السطر.',
      };
    }
    totalDebitYER += Number(line.debitYER) || 0;
    totalCreditYER += Number(line.creditYER) || 0;
  }

  if (totalDebitYER <= 0 || totalCreditYER <= 0) {
    return {
      valid: false,
      totalDebitYER,
      totalCreditYER,
      error: 'يجب أن تكون قيمة القيد المحاسبي أكبر من صفر.',
    };
  }

  if (Math.abs(totalDebitYER - totalCreditYER) > 0.01) {
    return {
      valid: false,
      totalDebitYER,
      totalCreditYER,
      error: `القيد غير متوازن: المدين (${totalDebitYER}) لا يساوي الدائن (${totalCreditYER}).`,
    };
  }

  return { valid: true, totalDebitYER, totalCreditYER };
}

export function classifyBatchStatus(
  expiryDate: string,
  referenceDate = new Date().toISOString().slice(0, 10)
): 'active' | 'near_expiry' | 'expired' {
  if (!expiryDate) return 'active';
  const expMs = new Date(expiryDate).getTime();
  const refMs = new Date(referenceDate).getTime();
  if (Number.isNaN(expMs) || Number.isNaN(refMs)) return 'active';
  if (expMs <= refMs) return 'expired';
  const daysLeft = (expMs - refMs) / (1000 * 60 * 60 * 24);
  if (daysLeft <= 90) return 'near_expiry';
  return 'active';
}

export interface FefoAllocation {
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  allocatedQty: number;
  unitCostYER: number;
}

export function selectFefoBatches(
  batches: InventoryBatchRecord[],
  productId: string,
  requiredQty: number,
  warehouseId?: string,
  referenceDate = new Date().toISOString().slice(0, 10)
): { ok: boolean; allocations: FefoAllocation[]; availableQty: number; error?: string } {
  if (requiredQty <= 0) {
    return { ok: false, allocations: [], availableQty: 0, error: 'الكمية المطلوبة يجب أن تكون أكبر من صفر.' };
  }

  const eligible = batches
    .filter((b) => {
      if (b.productId !== productId) return false;
      if (warehouseId && b.warehouseId !== warehouseId) return false;
      if (b.status === 'damaged' || b.status === 'expired') return false;
      if (classifyBatchStatus(b.expiryDate, referenceDate) === 'expired') return false;
      return b.quantity - b.reservedQty > 0;
    })
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  const availableQty = eligible.reduce((sum, b) => sum + (b.quantity - b.reservedQty), 0);
  if (availableQty < requiredQty) {
    return {
      ok: false,
      allocations: [],
      availableQty,
      error: `الكمية الصالحة غير كافية (المتاح غير المنتهي: ${availableQty}، المطلوب: ${requiredQty}).`,
    };
  }

  const allocations: FefoAllocation[] = [];
  let remaining = requiredQty;

  for (const batch of eligible) {
    if (remaining <= 0) break;
    const avail = batch.quantity - batch.reservedQty;
    const take = Math.min(avail, remaining);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate,
      allocatedQty: take,
      unitCostYER: batch.unitCostYER,
    });
    remaining -= take;
  }

  return { ok: true, allocations, availableQty };
}

export function checkAppointmentConflict(
  appointments: AppointmentSubmission[],
  scheduleSettings: ScheduleSettings,
  candidate: {
    referenceId?: string;
    departmentId: DepartmentId;
    doctorId: string;
    preferredDay: string;
    preferredPeriod: string;
    confirmedDateTime?: string;
  }
): { ok: boolean; error?: string } {
  if (scheduleSettings.closedDates.includes(candidate.preferredDay)) {
    return {
      ok: false,
      error: `التاريخ (${candidate.preferredDay}) مغلق/إجازة في إعدادات الدوام.`,
    };
  }

  const deptCap =
    scheduleSettings.departmentCapacities[candidate.departmentId] ||
    scheduleSettings.slotCapacityPerPeriod;

  const activeSameSlot = appointments.filter(
    (a) =>
      a.referenceId !== candidate.referenceId &&
      a.departmentId === candidate.departmentId &&
      a.preferredDay === candidate.preferredDay &&
      a.preferredPeriod === candidate.preferredPeriod &&
      (a.status === 'confirmed' || a.status === 'attended')
  );

  if (activeSameSlot.length >= deptCap) {
    return {
      ok: false,
      error: `اكتملت سعة الفترة المحددة (${activeSameSlot.length}/${deptCap}) لهذا القسم في يوم ${candidate.preferredDay}.`,
    };
  }

  if (candidate.confirmedDateTime && candidate.doctorId) {
    const doctorCollision = appointments.find(
      (a) =>
        a.referenceId !== candidate.referenceId &&
        a.doctorId === candidate.doctorId &&
        a.preferredDay === candidate.preferredDay &&
        a.confirmedDateTime === candidate.confirmedDateTime &&
        (a.status === 'confirmed' || a.status === 'attended')
    );
    if (doctorCollision) {
      return {
        ok: false,
        error: `تعارض موعد: الطبيب لديه حجز مؤكد في نفس الساعة (${candidate.confirmedDateTime}).`,
      };
    }
  }

  return { ok: true };
}

export interface TrialBalanceRow {
  accountId: string;
  code: string;
  nameAr: string;
  nameEn: string;
  type: AccountRecord['type'];
  debitTotalYER: number;
  creditTotalYER: number;
  netBalanceYER: number;
}

export function buildTrialBalance(
  accounts: AccountRecord[],
  entries: JournalEntryRecord[]
): {
  rows: TrialBalanceRow[];
  totalDebitsYER: number;
  totalCreditsYER: number;
  isBalanced: boolean;
} {
  const posted = entries.filter((e) => e.status === 'posted');
  const map = new Map<string, { debit: number; credit: number }>();

  for (const entry of posted) {
    for (const line of entry.lines) {
      const prev = map.get(line.accountId) || { debit: 0, credit: 0 };
      prev.debit += line.debitYER;
      prev.credit += line.creditYER;
      map.set(line.accountId, prev);
    }
  }

  const rows: TrialBalanceRow[] = accounts.map((acc) => {
    const totals = map.get(acc.id) || { debit: 0, credit: 0 };
    const net =
      acc.normalSide === 'debit' ? totals.debit - totals.credit : totals.credit - totals.debit;
    return {
      accountId: acc.id,
      code: acc.code,
      nameAr: acc.nameAr,
      nameEn: acc.nameEn,
      type: acc.type,
      debitTotalYER: totals.debit,
      creditTotalYER: totals.credit,
      netBalanceYER: net,
    };
  });

  const totalDebitsYER = rows.reduce((s, r) => s + r.debitTotalYER, 0);
  const totalCreditsYER = rows.reduce((s, r) => s + r.creditTotalYER, 0);

  return {
    rows,
    totalDebitsYER,
    totalCreditsYER,
    isBalanced: Math.abs(totalDebitsYER - totalCreditsYER) < 0.01,
  };
}

export function buildFinancialStatements(
  accounts: AccountRecord[],
  entries: JournalEntryRecord[]
) {
  const trial = buildTrialBalance(accounts, entries);
  const revenues = trial.rows
    .filter((r) => r.type === 'revenue')
    .reduce((s, r) => s + r.netBalanceYER, 0);
  const expenses = trial.rows
    .filter((r) => r.type === 'expense')
    .reduce((s, r) => s + r.netBalanceYER, 0);
  const netProfitYER = revenues - expenses;

  const assets = trial.rows
    .filter((r) => r.type === 'asset')
    .reduce((s, r) => s + r.netBalanceYER, 0);
  const liabilities = trial.rows
    .filter((r) => r.type === 'liability')
    .reduce((s, r) => s + r.netBalanceYER, 0);
  const equityBase = trial.rows
    .filter((r) => r.type === 'equity')
    .reduce((s, r) => s + r.netBalanceYER, 0);

  return {
    trial,
    revenuesYER: revenues,
    expensesYER: expenses,
    netProfitYER,
    assetsYER: assets,
    liabilitiesYER: liabilities,
    equityWithProfitYER: equityBase + netProfitYER,
  };
}

export type AgingBucket = '0-30' | '31-60' | '61-90' | '90+';

export function calculateAgingBucket(
  dueDate: string,
  referenceDate = new Date().toISOString().slice(0, 10)
): AgingBucket {
  const dueMs = new Date(dueDate).getTime();
  const refMs = new Date(referenceDate).getTime();
  if (Number.isNaN(dueMs) || Number.isNaN(refMs) || refMs <= dueMs) return '0-30';
  const overdueDays = Math.floor((refMs - dueMs) / (1000 * 60 * 60 * 24));
  if (overdueDays <= 30) return '0-30';
  if (overdueDays <= 60) return '31-60';
  if (overdueDays <= 90) return '61-90';
  return '90+';
}

export function summarizeDebtAging(debts: DebtRecord[], referenceDate?: string) {
  const buckets: Record<AgingBucket, number> = {
    '0-30': 0,
    '31-60': 0,
    '61-90': 0,
    '90+': 0,
  };
  for (const d of debts) {
    if (d.remainingYER <= 0 || d.status === 'settled') continue;
    const b = calculateAgingBucket(d.dueDate, referenceDate);
    buckets[b] += d.remainingYER;
  }
  return buckets;
}

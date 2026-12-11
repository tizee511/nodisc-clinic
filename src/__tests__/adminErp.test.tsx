import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  buildFinancialStatements,
  calculateAgingBucket,
  checkAppointmentConflict,
  selectFefoBatches,
  summarizeDebtAging,
  validateDoubleEntry,
} from '../services/erpEngines';
import {
  accountsSeed,
  debtsSeed,
  inventoryBatchesSeed,
  journalEntriesSeed,
} from '../data/adminErpSeed';
import { appointmentsSeed, demoUsersSeed, scheduleSettingsSeed } from '../data/adminSeed';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminPatientsEmrPage } from '../pages/admin/AdminPatientsEmrPage';
import { AdminFinancePage } from '../pages/admin/AdminFinancePage';
import { AdminInventoryPage } from '../pages/admin/AdminInventoryPage';
import { AllProviders } from './testUtils';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe('NODISC Clinic ERP Core Engines', () => {
  it('validates strict double-entry accounting rules', () => {
    const valid = validateDoubleEntry([
      {
        accountId: 'ACC-1010',
        accountCode: '1010',
        accountNameAr: 'الصندوق',
        debitYER: 25000,
        creditYER: 0,
      },
      {
        accountId: 'ACC-4100',
        accountCode: '4100',
        accountNameAr: 'الإيرادات',
        debitYER: 0,
        creditYER: 25000,
      },
    ]);
    expect(valid.valid).toBe(true);
    expect(valid.totalDebitYER).toBe(25000);

    const unbalanced = validateDoubleEntry([
      {
        accountId: 'ACC-1010',
        accountCode: '1010',
        accountNameAr: 'الصندوق',
        debitYER: 25000,
        creditYER: 0,
      },
      {
        accountId: 'ACC-4100',
        accountCode: '4100',
        accountNameAr: 'الإيرادات',
        debitYER: 0,
        creditYER: 20000,
      },
    ]);
    expect(unbalanced.valid).toBe(false);

    const negative = validateDoubleEntry([
      {
        accountId: 'ACC-1010',
        accountCode: '1010',
        accountNameAr: 'الصندوق',
        debitYER: -100,
        creditYER: 0,
      },
      {
        accountId: 'ACC-4100',
        accountCode: '4100',
        accountNameAr: 'الإيرادات',
        debitYER: 0,
        creditYER: -100,
      },
    ]);
    expect(negative.valid).toBe(false);
  });

  it('enforces FEFO batch picking and blocks expired/damaged inventory', () => {
    const customBatches = [
      {
        id: 'B-EXP',
        productId: 'prd-test',
        warehouseId: 'WH-PHARM',
        batchNumber: 'LOT-OLD-EXP',
        expiryDate: '2025-01-01',
        quantity: 20,
        reservedQty: 0,
        unitCostYER: 1000,
        status: 'expired' as const,
        receivedAt: '2024-01-01',
      },
      {
        id: 'B-LATE',
        productId: 'prd-test',
        warehouseId: 'WH-PHARM',
        batchNumber: 'LOT-2028',
        expiryDate: '2028-10-01',
        quantity: 5,
        reservedQty: 0,
        unitCostYER: 1000,
        status: 'active' as const,
        receivedAt: '2026-01-01',
      },
      {
        id: 'B-EARLY',
        productId: 'prd-test',
        warehouseId: 'WH-PHARM',
        batchNumber: 'LOT-2027',
        expiryDate: '2027-02-01',
        quantity: 3,
        reservedQty: 0,
        unitCostYER: 1000,
        status: 'near_expiry' as const,
        receivedAt: '2026-01-01',
      },
    ];

    const fefo = selectFefoBatches(customBatches, 'prd-test', 4, 'WH-PHARM', '2026-11-21');
    expect(fefo.ok).toBe(true);
    expect(fefo.allocations).toHaveLength(2);
    expect(fefo.allocations[0].batchNumber).toBe('LOT-2027');
    expect(fefo.allocations[0].allocatedQty).toBe(3);
    expect(fefo.allocations[1].batchNumber).toBe('LOT-2028');
    expect(fefo.allocations[1].allocatedQty).toBe(1);

    // Asking for 10 exceeds valid stock (3 + 5 = 8), ignoring the 20 expired units
    const over = selectFefoBatches(customBatches, 'prd-test', 10, 'WH-PHARM', '2026-11-21');
    expect(over.ok).toBe(false);
    expect(over.availableQty).toBe(8);
  });

  it('detects closed dates and doctor time collisions in booking conflict guard', () => {
    const closed = checkAppointmentConflict(appointmentsSeed, scheduleSettingsSeed, {
      departmentId: 'neurosurgery',
      doctorId: 'dr-mohammed-aljurbani',
      preferredDay: scheduleSettingsSeed.closedDates[0],
      preferredPeriod: 'الفترة الصباحية (09:00 – 01:30)',
    });
    expect(closed.ok).toBe(false);

    const existing = appointmentsSeed[0];
    const collision = checkAppointmentConflict(appointmentsSeed, scheduleSettingsSeed, {
      referenceId: 'ND-NEW-999',
      departmentId: existing.departmentId,
      doctorId: existing.doctorId || 'dr-mohammed-aljurbani',
      preferredDay: existing.preferredDay,
      preferredPeriod: existing.preferredPeriod,
      confirmedDateTime: existing.confirmedDateTime,
    });
    expect(collision.ok).toBe(false);
  });

  it('builds balanced trial balance and accurate debt aging buckets', () => {
    const statements = buildFinancialStatements(accountsSeed, journalEntriesSeed);
    expect(statements.trial.isBalanced).toBe(true);
    expect(statements.assetsYER).toBe(
      statements.liabilitiesYER + statements.equityWithProfitYER
    );

    expect(calculateAgingBucket('2026-11-15', '2026-11-21')).toBe('0-30');
    expect(calculateAgingBucket('2026-10-01', '2026-11-21')).toBe('31-60');
    expect(calculateAgingBucket('2026-09-01', '2026-11-21')).toBe('61-90');
    expect(calculateAgingBucket('2026-06-01', '2026-11-21')).toBe('90+');

    const aging = summarizeDebtAging(debtsSeed, '2026-11-21');
    expect(aging['0-30']).toBeGreaterThan(0);
  });
});

describe('NODISC Admin Panel RBAC, EMR Isolation & Modules', () => {
  it('renders AdminLoginPage with all 13 enterprise roles', () => {
    render(
      <AllProviders initialEntries={['/admin/login']} routePath="/admin/login">
        <AdminLoginPage />
      </AllProviders>
    );

    expect(demoUsersSeed).toHaveLength(13);
    expect(screen.getAllByText(/مدير عام النظام/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/الصيدلي السريري/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/مندوب التوصيل/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/المحاسب المالي/i).length).toBeGreaterThan(0);
  });

  it('enforces EMR clinical isolation: doctor views EMR while delivery_staff is blocked', () => {
    const { unmount } = render(
      <AllProviders
        initialEntries={['/admin/emr']}
        routePath="/admin/emr"
        adminRole="doctor"
      >
        <AdminPatientsEmrPage emrMode />
      </AllProviders>
    );

    expect(screen.getAllByText(/الملف الطبي الإلكتروني السري/i).length).toBeGreaterThan(0);
    unmount();

    render(
      <AllProviders
        initialEntries={['/admin/emr']}
        routePath="/admin/emr"
        adminRole="delivery_staff"
      >
        <AdminPatientsEmrPage emrMode />
      </AllProviders>
    );

    expect(screen.getByText(/تم عزل هذه البيانات وفق مصفوفة الصلاحيات النشطة/i)).toBeInTheDocument();
  });

  it('shows executive KPIs to super_admin and isolated delivery dashboard to delivery_staff', () => {
    const { unmount } = render(
      <AllProviders initialEntries={['/admin']} routePath="/admin" adminRole="super_admin">
        <AdminOverviewPage />
      </AllProviders>
    );

    expect(screen.getByText(/العيادات والاستشارات/i)).toBeInTheDocument();
    expect(screen.getByText(/إيراد الصيدلية والمتجر/i)).toBeInTheDocument();
    unmount();

    render(
      <AllProviders
        initialEntries={['/admin']}
        routePath="/admin"
        adminRole="delivery_staff"
      >
        <AdminOverviewPage />
      </AllProviders>
    );

    expect(screen.getByText(/شاشة التوصيل المخصصة/i)).toBeInTheDocument();
    expect(screen.queryByText(/إيراد الصيدلية والمتجر/i)).not.toBeInTheDocument();
  });

  it('supports double-entry finance tabs for accountant and blocks delivery_staff', () => {
    const { unmount } = render(
      <AllProviders
        initialEntries={['/admin/finance']}
        routePath="/admin/finance"
        adminRole="accountant"
      >
        <AdminFinancePage />
      </AllProviders>
    );

    expect(screen.getByText(/النظام المالي والمحاسبي المزدوج/i)).toBeInTheDocument();
    const statementsTab = screen.getByRole('button', { name: /الميزان والقوائم المالية/i });
    fireEvent.click(statementsTab);
    expect(screen.getByText(/ميزان المراجعة متوازن/i)).toBeInTheDocument();
    unmount();

    render(
      <AllProviders
        initialEntries={['/admin/finance']}
        routePath="/admin/finance"
        adminRole="delivery_staff"
      >
        <AdminFinancePage />
      </AllProviders>
    );
    expect(screen.getByText(/تم عزل هذه البيانات وفق مصفوفة الصلاحيات النشطة/i)).toBeInTheDocument();
  });

  it('renders FEFO warehouses and batches for inventory_manager', () => {
    render(
      <AllProviders
        initialEntries={['/admin/inventory']}
        routePath="/admin/inventory"
        adminRole="inventory_manager"
      >
        <AdminInventoryPage />
      </AllProviders>
    );

    expect(inventoryBatchesSeed.length).toBeGreaterThan(0);
    expect(screen.getByText(/إدارة المستودعات المتعددة/i)).toBeInTheDocument();
  });
});

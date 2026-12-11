/**
 * Backend-Ready API & Persistence Service Contracts (NODISC Clinic ERP)
 * Defines explicit REST/RPC endpoints, Idempotency keys, and RBAC guards
 * for transitioning from the current Frontend Prototype to PostgreSQL (Cloud SQL) or Firebase.
 */

export interface IdempotentCommandMeta {
  idempotencyKey: string;
  actorUserId: string;
  branchId: string;
  requestedAt: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  errorCode?: string;
  message?: string;
}

export const ADMIN_API_ENDPOINTS = {
  auth: {
    login: 'POST /api/v1/admin/auth/login',
    logout: 'POST /api/v1/admin/auth/logout',
    me: 'GET /api/v1/admin/auth/me',
  },
  clinic: {
    branches: 'GET,POST,PATCH /api/v1/branches',
    patients: 'GET,POST,PATCH /api/v1/patients',
    patientEmr: 'GET,POST /api/v1/patients/:id/medical-records', // Strictly gated to clinical roles
    appointments: 'GET,POST,PATCH /api/v1/appointments',
    waitingQueue: 'GET,POST,PATCH /api/v1/waiting-queue',
    clinicalUnits: 'GET,POST,PATCH /api/v1/clinical-units/:type',
  },
  pharmacyAndStore: {
    posSale: 'POST /api/v1/pharmacy/pos-sales', // Requires Idempotency-Key + FEFO transaction
    prescriptions: 'GET,PATCH,POST /api/v1/prescriptions/:ref/convert',
    orders: 'GET,PATCH /api/v1/store/orders/:orderNumber/fulfillment',
    coupons: 'GET,POST,PATCH,DELETE /api/v1/store/coupons',
    returns: 'GET,POST,PATCH /api/v1/store/returns',
  },
  inventory: {
    warehouses: 'GET,POST,PATCH /api/v1/inventory/warehouses',
    batches: 'GET,POST /api/v1/inventory/batches',
    ledger: 'GET,POST /api/v1/inventory/movements', // Append-only ledger
    purchaseOrders: 'GET,POST,POST /api/v1/purchasing/orders/:id/receive',
    stocktakes: 'GET,POST /api/v1/inventory/stocktakes/:id/post',
  },
  finance: {
    accounts: 'GET,POST /api/v1/finance/accounts',
    journalEntries: 'GET,POST /api/v1/finance/journal-entries', // Enforces Debit == Credit server-side
    invoices: 'GET,POST /api/v1/finance/invoices',
    vouchers: 'GET,POST /api/v1/finance/vouchers',
    expenses: 'GET,POST /api/v1/finance/expenses',
    statements: 'GET /api/v1/finance/reports/:statement',
  },
  governance: {
    rbacMatrix: 'GET,PUT /api/v1/rbac/permissions',
    auditLog: 'GET /api/v1/audit-logs', // Immutable read-only endpoint
  },
} as const;

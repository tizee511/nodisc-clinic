import { DepartmentId, OrderFulfillmentStatus } from './clinic';

export interface BranchRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  workingHoursAr: string;
  workingHoursEn: string;
  scheduleType: 'daily' | 'scheduled' | 'outreach';
  isPrimary: boolean;
  active: boolean;
  departmentIds: DepartmentId[];
  roomsCount: number;
  dailyCapacity: number;
}

export interface StaffEmployee {
  id: string;
  userId?: string;
  fullNameAr: string;
  fullNameEn: string;
  jobTitleAr: string;
  jobTitleEn: string;
  departmentId?: DepartmentId;
  branchId: string;
  phone: string;
  email: string;
  shiftLabelAr: string;
  shiftLabelEn: string;
  status: 'active' | 'on_leave' | 'inactive';
  joinedAt: string;
}

export interface PatientRecord {
  id: string;
  fileNumber: string;
  fullName: string;
  phone: string;
  gender?: 'male' | 'female';
  birthYear?: number;
  city?: string;
  governorate?: string;
  address?: string;
  secondaryPhone?: string;
  email?: string;
  branchId: string;
  bloodType?: string;
  allergies?: string[];
  chronicConditions?: string[];
  emergencyContact?: string;
  adminNote?: string;
  createdAt: string;
  lastVisitAt?: string;
  totalVisits: number;
  outstandingBalanceYER: number;
}

export interface MedicalNoteRecord {
  id: string;
  visitId: string;
  patientId: string;
  doctorId: string;
  chiefComplaint: string;
  clinicalFindings: string;
  assessment: string;
  carePlan: string;
  vitals?: {
    bp?: string;
    pulse?: string;
    temp?: string;
    painScore?: number;
  };
  attachments?: { name: string; type: string; url?: string }[];
  createdAt: string;
  restrictedToClinicalRoles: true;
}

export interface VisitRecord {
  id: string;
  appointmentRef?: string;
  patientId: string;
  branchId: string;
  departmentId: DepartmentId;
  doctorId: string;
  serviceId: string;
  visitDate: string;
  status: 'checked_in' | 'in_progress' | 'completed' | 'follow_up_needed';
  visitType: string;
  adminNote?: string;
  medicalNoteId?: string;
  invoiceId?: string;
  createdAt: string;
}

export interface ClinicalReferral {
  id: string;
  patientId: string;
  fromDepartmentId: DepartmentId;
  toDepartmentId: DepartmentId;
  fromDoctorId: string;
  toDoctorId?: string;
  reason: string;
  priority: 'routine' | 'urgent';
  status: 'open' | 'scheduled' | 'completed';
  createdAt: string;
}

export interface FollowUpTask {
  id: string;
  patientId: string;
  visitId?: string;
  departmentId: DepartmentId;
  assignedDoctorId?: string;
  dueDate: string;
  reason: string;
  status: 'pending' | 'contacted' | 'booked' | 'closed';
}

export interface WaitingQueueItem {
  id: string;
  ticketNumber: string;
  appointmentRef?: string;
  patientId?: string;
  patientName: string;
  branchId: string;
  departmentId: DepartmentId;
  doctorId: string;
  checkedInAt: string;
  priority: 'normal' | 'urgent';
  status: 'waiting' | 'called' | 'in_room' | 'completed';
}

export interface SurgicalCaseRecord {
  id: string;
  caseCode: string;
  patientId: string;
  branchId: string;
  surgeonId: string;
  procedureTitle: string;
  scheduledDate: string;
  hospitalFacility: string;
  anesthesiaClearance: 'pending' | 'cleared' | 'hold';
  stage: 'pre_op' | 'scheduled' | 'completed' | 'post_op_rehab';
  estimatedCostYER: number;
  notes?: string;
}

export interface PainProgramRecord {
  id: string;
  programCode: string;
  patientId: string;
  doctorId: string;
  protocolName: string;
  baselinePainScore: number;
  currentPainScore: number;
  sessionsPlanned: number;
  sessionsCompleted: number;
  status: 'active' | 'completed' | 'paused';
  nextSessionDate: string;
}

export interface RehabSessionRecord {
  id: string;
  sessionCode: string;
  patientId: string;
  therapistName: string;
  branchId: string;
  focusArea: string;
  modality: string;
  sessionDate: string;
  mobilityScore: number;
  status: 'scheduled' | 'completed' | 'missed';
  progressNote: string;
}

export interface WarehouseRecord {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  branchId: string;
  type: 'main_warehouse' | 'pharmacy_dispensary' | 'store_hub';
  managerName: string;
  active: boolean;
}

export interface InventoryBatchRecord {
  id: string;
  productId: string;
  warehouseId: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  reservedQty: number;
  unitCostYER: number;
  status: 'active' | 'near_expiry' | 'expired' | 'damaged';
  receivedAt: string;
  supplierId?: string;
}

export type InventoryMovementType =
  | 'purchase_in'
  | 'sale_out'
  | 'pos_out'
  | 'return_in'
  | 'damage_out'
  | 'transfer_out'
  | 'transfer_in'
  | 'stocktake_adj'
  | 'manual_adj';

export interface InventoryMovementEntry {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  warehouseId: string;
  batchId?: string;
  batchNumber?: string;
  type: InventoryMovementType;
  delta: number;
  balanceAfter: number;
  referenceDoc: string;
  reason: string;
  actorName: string;
}

export interface SupplierRecord {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  paymentTerms: string;
  balancePayableYER: number;
  active: boolean;
}

export interface PurchaseOrderLine {
  productId: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  unitCostYER: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  warehouseId: string;
  createdAt: string;
  expectedDate: string;
  status: 'draft' | 'approved' | 'partially_received' | 'received' | 'cancelled';
  lines: PurchaseOrderLine[];
  totalCostYER: number;
  notes?: string;
  invoiceId?: string;
}

export interface StocktakeLine {
  productId: string;
  productName: string;
  systemQty: number;
  countedQty: number;
  variance: number;
  unitCostYER: number;
}

export interface StocktakeSessionRecord {
  id: string;
  sessionNumber: string;
  warehouseId: string;
  createdAt: string;
  conductedBy: string;
  status: 'in_progress' | 'posted';
  lines: StocktakeLine[];
  totalVarianceValueYER: number;
  notes?: string;
}

export interface BrandRecord {
  id: string;
  nameAr: string;
  nameEn: string;
  country: string;
  active: boolean;
  productsCount?: number;
}

export interface CouponRecord {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderYER: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface CommercialCustomerRecord {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  totalOrders: number;
  totalSpentYER: number;
  loyaltyPoints: number;
  walletBalanceYER: number;
  receivableBalanceYER: number;
  lastOrderAt: string;
  status: 'active' | 'vip' | 'blocked';
}

export interface DeliveryZoneRecord {
  id: string;
  cityAr: string;
  districtAr: string;
  feeYER: number;
  freeThresholdYER: number;
  estimatedHours: string;
  active: boolean;
}

export interface CourierRecord {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  zoneId: string;
  active: boolean;
  activeDeliveriesCount: number;
}

export interface DeliveryShipmentRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  zoneId: string;
  courierId?: string;
  status: 'pending_assign' | 'out_for_delivery' | 'delivered' | 'failed_attempt';
  codExpectedYER: number;
  codCollectedYER: number;
  updatedAt: string;
  deliveryNote?: string;
}

export interface ReturnRequestRecord {
  id: string;
  returnNumber: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  reason: string;
  items: { productId: string; productName: string; quantity: number; unitPrice: number; condition: 'resellable' | 'damaged' }[];
  refundAmountYER: number;
  status: 'requested' | 'approved' | 'restocked_refunded' | 'rejected';
  creditNoteId?: string;
}

export interface PosShiftRecord {
  id: string;
  shiftNumber: string;
  branchId: string;
  cashierName: string;
  openedAt: string;
  closedAt?: string;
  openingFloatYER: number;
  cashSalesYER: number;
  epaymentSalesYER: number;
  status: 'open' | 'closed';
}

export interface PosSaleRecord {
  id: string;
  receiptNumber: string;
  shiftId: string;
  branchId: string;
  warehouseId: string;
  createdAt: string;
  customerName: string;
  patientId?: string;
  items: {
    productId: string;
    productName: string;
    batchNumber?: string;
    quantity: number;
    unitPriceYER: number;
  }[];
  subtotalYER: number;
  discountYER: number;
  totalYER: number;
  paymentMethod: 'cash' | 'epayment' | 'split';
  cashierName: string;
  invoiceId?: string;
}

export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface AccountRecord {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  type: AccountType;
  parentCode?: string;
  normalSide: 'debit' | 'credit';
  isSystem: boolean;
}

export interface JournalEntryLine {
  accountId: string;
  accountCode: string;
  accountNameAr: string;
  debitYER: number;
  creditYER: number;
  costCenterId?: string;
  memo?: string;
}

export interface JournalEntryRecord {
  id: string;
  entryNumber: string;
  date: string;
  sourceModule: 'clinic' | 'store' | 'pos' | 'purchasing' | 'expense' | 'manual' | 'return';
  sourceRef: string;
  description: string;
  branchId: string;
  lines: JournalEntryLine[];
  totalDebitYER: number;
  totalCreditYER: number;
  status: 'posted' | 'reversed';
  createdBy: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  type: 'clinic_service' | 'store_order' | 'pos_sale' | 'purchase_bill' | 'credit_note';
  branchId: string;
  partyName: string;
  partyPhone?: string;
  referenceDoc: string;
  issuedAt: string;
  dueDate: string;
  subtotalYER: number;
  discountYER: number;
  taxYER: number;
  totalYER: number;
  paidYER: number;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'credited';
  items: { description: string; quantity: number; unitPriceYER: number; lineTotalYER: number }[];
  journalEntryId?: string;
}

export interface VoucherRecord {
  id: string;
  voucherNumber: string;
  type: 'receipt' | 'payment';
  date: string;
  branchId: string;
  cashboxId: string;
  partyName: string;
  amountYER: number;
  method: 'cash' | 'epayment' | 'bank_transfer';
  referenceCode?: string;
  linkedInvoiceId?: string;
  notes: string;
  createdBy: string;
  journalEntryId?: string;
}

export interface CashboxRecord {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  type: 'cashbox' | 'bank' | 'ewallet';
  branchId: string;
  accountId: string;
  openingBalanceYER: number;
  active: boolean;
}

export interface CostCenterRecord {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  branchId?: string;
}

export interface ExpenseRecord {
  id: string;
  expenseNumber: string;
  date: string;
  branchId: string;
  costCenterId: string;
  categoryAr: string;
  description: string;
  vendorName: string;
  amountYER: number;
  cashboxId: string;
  paymentStatus: 'paid' | 'payable';
  approvedBy: string;
  journalEntryId?: string;
}

export interface DebtRecord {
  id: string;
  partyType: 'patient' | 'customer' | 'supplier';
  partyId: string;
  partyName: string;
  phone?: string;
  invoiceId: string;
  invoiceNumber: string;
  issuedAt: string;
  dueDate: string;
  originalAmountYER: number;
  settledAmountYER: number;
  remainingYER: number;
  status: 'open' | 'partial' | 'settled';
}

export interface AdminTaskItem {
  id: string;
  titleAr: string;
  titleEn: string;
  module: 'clinic' | 'pharmacy' | 'store' | 'inventory' | 'finance' | 'support';
  priority: 'high' | 'medium' | 'low';
  dueAt: string;
  status: 'open' | 'in_progress' | 'done';
  linkTo: string;
  assignedRole?: string;
}

export interface OrderTrackingMeta {
  orderNumber: string;
  status: OrderFulfillmentStatus;
  assignedWarehouseId: string;
  deliveryZoneId?: string;
  courierId?: string;
}

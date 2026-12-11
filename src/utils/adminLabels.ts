import {
  AppointmentStatus,
  OrderFulfillmentStatus,
  PermissionKey,
  PrescriptionStatus,
  RoleId,
} from '../types/clinic';

export const APPOINTMENT_STATUS_LABELS: Record<
  AppointmentStatus,
  { ar: string; en: string; badgeClass: string }
> = {
  pending_review: {
    ar: 'بانتظار المراجعة',
    en: 'Pending Review',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-900/30 dark:text-sky-200 dark:border-sky-800',
  },
  needs_revision: {
    ar: 'مقترح تعديل الموعد',
    en: 'Revision Suggested',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800',
  },
  confirmed: {
    ar: 'مؤكد',
    en: 'Confirmed',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800',
  },
  attended: {
    ar: 'حضر',
    en: 'Attended',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-200 dark:border-teal-800',
  },
  no_show: {
    ar: 'لم يحضر',
    en: 'No-Show',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-800',
  },
  cancelled: {
    ar: 'ملغى',
    en: 'Cancelled',
    badgeClass: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800',
  },
};

export const ORDER_STATUS_LABELS: Record<
  OrderFulfillmentStatus,
  { ar: string; en: string; badgeClass: string }
> = {
  pending_review: {
    ar: 'جديد / بانتظار المراجعة',
    en: 'Pending Review',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-900/30 dark:text-sky-200 dark:border-sky-800',
  },
  confirmed: {
    ar: 'مؤكد (محجوز المخزون)',
    en: 'Confirmed (Reserved)',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-200 dark:border-indigo-800',
  },
  preparing: {
    ar: 'قيد التجهيز',
    en: 'Preparing',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800',
  },
  ready_for_delivery: {
    ar: 'جاهز للتسليم',
    en: 'Ready for Delivery',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-200 dark:border-cyan-800',
  },
  delivered: {
    ar: 'تم التسليم',
    en: 'Delivered',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800',
  },
  cancelled: {
    ar: 'ملغى',
    en: 'Cancelled',
    badgeClass: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800',
  },
};

export const PRESCRIPTION_STATUS_LABELS: Record<
  PrescriptionStatus,
  { ar: string; en: string; badgeClass: string }
> = {
  new: {
    ar: 'جديدة',
    en: 'New',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-900/30 dark:text-sky-200 dark:border-sky-800',
  },
  under_review: {
    ar: 'قيد مراجعة الصيدلي',
    en: 'Under Review',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-200 dark:border-indigo-800',
  },
  needs_contact: {
    ar: 'تحتاج تواصل مع المريض',
    en: 'Needs Contact',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800',
  },
  quote_prepared: {
    ar: 'تم تجهيز التسعيرة',
    en: 'Quote Prepared',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-200 dark:border-cyan-800',
  },
  converted_to_order: {
    ar: 'تم التحويل لطلب متجر',
    en: 'Converted to Order',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800',
  },
  closed: {
    ar: 'مغلقة',
    en: 'Closed',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
};

export const ROLE_META: Record<
  RoleId,
  {
    ar: string;
    en: string;
    domain: 'executive' | 'medical' | 'pharmacy' | 'finance' | 'operations';
    descAr: string;
    descEn: string;
  }
> = {
  super_admin: {
    ar: 'مدير عام النظام',
    en: 'Super Admin',
    domain: 'executive',
    descAr: 'تحكم شامل بكافة الوحدات الطبية والصيدلانية والمالية والصلاحيات والفروع وسجل التدقيق.',
    descEn: 'Full executive control across clinical, pharmacy, store, inventory, finance, RBAC, and audit.',
  },
  clinic_manager: {
    ar: 'مدير المركز الطبي',
    en: 'Clinic Manager',
    domain: 'medical',
    descAr: 'إدارة الفروع والموظفين والأقسام والحجوزات والوحدات التخصصية والمرضى والتقارير التشغيلية.',
    descEn: 'Oversees branches, staff, departments, appointments, specialty units, patients, and clinic KPIs.',
  },
  doctor: {
    ar: 'الطبيب الاستشاري / المختص',
    en: 'Doctor / Specialist',
    domain: 'medical',
    descAr: 'الاطلاع على جدول مواعيده والملف الطبي والزيارات والحالات الجراحية وبرامج الألم والتحويلات.',
    descEn: 'Manages own appointments, protected EMR, visits, surgical cases, pain programs, and referrals.',
  },
  physiotherapist: {
    ar: 'أخصائي التأهيل والعلاج الطبيعي',
    en: 'Physiotherapist',
    domain: 'medical',
    descAr: 'إدارة جلسات التأهيل وتقييمات الحركة والشد الرقمي ومتابعة حالات ما بعد الجراحة.',
    descEn: 'Manages physiotherapy sessions, spinal traction progress, mobility scores, and post-op rehab.',
  },
  receptionist: {
    ar: 'موظف الاستقبال والتنسيق',
    en: 'Receptionist',
    domain: 'medical',
    descAr: 'إدارة الحجوزات والتقويم وقوائم الانتظار وتسجيل المرضى الأساسي وإصدار فواتير العيادة.',
    descEn: 'Handles appointments, calendar, waiting queue, patient intake, and clinic billing.',
  },
  pharmacist: {
    ar: 'الصيدلي السريري',
    en: 'Pharmacist',
    domain: 'pharmacy',
    descAr: 'مراجعة الوصفات الطبية وتحويلها، نقطة البيع المباشرة POS، ومراقبة الدفعات والصلاحية FEFO.',
    descEn: 'Reviews prescriptions, runs Pharmacy POS, manages drug directory, and monitors FEFO batches.',
  },
  store_manager: {
    ar: 'مدير المتجر الإلكتروني',
    en: 'Store Manager',
    domain: 'pharmacy',
    descAr: 'إدارة أقسام المتجر، المنتجات، الأسعار، العروض والكوبونات، الطلبات، التقييمات، والعملاء التجاريين.',
    descEn: 'Manages store catalog, pricing, coupons, orders, reviews moderation, returns, and CRM customers.',
  },
  inventory_manager: {
    ar: 'مسؤول المخزون والمشتريات',
    en: 'Inventory Manager',
    domain: 'pharmacy',
    descAr: 'إدارة المستودعات والتحويلات، الدفعات والتوالف، الموردين، أوامر وفواتير الشراء، والجرد الرسمي.',
    descEn: 'Manages multi-warehouses, FEFO batches, suppliers, purchase orders, stocktakes, and movement ledger.',
  },
  accountant: {
    ar: 'المحاسب المالي',
    en: 'Accountant',
    domain: 'finance',
    descAr: 'إدارة الفواتير، سندات القبض والصرف، الصناديق والبنوك، المصروفات، الديون، والقيود والتقارير المالية.',
    descEn: 'Manages invoices, vouchers, cashboxes, expenses, debts, chart of accounts, journals, and statements.',
  },
  content_manager: {
    ar: 'مدير المحتوى والموقع',
    en: 'Content Manager',
    domain: 'operations',
    descAr: 'إدارة الرئيسية، الأقسام، المقالات والفيديوهات والأخبار وقصص النجاح، والحملات التوعوية.',
    descEn: 'Manages homepage, medical library, news, success stories, media assets, and awareness campaigns.',
  },
  customer_support: {
    ar: 'موظف خدمة العملاء',
    en: 'Customer Support',
    domain: 'operations',
    descAr: 'متابعة صندوق الوارد والشكاوى والاستفسارات وتقييمات المتجر وحالة شحن الطلبات.',
    descEn: 'Handles unified inbox, inquiries, complaints, store reviews moderation, and order follow-ups.',
  },
  delivery_staff: {
    ar: 'مندوب التوصيل',
    en: 'Delivery Staff',
    domain: 'operations',
    descAr: 'شاشة معزولة لعرض الشحنات المسندة وتأكيد التسليم وتحصيل الدفع عند الاستلام فقط.',
    descEn: 'Scoped view for assigned shipments, delivery status updates, and cash-on-delivery confirmation.',
  },
  auditor: {
    ar: 'مراقب الجودة / المدقق المالي',
    en: 'Quality & Finance Auditor',
    domain: 'finance',
    descAr: 'صلاحية قراءة ومراجعة شاملة للتقارير والقيود وسجل الحركات وسجل التدقيق دون تعديل.',
    descEn: 'Read-only audit visibility across KPIs, financial statements, inventory movements, and audit logs.',
  },
};

export const ALL_ROLE_IDS = Object.keys(ROLE_META) as RoleId[];

export const PERMISSION_LABELS: Record<PermissionKey, { ar: string; en: string }> = {
  view_overview: { ar: 'عرض لوحة المؤشرات والمهام', en: 'View Dashboard & Tasks' },
  manage_branches: { ar: 'إدارة الفروع والمرافق', en: 'Manage Branches & Facilities' },
  manage_staff: { ar: 'إدارة شؤون الموظفين والدوام', en: 'Manage Staff & Shifts' },
  manage_patients: { ar: 'إدارة سجل المرضى والزيارات', en: 'Manage Patients & Visits' },
  view_emr: { ar: 'الاطلاع على الملف الطبي والـ EMR', en: 'View Protected EMR' },
  edit_emr: { ar: 'تحديث الملاحظات السريرية والتحويلات', en: 'Edit Clinical Notes & Referrals' },
  manage_clinical_units: { ar: 'إدارة وحدات الجراحة والألم والتأهيل', en: 'Manage Surgical, Pain & Rehab Units' },
  manage_content: { ar: 'تعديل محتوى الموقع والـ CMS', en: 'Edit Website & CMS Content' },
  publish_content: { ar: 'نشر واعتماد المواد بالموقع العام', en: 'Publish Public Content' },
  archive_records: { ar: 'أرشفة وإخفاء السجلات', en: 'Archive Records' },
  manage_bookings: { ar: 'إدارة الحجوزات والتقويم وقائمة الانتظار', en: 'Manage Bookings, Calendar & Queue' },
  confirm_bookings: { ar: 'تأكيد المواعيد وإرسال SMS', en: 'Confirm Bookings & SMS' },
  manage_campaigns: { ar: 'إدارة الحملات الطبية', en: 'Manage Campaigns' },
  manage_store: { ar: 'إدارة المنتجات والعلامات والكوبونات والعملاء', en: 'Manage Store Catalog, Coupons & CRM' },
  manage_prices: { ar: 'تعديل الأسعار وسعر التكلفة/الجملة', en: 'Manage Prices & Cost/Wholesale' },
  manage_orders: { ar: 'إدارة طلبات المتجر والمرتجعات والتحصيل', en: 'Manage Orders, Returns & Payments' },
  manage_pos: { ar: 'تشغيل نقطة بيع الصيدلية المباشرة POS', en: 'Operate Pharmacy POS' },
  manage_prescriptions: { ar: 'مراجعة وتحويل الوصفات الطبية', en: 'Review & Convert Prescriptions' },
  manage_inventory: { ar: 'إدارة المستودعات والدفعات FEFO والجرد', en: 'Manage Warehouses, FEFO & Stocktake' },
  manage_purchasing: { ar: 'إدارة الموردين وأوامر وفواتير الشراء', en: 'Manage Suppliers & Purchasing' },
  manage_delivery: { ar: 'إدارة مناطق التوصيل والمندوبين والشحنات', en: 'Manage Delivery & Couriers' },
  manage_finance: { ar: 'إدارة الفواتير والسندات والصناديق والمصروفات والديون', en: 'Manage Invoices, Vouchers, Cashboxes & Debts' },
  post_journal_entries: { ar: 'ترحيل القيود المحاسبية وإدارة شجرة الحسابات', en: 'Post Journal Entries & Accounts' },
  manage_inbox: { ar: 'إدارة البريد والشكاوى والمراجعات', en: 'Manage Inbox & Moderation' },
  view_reports: { ar: 'الاطلاع على التقارير التحليلية والتصدير', en: 'View & Export Reports' },
  manage_users: { ar: 'إدارة المستخدمين ومصفوفة الصلاحيات', en: 'Manage Users & RBAC Matrix' },
  manage_settings: { ar: 'إعدادات النظام وسجل التدقيق', en: 'System Settings & Audit Log' },
};

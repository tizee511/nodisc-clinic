import {
  BarChart3,
  Building2,
  Calculator,
  CalendarCheck2,
  ClipboardList,
  Globe,
  HeartPulse,
  MessageSquareMore,
  Package,
  Pill,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { moduleSemanticColors } from '../theme/tokens';
import { PermissionKey } from '../types/clinic';
import { SidebarBadgeCounts, SidebarModuleGroupConfig } from '../types/navigation.types';

export function buildSidebarNavigation(
  counts: SidebarBadgeCounts,
  hasPermission: (perm: PermissionKey) => boolean
): SidebarModuleGroupConfig[] {
  const allGroups: SidebarModuleGroupConfig[] = [
    {
      id: 'executive',
      labelAr: 'المركز التنفيذي',
      labelEn: 'Executive Hub',
      icon: ClipboardList,
      moduleColor: moduleSemanticColors.executive.color,
      domain: 'core',
      items: [
        {
          id: 'overview',
          to: '/admin',
          labelAr: 'لوحة المؤشرات',
          labelEn: 'Overview Dashboard',
          perm: 'view_overview',
          end: true,
        },
        {
          id: 'tasks',
          to: '/admin/tasks',
          labelAr: 'المهام والتنبيهات',
          labelEn: 'Tasks & Alerts',
          perm: 'view_overview',
          badgeCount: counts.openTasksCount,
        },
      ],
    },
    {
      id: 'clinic',
      labelAr: 'إدارة العيادة',
      labelEn: 'Clinic Management',
      icon: Building2,
      moduleColor: moduleSemanticColors.clinic.color,
      domain: 'medical',
      items: [
        {
          id: 'branches',
          to: '/admin/branches-staff?tab=branches',
          labelAr: 'الفروع والعيادات',
          labelEn: 'Branches & Clinics',
          perm: 'manage_branches',
        },
        {
          id: 'staff',
          to: '/admin/branches-staff?tab=staff',
          labelAr: 'الأطباء والموظفون',
          labelEn: 'Doctors & Staff',
          perm: 'manage_branches',
        },
        {
          id: 'campaigns',
          to: '/admin/campaigns',
          labelAr: 'الحملات الطبية',
          labelEn: 'Medical Campaigns',
          perm: 'manage_campaigns',
        },
      ],
    },
    {
      id: 'patients',
      labelAr: 'إدارة المرضى',
      labelEn: 'Patient Management',
      icon: Users,
      moduleColor: moduleSemanticColors.patients.color,
      domain: 'medical',
      items: [
        {
          id: 'patients-list',
          to: '/admin/patients',
          labelAr: 'سجل المرضى والزيارات',
          labelEn: 'Patients & Visits',
          perm: 'manage_patients',
        },
        {
          id: 'emr',
          to: '/admin/emr',
          labelAr: 'الملف الطبي السريري EMR',
          labelEn: 'Protected EMR Notes',
          perm: 'view_emr',
        },
      ],
    },
    {
      id: 'bookings',
      labelAr: 'الحجوزات والمواعيد',
      labelEn: 'Bookings & Schedule',
      icon: CalendarCheck2,
      moduleColor: moduleSemanticColors.bookings.color,
      domain: 'medical',
      items: [
        {
          id: 'bookings-list',
          to: '/admin/bookings',
          labelAr: 'إدارة الحجوزات',
          labelEn: 'Appointments',
          perm: 'manage_bookings',
          badgeCount: counts.pendingBookingsCount,
        },
        {
          id: 'calendar-queue',
          to: '/admin/calendar',
          labelAr: 'التقويم وقوائم الانتظار',
          labelEn: 'Calendar & Queue',
          perm: 'manage_bookings',
        },
        {
          id: 'schedule-sms',
          to: '/admin/schedule-sms',
          labelAr: 'الدوام وإشعارات SMS',
          labelEn: 'Schedule & SMS',
          perm: 'manage_bookings',
          badgeCount: counts.failedSmsCount,
        },
      ],
    },
    {
      id: 'clinicalUnits',
      labelAr: 'الوحدات الطبية',
      labelEn: 'Medical Units',
      icon: HeartPulse,
      moduleColor: moduleSemanticColors.clinicalUnits.color,
      domain: 'medical',
      items: [
        {
          id: 'surgical',
          to: '/admin/clinical-units?tab=surgical',
          labelAr: 'العمليات الجراحية',
          labelEn: 'Surgical Cases',
          perm: 'manage_clinical_units',
        },
        {
          id: 'pain',
          to: '/admin/clinical-units?tab=pain',
          labelAr: 'علاج الألم التداخلي',
          labelEn: 'Pain Management',
          perm: 'manage_clinical_units',
        },
        {
          id: 'rehab',
          to: '/admin/clinical-units?tab=rehab',
          labelAr: 'التأهيل والعلاج الطبيعي',
          labelEn: 'Rehab & Physiotherapy',
          perm: 'manage_clinical_units',
        },
      ],
    },
    {
      id: 'pharmacy',
      labelAr: 'إدارة الصيدلية',
      labelEn: 'Pharmacy Management',
      icon: Pill,
      moduleColor: moduleSemanticColors.pharmacy.color,
      domain: 'pharmacy',
      items: [
        {
          id: 'pos',
          to: '/admin/pos',
          labelAr: 'نقطة بيع الصيدلية POS',
          labelEn: 'Pharmacy POS',
          perm: 'manage_pos',
        },
        {
          id: 'prescriptions',
          to: '/admin/prescriptions',
          labelAr: 'طابور الوصفات الطبية',
          labelEn: 'Prescriptions Queue',
          perm: 'manage_prescriptions',
          badgeCount: counts.newRxCount,
        },
      ],
    },
    {
      id: 'store',
      labelAr: 'المتجر الإلكتروني',
      labelEn: 'E-Commerce Store',
      icon: ShoppingBag,
      moduleColor: moduleSemanticColors.store.color,
      domain: 'pharmacy',
      items: [
        {
          id: 'orders',
          to: '/admin/orders',
          labelAr: 'طلبات المتجر والتحصيل',
          labelEn: 'Orders & Payments',
          perm: 'manage_orders',
          badgeCount: counts.newOrdersCount,
        },
        {
          id: 'products',
          to: '/admin/products',
          labelAr: 'دليل المنتجات والأسعار',
          labelEn: 'Products & Pricing',
          perm: 'manage_store',
        },
        {
          id: 'store-structure',
          to: '/admin/store-structure',
          labelAr: 'هيكلة المتجر والتصنيفات',
          labelEn: 'Store Structure',
          perm: 'manage_store',
        },
        {
          id: 'store-delivery',
          to: '/admin/store-ops?tab=delivery',
          labelAr: 'الشحن والمناطق والمناديب',
          labelEn: 'Delivery & Couriers',
          perm: 'manage_delivery',
          badgeCount: counts.activeDeliveriesCount,
        },
        {
          id: 'store-returns',
          to: '/admin/store-ops?tab=returns',
          labelAr: 'المرتجعات والعملاء والكوبونات',
          labelEn: 'Returns, CRM & Coupons',
          perm: 'manage_delivery',
        },
      ],
    },
    {
      id: 'inventory',
      labelAr: 'المخزون والمشتريات',
      labelEn: 'Inventory & Purchasing',
      icon: Package,
      moduleColor: moduleSemanticColors.inventory.color,
      domain: 'pharmacy',
      items: [
        {
          id: 'batches',
          to: '/admin/inventory?tab=batches',
          labelAr: 'الدفعات والصلاحية FEFO',
          labelEn: 'Batches & FEFO',
          perm: 'manage_inventory',
          badgeCount: counts.expiryAlertCount,
        },
        {
          id: 'warehouses',
          to: '/admin/inventory?tab=warehouses',
          labelAr: 'المستودعات والحركة',
          labelEn: 'Warehouses & Movements',
          perm: 'manage_inventory',
        },
        {
          id: 'stocktake',
          to: '/admin/inventory?tab=stocktake',
          labelAr: 'الجرد والتسويات',
          labelEn: 'Stocktake Sessions',
          perm: 'manage_inventory',
        },
        {
          id: 'purchasing',
          to: '/admin/purchasing',
          labelAr: 'الموردون وأوامر الشراء',
          labelEn: 'Suppliers & POs',
          perm: 'manage_purchasing',
        },
      ],
    },
    {
      id: 'finance',
      labelAr: 'الإدارة المالية',
      labelEn: 'Financial Management',
      icon: Calculator,
      moduleColor: moduleSemanticColors.finance.color,
      domain: 'finance',
      items: [
        {
          id: 'invoices',
          to: '/admin/finance?tab=invoices',
          labelAr: 'الفواتير والمطالبات',
          labelEn: 'Invoices & Billing',
          perm: 'manage_finance',
        },
        {
          id: 'vouchers',
          to: '/admin/finance?tab=vouchers',
          labelAr: 'سندات القبض والصرف',
          labelEn: 'Receipts & Vouchers',
          perm: 'manage_finance',
        },
        {
          id: 'cashboxes',
          to: '/admin/finance?tab=cashboxes_expenses',
          labelAr: 'الصناديق والمصروفات',
          labelEn: 'Cashboxes & Expenses',
          perm: 'manage_finance',
        },
        {
          id: 'debts',
          to: '/admin/finance?tab=debts',
          labelAr: 'الديون والذمم',
          labelEn: 'Debts & Receivables',
          perm: 'manage_finance',
        },
        {
          id: 'journal',
          to: '/admin/finance?tab=journal',
          labelAr: 'القيود والدليل المحاسبي',
          labelEn: 'Journal & COA',
          perm: 'manage_finance',
        },
        {
          id: 'statements',
          to: '/admin/finance?tab=statements',
          labelAr: 'القوائم والتقارير المالية',
          labelEn: 'Financial Statements',
          perm: 'manage_finance',
        },
      ],
    },
    {
      id: 'website',
      labelAr: 'إدارة الموقع والمحتوى',
      labelEn: 'Website & Content',
      icon: Globe,
      moduleColor: moduleSemanticColors.website.color,
      domain: 'system',
      items: [
        {
          id: 'homepage',
          to: '/admin/homepage',
          labelAr: 'الرئيسية والهوية البصرية',
          labelEn: 'Homepage & Brand',
          perm: 'manage_content',
        },
        {
          id: 'departments-cms',
          to: '/admin/departments',
          labelAr: 'الأقسام والأطباء والخدمات',
          labelEn: 'Depts, Doctors & Services',
          perm: 'manage_content',
        },
        {
          id: 'content-media',
          to: '/admin/content',
          labelAr: 'المكتبة والأخبار والوسائط',
          labelEn: 'Library, News & Media',
          perm: 'manage_content',
        },
      ],
    },
    {
      id: 'support',
      labelAr: 'خدمة العملاء',
      labelEn: 'Customer Care',
      icon: MessageSquareMore,
      moduleColor: moduleSemanticColors.support.color,
      domain: 'core',
      items: [
        {
          id: 'inbox-messages',
          to: '/admin/inbox?tab=messages',
          labelAr: 'البريد والشكاوى',
          labelEn: 'Messages & Complaints',
          perm: 'manage_inbox',
          badgeCount: counts.newInboxCount,
        },
        {
          id: 'inbox-comments',
          to: '/admin/inbox?tab=comments',
          labelAr: 'تعليقات القصص والمراجعات',
          labelEn: 'Story Comments',
          perm: 'manage_inbox',
        },
        {
          id: 'inbox-careers',
          to: '/admin/inbox?tab=careers',
          labelAr: 'التوظيف والاستبيانات',
          labelEn: 'Careers & Surveys',
          perm: 'manage_inbox',
        },
      ],
    },
    {
      id: 'reports',
      labelAr: 'التقارير والتحليلات',
      labelEn: 'Reports & Analytics',
      icon: BarChart3,
      moduleColor: moduleSemanticColors.reports.color,
      domain: 'core',
      items: [
        {
          id: 'reports-main',
          to: '/admin/reports',
          labelAr: 'التقارير والتحليلات المجمعة',
          labelEn: 'Consolidated Reports',
          perm: 'view_reports',
        },
      ],
    },
    {
      id: 'system',
      labelAr: 'إدارة النظام',
      labelEn: 'System Administration',
      icon: Settings,
      moduleColor: moduleSemanticColors.system.color,
      domain: 'system',
      items: [
        {
          id: 'users-rbac',
          to: '/admin/users',
          labelAr: 'المستخدمون ومصفوفة RBAC',
          labelEn: 'Users & RBAC Matrix',
          perm: 'manage_users',
        },
        {
          id: 'settings-audit',
          to: '/admin/settings',
          labelAr: 'إعدادات النظام وسجل التدقيق',
          labelEn: 'Settings & Audit Log',
          perm: 'manage_settings',
        },
      ],
    },
  ];

  return allGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasPermission(item.perm)),
    }))
    .filter((group) => group.items.length > 0);
}

export function isSidebarItemActive(to: string, pathname: string, search: string): boolean {
  const [targetPath, targetQuery] = to.split('?');
  if (targetPath === '/admin') {
    return pathname === '/admin';
  }
  if (pathname !== targetPath) {
    return false;
  }
  if (!targetQuery) {
    return true;
  }
  const targetParams = new URLSearchParams(targetQuery);
  const currentParams = new URLSearchParams(search);
  let matchedAll = true;
  targetParams.forEach((val, key) => {
    const currVal = currentParams.get(key);
    // Treat first default tab as active when ?tab is absent on page entry
    if (!currVal && (val === 'branches' || val === 'surgical' || val === 'delivery' || val === 'batches' || val === 'invoices' || val === 'messages')) {
      return;
    }
    if (currVal !== val) {
      matchedAll = false;
    }
  });
  return matchedAll;
}

import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Search } from 'lucide-react';
import { buildSidebarNavigation } from '../../config/navigation.config';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { useSidebar } from '../../hooks/useSidebar';
import { Modal } from '../admin/ui/Overlays';
import { AppHeader } from './AppHeader';
import { AppSidebar } from './AppSidebar';
import { MobileSidebar } from './MobileSidebar';

export interface AppLayoutProps {
  titleAr: string;
  titleEn: string;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ titleAr, titleEn, children }) => {
  const {
    currentUser,
    logoutAdmin,
    hasPermission,
    appointments,
    orders,
    prescriptions,
    supportMessages,
    stories,
    smsLogs,
    products,
    doctors,
  } = useDataStore();

  const {
    activeBranchId,
    setActiveBranchId,
    branches,
    patients,
    batches,
    invoices,
    tasks,
    shipments,
  } = useAdminErp();

  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const counts = useMemo(() => {
    const pendingBookingsCount = appointments.filter(
      (a) => a.status === 'pending_review' || a.status === 'needs_revision'
    ).length;
    const newOrdersCount = orders.filter((o) => o.fulfillmentStatus === 'pending_review').length;
    const newRxCount = prescriptions.filter(
      (rx) => rx.status === 'new' || rx.status === 'under_review'
    ).length;
    const pendingCommentsCount = stories.reduce(
      (acc, s) => acc + s.comments.filter((c) => c.status === 'pending').length,
      0
    );
    const newInboxCount =
      supportMessages.filter((m) => m.status === 'new').length + pendingCommentsCount;
    const failedSmsCount = smsLogs.filter((s) => s.status === 'failed').length;
    const expiryAlertCount = batches.filter(
      (b) => b.quantity > 0 && (b.status === 'expired' || b.status === 'near_expiry')
    ).length;
    const openTasksCount = tasks.filter((t) => t.status !== 'done').length;
    const activeDeliveriesCount = shipments.filter(
      (s) => s.status === 'pending_assign' || s.status === 'out_for_delivery'
    ).length;

    return {
      openTasksCount,
      pendingBookingsCount,
      failedSmsCount,
      newRxCount,
      newOrdersCount,
      activeDeliveriesCount,
      expiryAlertCount,
      newInboxCount,
    };
  }, [
    appointments,
    orders,
    prescriptions,
    stories,
    supportMessages,
    smsLogs,
    batches,
    tasks,
    shipments,
  ]);

  const navGroups = useMemo(
    () => buildSidebarNavigation(counts, hasPermission),
    [counts, hasPermission]
  );

  const sidebar = useSidebar(navGroups, location.pathname, location.search);

  // Global search results (Ctrl+K) honoring strict RBAC permissions
  const globalSearchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      groupAr: string;
      groupEn: string;
      title: string;
      subtitle: string;
      to: string;
    }[] = [];

    if (hasPermission('manage_bookings')) {
      appointments
        .filter(
          (a) =>
            a.referenceId.toLowerCase().includes(q) ||
            a.patientName.toLowerCase().includes(q) ||
            a.phone.includes(q)
        )
        .slice(0, 4)
        .forEach((a) =>
          results.push({
            id: `app-${a.referenceId}`,
            groupAr: 'حجز',
            groupEn: 'Booking',
            title: `${a.patientName} (${a.referenceId})`,
            subtitle: `${a.preferredDay} · ${a.preferredPeriod}`,
            to: `/admin/bookings?q=${encodeURIComponent(a.referenceId)}`,
          })
        );
    }

    if (hasPermission('manage_patients')) {
      patients
        .filter(
          (p) =>
            p.fullName.toLowerCase().includes(q) ||
            p.fileNumber.toLowerCase().includes(q) ||
            p.phone.includes(q)
        )
        .slice(0, 4)
        .forEach((p) =>
          results.push({
            id: `pat-${p.id}`,
            groupAr: 'مريض',
            groupEn: 'Patient',
            title: `${p.fullName} (${p.fileNumber})`,
            subtitle: p.phone,
            to: `/admin/patients?q=${encodeURIComponent(p.fileNumber)}`,
          })
        );
    }

    if (hasPermission('manage_orders')) {
      orders
        .filter(
          (o) =>
            o.orderNumber.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((o) =>
          results.push({
            id: `ord-${o.orderNumber}`,
            groupAr: 'طلب',
            groupEn: 'Order',
            title: `${o.orderNumber} — ${o.customerName}`,
            subtitle: `${o.total.toLocaleString()} YER`,
            to: `/admin/orders?q=${encodeURIComponent(o.orderNumber)}`,
          })
        );
    }

    if (hasPermission('manage_prescriptions')) {
      prescriptions
        .filter(
          (rx) =>
            rx.referenceId.toLowerCase().includes(q) ||
            rx.patientName.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((rx) =>
          results.push({
            id: `rx-${rx.referenceId}`,
            groupAr: 'وصفة',
            groupEn: 'Rx',
            title: `${rx.referenceId} — ${rx.patientName}`,
            subtitle: rx.notes || rx.phone,
            to: `/admin/prescriptions?q=${encodeURIComponent(rx.referenceId)}`,
          })
        );
    }

    if (hasPermission('manage_store') || hasPermission('manage_inventory')) {
      products
        .filter((p) => {
          const code = (p.barcode || p.id).toLowerCase();
          return p.name.toLowerCase().includes(q) || code.includes(q);
        })
        .slice(0, 4)
        .forEach((p) => {
          const code = p.barcode || p.id;
          results.push({
            id: `prd-${p.id}`,
            groupAr: 'منتج',
            groupEn: 'Product',
            title: `${p.name} (${code})`,
            subtitle: `${p.stockQty} ${p.unit}`,
            to: `/admin/products?q=${encodeURIComponent(code)}`,
          });
        });
    }

    if (hasPermission('manage_finance')) {
      invoices
        .filter(
          (inv) =>
            inv.invoiceNumber.toLowerCase().includes(q) ||
            inv.partyName.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((inv) =>
          results.push({
            id: `inv-${inv.id}`,
            groupAr: 'فاتورة',
            groupEn: 'Invoice',
            title: `${inv.invoiceNumber} — ${inv.partyName}`,
            subtitle: `${inv.totalYER.toLocaleString()} YER`,
            to: `/admin/finance?tab=invoices`,
          })
        );
    }

    doctors
      .filter(
        (d) =>
          d.nameAr.toLowerCase().includes(q) ||
          (d.nameEn || '').toLowerCase().includes(q) ||
          d.roleTitle.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((d) =>
        results.push({
          id: `doc-${d.id}`,
          groupAr: 'طبيب',
          groupEn: 'Doctor',
          title: lang === 'ar' ? d.nameAr : d.nameEn || d.nameAr,
          subtitle: d.roleTitle,
          to: hasPermission('manage_branches') ? '/admin/branches-staff?tab=staff' : '/admin/calendar',
        })
      );

    return results;
  }, [
    globalQuery,
    hasPermission,
    appointments,
    patients,
    orders,
    prescriptions,
    products,
    invoices,
    doctors,
    lang,
  ]);

  if (!currentUser) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell min-h-dvh bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 flex overflow-x-clip">
      <AppSidebar
        collapsed={sidebar.collapsed}
        onToggleCollapse={sidebar.toggleCollapsed}
        groups={sidebar.filteredGroups}
        openGroupId={sidebar.openGroupId}
        activeGroupId={sidebar.activeGroup?.id}
        sidebarQuery={sidebar.sidebarQuery}
        onSidebarQueryChange={sidebar.setSidebarQuery}
        onGroupClick={sidebar.handleGroupClick}
        userName={currentUser.name}
        roleLabelAr={currentUser.roleLabelAr}
        roleLabelEn={currentUser.roleLabelEn}
        onLogout={handleLogout}
      />

      <MobileSidebar
        open={sidebar.mobileOpen}
        onClose={sidebar.closeMobile}
        groups={sidebar.filteredGroups}
        openGroupId={sidebar.openGroupId}
        activeGroupId={sidebar.activeGroup?.id}
        sidebarQuery={sidebar.sidebarQuery}
        onSidebarQueryChange={sidebar.setSidebarQuery}
        onGroupClick={sidebar.handleGroupClick}
        userName={currentUser.name}
        roleLabelAr={currentUser.roleLabelAr}
        roleLabelEn={currentUser.roleLabelEn}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col admin-main-scroll">
        <AppHeader
          titleAr={titleAr}
          titleEn={titleEn}
          activeModuleLabelAr={sidebar.activeGroup?.labelAr}
          activeModuleLabelEn={sidebar.activeGroup?.labelEn}
          userName={currentUser.name}
          userRoleId={currentUser.roleId}
          activeBranchId={activeBranchId}
          onBranchChange={setActiveBranchId}
          branches={branches}
          hasPermission={hasPermission}
          alerts={counts}
          onOpenMobileSidebar={sidebar.openMobile}
          onOpenGlobalSearch={() => setGlobalSearchOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Breadcrumbs */}
          <nav
            aria-label={lang === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link
              to="/admin"
              className="hover:text-[#1B4965] dark:hover:text-[#97CDE9] font-medium"
            >
              {lang === 'ar' ? 'لوحة الإدارة' : 'Admin'}
            </Link>
            {sidebar.activeGroup && location.pathname !== '/admin' && (
              <>
                <span className="text-slate-300 dark:text-slate-600">/</span>
                <span>
                  {lang === 'ar'
                    ? sidebar.activeGroup.labelAr
                    : sidebar.activeGroup.labelEn}
                </span>
              </>
            )}
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {lang === 'ar' ? titleAr : titleEn}
            </span>
          </nav>

          {children}
        </main>

        <footer className="border-t border-slate-200 dark:border-[#334155] bg-white/70 dark:bg-[#1E293B]/60 px-6 py-3 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#D4A843]" />
            <span>
              {lang === 'ar'
                ? 'نظام نوديسك كلينك المتكامل للرعاية الطبية والصيدلية والمتجر'
                : 'NODISC Clinic Integrated Healthcare, Pharmacy & Store ERP'}
            </span>
          </div>
          <span>
            {lang === 'ar'
              ? 'بيئة نموذج تفاعلي — الصلاحيات الطبية معزولة حسب الدور'
              : 'Interactive Frontend Prototype — Clinical EMR RBAC Isolated'}
          </span>
        </footer>
      </div>

      {/* Global Search Modal (Ctrl+K) */}
      <Modal
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        title={lang === 'ar' ? 'البحث الشامل السريع (Ctrl+K)' : 'Global Quick Search (Ctrl+K)'}
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="search"
              autoFocus
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث بالاسم، رقم الملف، رقم الحجز، الطلب، الوصفة، الفاتورة أو SKU...'
                  : 'Search patients, bookings, orders, Rx, invoices, doctors, or SKUs...'
              }
              className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-[#334155] text-xs sm:text-sm bg-slate-50 dark:bg-[#0F172A]"
            />
          </div>

          {!globalQuery.trim() ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
              {lang === 'ar'
                ? 'اكتب عبارة بحث — تظهر النتائج المتاحة لصلاحيات دورك الوظيفي فقط.'
                : 'Start typing — results are automatically scoped to your role permissions.'}
            </p>
          ) : globalSearchResults.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
              {lang === 'ar' ? 'لا توجد نتائج مطابقة لبحثك.' : 'No matching records found.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#334155] max-h-80 overflow-y-auto">
              {globalSearchResults.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    setGlobalSearchOpen(false);
                    setGlobalQuery('');
                    navigate(res.to);
                  }}
                  className="w-full text-start px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-[#243449] rounded-lg flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {res.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {res.subtitle}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0F172A] text-[10px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                    {lang === 'ar' ? res.groupAr : res.groupEn}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

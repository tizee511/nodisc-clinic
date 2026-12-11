import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileUp,
  MessageSquare,
  PackageOpen,
  Pill,
  Plus,
  ShoppingCart,
  Stethoscope,
  Truck,
  Wallet,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ChartCard, StatCard } from '../../components/admin/ui';
import { useDataStore } from '../../context/DataStoreContext';
import { useAdminErp } from '../../context/AdminErpContext';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import {
  APPOINTMENT_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  ROLE_META,
} from '../../utils/adminLabels';

export const AdminOverviewPage: React.FC = () => {
  const {
    currentUser,
    appointments,
    orders,
    orderPayments,
    prescriptions,
    products,
    supportMessages,
    stories,
    departments,
    hasPermission,
  } = useDataStore();

  const {
    activeBranchId,
    invoices,
    expenses,
    batches,
    posSales,
    tasks,
    shipments,
    waitingQueue,
    setTasks,
  } = useAdminErp();

  const { lang } = useLanguage();
  const { formatPrice } = useClinic();
  const [periodFilter, setPeriodFilter] = useState<'today' | '7d' | '30d'>('7d');

  const roleId = currentUser?.roleId || 'super_admin';

  // Scoped metrics from live data
  const pendingBookings = appointments.filter(
    (a) => a.status === 'pending_review' || a.status === 'needs_revision'
  ).length;
  const confirmedBookings = appointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'attended'
  ).length;
  const newOrders = orders.filter((o) => o.fulfillmentStatus === 'pending_review').length;
  const pendingRxCount = prescriptions.filter(
    (r) => r.status === 'new' || r.status === 'under_review'
  ).length;
  const lowStockCount = products.filter(
    (p) => p.stockQty - (p.reservedQty || 0) <= (p.lowStockThreshold || 3)
  ).length;
  const expiryAlertCount = batches.filter(
    (b) => b.quantity > 0 && (b.status === 'expired' || b.status === 'near_expiry')
  ).length;

  const pendingCommentsCount = stories.reduce(
    (acc, s) => acc + s.comments.filter((c) => c.status === 'pending').length,
    0
  );
  const pendingInboxCount =
    supportMessages.filter((m) => m.status === 'new').length + pendingCommentsCount;

  const branchFilteredInvoices = useMemo(
    () =>
      activeBranchId === 'all'
        ? invoices
        : invoices.filter((i) => i.branchId === activeBranchId),
    [invoices, activeBranchId]
  );

  const clinicRevenueYER = branchFilteredInvoices
    .filter((i) => i.type === 'clinic_service')
    .reduce((s, i) => s + i.totalYER, 0);
  const storePharmacyRevenueYER = branchFilteredInvoices
    .filter((i) => i.type === 'store_order' || i.type === 'pos_sale')
    .reduce((s, i) => s + i.totalYER, 0);
  const verifiedCollectionYER = orderPayments
    .filter((p) => p.reviewStatus === 'verified')
    .reduce((s, p) => s + p.amountYER, 0);
  const totalExpensesYER = (
    activeBranchId === 'all'
      ? expenses
      : expenses.filter((e) => e.branchId === activeBranchId)
  ).reduce((s, e) => s + e.amountYER, 0);

  // Chart 1: Revenue & Expenses Comparison by Date (from real invoices & expenses)
  const financialSeriesData = useMemo(() => {
    const dayMap = new Map<
      string,
      { date: string; clinicYER: number; pharmacyStoreYER: number; expensesYER: number }
    >();

    const ensureDay = (date: string) => {
      if (!dayMap.has(date)) {
        dayMap.set(date, { date, clinicYER: 0, pharmacyStoreYER: 0, expensesYER: 0 });
      }
      return dayMap.get(date)!;
    };

    for (const inv of branchFilteredInvoices) {
      const entry = ensureDay(inv.issuedAt);
      if (inv.type === 'clinic_service') entry.clinicYER += inv.totalYER;
      if (inv.type === 'store_order' || inv.type === 'pos_sale') {
        entry.pharmacyStoreYER += inv.totalYER;
      }
    }
    for (const exp of expenses) {
      if (activeBranchId !== 'all' && exp.branchId !== activeBranchId) continue;
      ensureDay(exp.date).expensesYER += exp.amountYER;
    }

    const sorted = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
    if (periodFilter === 'today') return sorted.slice(-1);
    if (periodFilter === '7d') return sorted.slice(-7);
    return sorted;
  }, [branchFilteredInvoices, expenses, activeBranchId, periodFilter]);

  // Chart 2: Bookings by Department
  const bookingsChartData = useMemo(
    () =>
      departments.map((d) => ({
        name: lang === 'ar' ? d.nameAr.replace('قسم ', '') : d.nameEn,
        bookings: appointments.filter((a) => a.departmentId === d.id).length,
      })),
    [departments, appointments, lang]
  );

  // Chart 3: Top Selling Store & POS Products
  const topProductsChartData = useMemo(() => {
    const qtyMap = new Map<string, { name: string; qty: number }>();
    for (const ord of orders) {
      if (ord.fulfillmentStatus === 'cancelled') continue;
      for (const item of ord.items) {
        const prev = qtyMap.get(item.productId) || {
          name: item.name.slice(0, 22),
          qty: 0,
        };
        prev.qty += item.quantity;
        qtyMap.set(item.productId, prev);
      }
    }
    for (const sale of posSales) {
      for (const item of sale.items) {
        const prev = qtyMap.get(item.productId) || {
          name: item.productName.slice(0, 22),
          qty: 0,
        };
        prev.qty += item.quantity;
        qtyMap.set(item.productId, prev);
      }
    }
    return Array.from(qtyMap.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders, posSales]);

  // Delivery-only simplified executive view when signed in as courier
  if (roleId === 'delivery_staff') {
    const activeShipments = shipments.filter((s) => s.status !== 'delivered');
    const deliveredShipments = shipments.filter((s) => s.status === 'delivered');
    const expectedCod = activeShipments.reduce((s, sh) => s + sh.codExpectedYER, 0);

    return (
      <AdminLayout titleAr="لوحة مندوب التوصيل" titleEn="Courier Delivery Console">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'شحنات قيد التوصيل' : 'Active Shipments'}
            value={activeShipments.length}
            icon={Truck}
            domain="pharmacy"
            to="/admin/store-ops"
          />
          <StatCard
            title={lang === 'ar' ? 'شحنات تم تسليمها' : 'Delivered Shipments'}
            value={deliveredShipments.length}
            icon={CheckCircle2}
            domain="medical"
            to="/admin/store-ops"
          />
          <StatCard
            title={lang === 'ar' ? 'الدفع عند الاستلام المتوقع' : 'Expected COD'}
            value={formatPrice(expectedCod)}
            icon={Wallet}
            domain="finance"
            to="/admin/store-ops"
          />
        </div>
        <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'شاشة التوصيل المخصصة (معزولة عن البيانات الطبية والمالية)'
                : 'Isolated Delivery Workspace'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar'
                ? 'يمكنك تحديث حالة الشحنات المسندة وتأكيد استلام مبالغ الدفع عند التسليم من صفحة عمليات التوصيل.'
                : 'Update assigned shipment statuses and confirm COD collections from Delivery Operations.'}
            </p>
          </div>
          <Link
            to="/admin/store-ops"
            className="px-4 py-2 rounded-lg bg-[#006464] text-white text-xs font-semibold shrink-0"
          >
            {lang === 'ar' ? 'فتح شحناتي' : 'Open My Shipments'}
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titleAr="لوحة المؤشرات والعمليات" titleEn="Executive Dashboard Overview">
      {/* Period Selector & Role Quick Actions */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {lang === 'ar'
              ? `الوضع النشط (${ROLE_META[roleId].ar}):`
              : `Role (${ROLE_META[roleId].en}):`}
          </span>
          {(
            [
              { id: 'today', ar: 'اليوم', en: 'Today' },
              { id: '7d', ar: 'آخر 7 أيام', en: 'Last 7 Days' },
              { id: '30d', ar: 'الشهر كامل', en: 'Full Month' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriodFilter(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                periodFilter === p.id
                  ? 'bg-[#1B4965] text-white border-[#1B4965]'
                  : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
              }`}
            >
              {lang === 'ar' ? p.ar : p.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {hasPermission('manage_bookings') && (
            <Link
              to="/admin/calendar"
              className="px-3 py-1.5 rounded-lg bg-[#F0F7FB] dark:bg-[#173C52] text-[#1B4965] dark:text-[#97CDE9] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'التقويم وقائمة الانتظار' : 'Calendar & Queue'}</span>
            </Link>
          )}
          {hasPermission('manage_pos') && (
            <Link
              to="/admin/pos"
              className="px-3 py-1.5 rounded-lg bg-[#ECF8F1] dark:bg-[#0F2922] text-[#006464] dark:text-[#6CBE45] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Pill className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'نقطة بيع الصيدلية' : 'Pharmacy POS'}</span>
            </Link>
          )}
          {hasPermission('manage_store') && (
            <Link
              to="/admin/products?new=1"
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#243449] text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إضافة منتج' : 'Add Product'}</span>
            </Link>
          )}
          {hasPermission('manage_finance') && (
            <Link
              to="/admin/finance"
              className="px-3 py-1.5 rounded-lg bg-[#FBF8EE] dark:bg-[#D4A843]/15 text-[#9B7125] dark:text-[#D4A843] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'المالية والقيود' : 'Finance Hub'}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Role-Aware KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {hasPermission('manage_bookings') && (
          <StatCard
            title={lang === 'ar' ? 'مواعيد بانتظار التأكيد' : 'Pending Bookings'}
            value={pendingBookings}
            subtitle={
              lang === 'ar'
                ? `${confirmedBookings} مؤكد · ${waitingQueue.length} بالانتظار`
                : `${confirmedBookings} confirmed`
            }
            icon={CalendarCheck2}
            domain="medical"
            to="/admin/bookings?status=pending_review"
          />
        )}

        {hasPermission('manage_patients') && (
          <StatCard
            title={lang === 'ar' ? 'العيادات والاستشارات' : 'Clinic Revenue'}
            value={formatPrice(clinicRevenueYER)}
            subtitle={lang === 'ar' ? 'فواتير العيادات بالجلسة' : 'Session clinic invoices'}
            icon={Stethoscope}
            domain="medical"
            to="/admin/patients"
          />
        )}

        {hasPermission('manage_orders') && (
          <StatCard
            title={lang === 'ar' ? 'طلبات المتجر الجديدة' : 'New Store Orders'}
            value={newOrders}
            subtitle={lang === 'ar' ? `إجمالي الطلبات: ${orders.length}` : `Total: ${orders.length}`}
            icon={ShoppingCart}
            domain="pharmacy"
            to="/admin/orders?status=pending_review"
          />
        )}

        {hasPermission('manage_prescriptions') && (
          <StatCard
            title={lang === 'ar' ? 'وصفات للمراجعة' : 'Rx Queue'}
            value={pendingRxCount}
            subtitle={
              lang === 'ar' ? `من أصل ${prescriptions.length} وصفة` : `of ${prescriptions.length}`
            }
            icon={FileUp}
            domain="pharmacy"
            to="/admin/prescriptions"
          />
        )}

        {(hasPermission('manage_inventory') || hasPermission('manage_store')) && (
          <StatCard
            title={lang === 'ar' ? 'تنبيهات المخزون والصلاحية' : 'Stock & Expiry Alerts'}
            value={lowStockCount + expiryAlertCount}
            subtitle={
              lang === 'ar'
                ? `${lowStockCount} نقص · ${expiryAlertCount} صلاحية`
                : `${lowStockCount} low · ${expiryAlertCount} expiry`
            }
            icon={PackageOpen}
            domain={expiryAlertCount > 0 ? 'danger' : 'warning'}
            to={hasPermission('manage_inventory') ? '/admin/inventory' : '/admin/products?stock=low'}
          />
        )}

        {(hasPermission('manage_finance') || hasPermission('view_reports')) && (
          <StatCard
            title={lang === 'ar' ? 'إيراد الصيدلية والمتجر' : 'Pharmacy & Store Sales'}
            value={formatPrice(storePharmacyRevenueYER)}
            subtitle={
              lang === 'ar'
                ? `التحصيل المثبت: ${formatPrice(verifiedCollectionYER)}`
                : `Verified: ${formatPrice(verifiedCollectionYER)}`
            }
            icon={CreditCard}
            domain="finance"
            to={hasPermission('manage_finance') ? '/admin/finance' : '/admin/reports'}
          />
        )}

        {hasPermission('manage_inbox') && !hasPermission('manage_finance') && (
          <StatCard
            title={lang === 'ar' ? 'رسائل وتعليقات معلقة' : 'Inbox & Moderation'}
            value={pendingInboxCount}
            subtitle={
              lang === 'ar'
                ? `${pendingCommentsCount} تعليق بانتظار الاعتماد`
                : `${pendingCommentsCount} pending comments`
            }
            icon={MessageSquare}
            domain="medical"
            to="/admin/inbox"
          />
        )}
      </div>

      {/* Interactive Recharts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title={
              lang === 'ar'
                ? 'مقارنة إيرادات العيادة مقابل الصيدلية والمتجر والمصروفات'
                : 'Clinic vs Pharmacy/Store Revenue & Expenses'
            }
            subtitle={
              lang === 'ar'
                ? 'احتساب فعلي من الفواتير وسندات المصروفات المرحّلة'
                : 'Calculated live from posted invoices & operating expenses'
            }
            type="bar"
            data={financialSeriesData}
            xKey="date"
            series={[
              {
                dataKey: 'clinicYER',
                name: lang === 'ar' ? 'إيرادات العيادة' : 'Clinic Revenue',
                color: '#1B4965',
              },
              {
                dataKey: 'pharmacyStoreYER',
                name: lang === 'ar' ? 'الصيدلية والمتجر' : 'Pharmacy & Store',
                color: '#6CBE45',
              },
              {
                dataKey: 'expensesYER',
                name: lang === 'ar' ? 'المصروفات' : 'Expenses',
                color: '#D4A843',
              },
            ]}
            valueFormatter={(val) => `${val.toLocaleString()} YER`}
            height={275}
          />
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title={lang === 'ar' ? 'توزيع الحجوزات حسب الأقسام الطبية' : 'Bookings by Department'}
            subtitle={
              lang === 'ar'
                ? `إجمالي طلبات المواعيد المسجلة: ${appointments.length}`
                : `Total tracked appointments: ${appointments.length}`
            }
            type="pie"
            data={bookingsChartData}
            pieNameKey="name"
            pieValueKey="bookings"
            height={275}
          />
        </div>
      </div>

      {/* Top Products Chart + Actionable Tasks & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <ChartCard
            title={lang === 'ar' ? 'أكثر المنتجات طلبًا وصرفًا' : 'Top Moving Store & POS Products'}
            subtitle={
              lang === 'ar'
                ? 'مجمع من طلبات المتجر وفواتير نقطة البيع POS'
                : 'Aggregated from Store orders & Pharmacy POS sales'
            }
            type="bar"
            data={topProductsChartData}
            xKey="name"
            series={[
              {
                dataKey: 'qty',
                name: lang === 'ar' ? 'الكمية المصروفة' : 'Units Sold',
                color: '#006464',
              },
            ]}
            height={250}
          />
        </div>

        {/* Tasks & Alerts needing follow-up */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden shadow-xs flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#D4A843]" />
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'المهام والتنبيهات التي تتطلب متابعة'
                  : 'Tasks & Alerts Requiring Action'}
              </h2>
            </div>
            <Link
              to="/admin/tasks"
              className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
            >
              {lang === 'ar' ? 'فتح مركز المهام' : 'All Tasks'}
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#334155] flex-1">
            {tasks.slice(0, 5).map((t) => (
              <div
                key={t.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#243449]"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        t.priority === 'high'
                          ? 'text-rose-600'
                          : t.priority === 'medium'
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    />
                    <Link
                      to={t.linkTo}
                      className={`text-xs font-semibold truncate hover:underline ${
                        t.status === 'done'
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {lang === 'ar' ? t.titleAr : t.titleEn}
                    </Link>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 ps-5">
                    {lang === 'ar' ? `الاستحقاق: ${t.dueAt}` : `Due: ${t.dueAt}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTasks((prev) =>
                      prev.map((item) =>
                        item.id === t.id
                          ? { ...item, status: item.status === 'done' ? 'open' : 'done' }
                          : item
                      )
                    )
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    t.status === 'done'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#334155]'
                  }`}
                >
                  {t.status === 'done'
                    ? lang === 'ar'
                      ? 'مكتملة'
                      : 'Done'
                    : lang === 'ar'
                    ? 'تحديد كمكتمل'
                    : 'Mark Done'}
                </button>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 bg-slate-50 dark:bg-[#0F172A] border-t border-slate-200 dark:border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">
              {lang === 'ar'
                ? `إجمالي المصروفات التشغيلية المسجلة: ${formatPrice(totalExpensesYER)}`
                : `Recorded Operating Expenses: ${formatPrice(totalExpensesYER)}`}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'البيانات متزامنة لحظيًا' : 'Synced across modules'}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Bookings & Recent Orders Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {hasPermission('manage_bookings') && (
          <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {lang === 'ar' ? 'أحدث طلبات المواعيد' : 'Recent Appointments'}
              </h2>
              <Link
                to="/admin/bookings"
                className="text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
              >
                {lang === 'ar' ? 'عرض الكل' : 'View all'}
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                  <tr>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'المرجع' : 'Ref'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'المراجع' : 'Patient'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'اليوم' : 'Date'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                  {appointments.slice(0, 5).map((app) => {
                    const st = APPOINTMENT_STATUS_LABELS[app.status];
                    return (
                      <tr key={app.referenceId} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                        <td
                          className="px-4 py-3 font-mono font-semibold text-[#1B4965] dark:text-[#97CDE9] tabular-nums"
                          dir="ltr"
                        >
                          {app.referenceId}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          {app.patientName}
                          {app.smsFollowUpRequired && (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 inline ms-1" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 tabular-nums">
                          {app.preferredDay}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium ${st.badgeClass}`}
                          >
                            {lang === 'ar' ? st.ar : st.en}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {hasPermission('manage_orders') && (
          <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {lang === 'ar' ? 'أحدث طلبات المتجر' : 'Recent Store Orders'}
              </h2>
              <Link
                to="/admin/orders"
                className="text-xs font-semibold text-[#006464] dark:text-[#6CBE45] hover:underline"
              >
                {lang === 'ar' ? 'عرض الكل' : 'View all'}
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                  <tr>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'رقم الطلب' : 'Order'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                    <th className="px-4 py-2.5 text-start font-semibold">{lang === 'ar' ? 'التنفيذ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                  {orders.slice(0, 5).map((ord) => {
                    const st = ORDER_STATUS_LABELS[ord.fulfillmentStatus];
                    return (
                      <tr key={ord.orderNumber} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                        <td
                          className="px-4 py-3 font-mono font-semibold text-[#006464] dark:text-[#6CBE45] tabular-nums"
                          dir="ltr"
                        >
                          {ord.orderNumber}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          {ord.customerName}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatPrice(ord.total)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium ${st.badgeClass}`}
                          >
                            {lang === 'ar' ? st.ar : st.en}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

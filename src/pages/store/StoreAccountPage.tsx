import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Award,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Truck,
  User,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LOYALTY_POINT_VALUE_YER, useClinic } from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { OrderFulfillmentStatus, OrderRecord } from '../../types/clinic';
import { GovernorateSelect } from '../../shared/components/forms';
import { SearchableSelect } from '../../components/ui/select';

type AccountTab = 'orders' | 'reminders' | 'wallet' | 'profile';

const ORDER_STEPS: { key: OrderFulfillmentStatus; labelAr: string; labelEn: string }[] = [
  { key: 'pending_review', labelAr: 'قيد المراجعة', labelEn: 'Pending Review' },
  { key: 'confirmed', labelAr: 'تم التأكيد', labelEn: 'Confirmed' },
  { key: 'preparing', labelAr: 'قيد التجهيز', labelEn: 'Preparing' },
  { key: 'ready_for_delivery', labelAr: 'جاهز للتوصيل', labelEn: 'Ready' },
  { key: 'delivered', labelAr: 'تم التسليم', labelEn: 'Delivered' },
];

export const StoreAccountPage: React.FC = () => {
  const { lang, products } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    customerProfile,
    updateCustomerProfile,
    clearCustomerProfile,
    loyaltyPoints,
    loyaltyHistory,
    walletBalanceYER,
    topUpWallet,
    medicationReminders,
    addMedicationReminder,
    toggleReminderActive,
    markReminderTakenToday,
    deleteMedicationReminder,
    allOrders,
    reorderFromOrder,
    formatPrice,
  } = useClinic();

  const initialTab = (searchParams.get('tab') as AccountTab) || 'orders';
  const [activeTab, setActiveTab] = useState<AccountTab>(
    ['orders', 'reminders', 'wallet', 'profile'].includes(initialTab) ? initialTab : 'orders'
  );

  const [orderSearch, setOrderSearch] = useState(searchParams.get('order') || '');
  const [reorderToast, setReorderToast] = useState<string | null>(null);

  // Reminder form
  const [remProductId, setRemProductId] = useState('');
  const [remName, setRemName] = useState('');
  const [remDosage, setRemDosage] = useState('');
  const [remTime1, setRemTime1] = useState('09:00');
  const [remTime2, setRemTime2] = useState('');

  // Profile form
  const [fullName, setFullName] = useState(customerProfile.fullName);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [governorate, setGovernorate] = useState(customerProfile.governorate || '');
  const [address, setAddress] = useState(customerProfile.address);
  const [email, setEmail] = useState(customerProfile.email || '');
  const [profileSaved, setProfileSaved] = useState(false);

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return allOrders;
    return allOrders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [allOrders, orderSearch]);

  const handleReorder = (order: OrderRecord) => {
    const added = reorderFromOrder(order);
    if (added > 0) {
      setReorderToast(
        lang === 'ar'
          ? `تمت إضافة منتجات الطلب (${order.orderNumber}) إلى السلة.`
          : `Added items from ${order.orderNumber} to cart.`
      );
      setTimeout(() => {
        setReorderToast(null);
        navigate('/store/cart');
      }, 900);
    }
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const pickedProduct = products.find((p) => p.id === remProductId);
    const finalName = remName.trim() || pickedProduct?.name || '';
    if (!finalName) return;

    addMedicationReminder({
      medicationName: finalName,
      dosageNote:
        remDosage.trim() ||
        (lang === 'ar' ? 'حبة واحدة يومياً بعد الأكل' : 'Once daily after meal'),
      times: [remTime1, remTime2].filter(Boolean),
      productId: pickedProduct?.id,
    });
    setRemProductId('');
    setRemName('');
    setRemDosage('');
    setRemTime2('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      governorate,
      address: address.trim(),
      email: email.trim(),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const tabs: { id: AccountTab; labelAr: string; labelEn: string; icon: React.ComponentType<{ className?: string }>; badge?: string | number }[] = [
    {
      id: 'orders',
      labelAr: 'تتبع الطلبات',
      labelEn: 'Track Orders',
      icon: Truck,
      badge: allOrders.length,
    },
    {
      id: 'reminders',
      labelAr: 'منبه الأدوية',
      labelEn: 'Med Reminders',
      icon: BellRing,
      badge: medicationReminders.filter((r) => r.active).length,
    },
    {
      id: 'wallet',
      labelAr: 'المحفظة ونقاط الولاء',
      labelEn: 'Wallet & Loyalty',
      icon: Wallet,
      badge: `${loyaltyPoints}`,
    },
    {
      id: 'profile',
      labelAr: 'حسابي وعنواني',
      labelEn: 'My Profile',
      icon: User,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: lang === 'ar' ? 'المتجر' : 'Store', to: '/store' },
          { label: lang === 'ar' ? 'حسابي والخدمات الذكية' : 'My Account & Smart Services' },
        ]}
      />

      {/* Top Account Summary Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#004E4E] via-[#006464] to-[#039D55] text-white p-6 sm:p-8 shadow-md border border-[#6CBE45]/35">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-[#6CBE45]/45 text-[#ACEC98] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'مزايا صيدلية نوديسك الذكية' : 'NODISC Smart Pharmacy Hub'}</span>
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">
              {customerProfile.fullName
                ? lang === 'ar'
                  ? `مرحباً، ${customerProfile.fullName}`
                  : `Welcome, ${customerProfile.fullName}`
                : lang === 'ar'
                ? 'حسابي وتتبع الطلبات والولاء'
                : 'My Account, Orders & Loyalty'}
            </h1>
            <p className="text-xs sm:text-sm text-[#ECF8F1]/90 max-w-2xl">
              {lang === 'ar'
                ? 'تتبع حالة طلباتك خطوة بخطوة، اضبط منبه جرعات الأدوية، واستفد من رصيد المحفظة ونقاط الولاء في طلباتك القادمة.'
                : 'Track orders step-by-step, schedule daily medication reminders, and redeem wallet credit & loyalty points.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-[#ACEC98] block">
                {lang === 'ar' ? 'نقاط الولاء' : 'Loyalty Points'}
              </span>
              <strong className="font-display font-bold text-xl text-white tabular-nums">
                {loyaltyPoints}{' '}
                <span className="text-xs font-medium text-[#ACEC98]">
                  {lang === 'ar' ? 'نقطة' : 'pts'}
                </span>
              </strong>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-[#ACEC98] block">
                {lang === 'ar' ? 'رصيد المحفظة' : 'Wallet Credit'}
              </span>
              <strong className="font-display font-bold text-xl text-white tabular-nums">
                {formatPrice(walletBalanceYER)}
              </strong>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-[#ACEC98] block">
                {lang === 'ar' ? 'منبهات نشطة' : 'Active Reminders'}
              </span>
              <strong className="font-display font-bold text-xl text-white tabular-nums">
                {medicationReminders.filter((r) => r.active).length}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`btn-interactive inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#006464] text-white border-[#6CBE45] shadow-sm'
                  : 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#CBD5E1] border-[#EAECF0] dark:border-[#2C3344] hover:border-[#6CBE45] hover:text-[#006464] dark:hover:text-[#ACEC98]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {reorderToast && (
        <div className="p-3.5 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/25 border border-[#6CBE45]/45 text-xs sm:text-sm font-semibold text-[#006464] dark:text-[#ACEC98] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{reorderToast}</span>
        </div>
      )}

      {/* Tab 1: Live Order Tracking */}
      {activeTab === 'orders' && (
        <section className="space-y-4">
          <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[#292933] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'تتبع الطلبات وإعادة الطلب السريع' : 'Live Order Tracking & Reorder'}
              </h2>
              <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                {lang === 'ar'
                  ? 'ابحث برقم الطلب (مثل ORD-...) أو رقم الهاتف لمتابعة حالة التجهيز والتوصيل'
                  : 'Search by Order Number or phone to inspect preparation & delivery steps'}
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#667085] dark:text-[#94A3B8] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder={lang === 'ar' ? 'رقم الطلب أو الهاتف...' : 'Order # or phone...'}
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-xs sm:text-sm focus:outline-none focus:border-[#006464] dark:focus:border-[#6CBE45]"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-10 text-center space-y-3">
              <PackageCheck className="w-10 h-10 text-[#94A3B8] mx-auto" />
              <p className="text-sm font-semibold text-[#292933] dark:text-[#F8FAFC]">
                {lang === 'ar' ? 'لا توجد طلبات مطابقة لبحثك' : 'No matching orders found'}
              </p>
              <Link
                to="/store"
                className="nodsec-btn-teal inline-flex px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                {lang === 'ar' ? 'تصفح المتجر' : 'Browse Store'}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isCancelled = order.fulfillmentStatus === 'cancelled';
                const currentStepIndex = ORDER_STEPS.findIndex(
                  (s) => s.key === order.fulfillmentStatus
                );
                return (
                  <article
                    key={order.orderNumber}
                    className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAECF0] dark:border-[#2C3344] pb-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-base text-[#006464] dark:text-[#ACEC98]"
                          >
                            {order.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              isCancelled
                                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60'
                                : order.fulfillmentStatus === 'delivered'
                                ? 'bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#039D55] dark:text-[#ACEC98] border border-[#6CBE45]/45'
                                : 'bg-[#ECF8F1] dark:bg-[#006464]/25 text-[#006464] dark:text-[#ACEC98] border border-[#6CBE45]/35'
                            }`}
                          >
                            {isCancelled
                              ? lang === 'ar'
                                ? 'ملغي'
                                : 'Cancelled'
                              : lang === 'ar'
                              ? ORDER_STEPS[Math.max(0, currentStepIndex)]?.labelAr
                              : ORDER_STEPS[Math.max(0, currentStepIndex)]?.labelEn}
                          </span>
                          {order.earnedPoints && order.earnedPoints > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#039D55] dark:text-[#ACEC98] border border-[#6CBE45]/40 text-[11px] font-bold">
                              +{order.earnedPoints} {lang === 'ar' ? 'نقطة' : 'pts'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                          {order.createdAt} · {order.customerName}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-end">
                          <span className="text-[11px] text-[#667085] dark:text-[#94A3B8] block">
                            {lang === 'ar' ? 'الإجمالي' : 'Total'}
                          </span>
                          <strong className="font-bold text-base text-[#292933] dark:text-[#F8FAFC] tabular-nums">
                            {formatPrice(order.total)}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="btn-interactive px-3.5 py-2 rounded-xl bg-[#ECF8F1] dark:bg-[#006464]/30 hover:bg-[#006464] text-[#006464] dark:text-[#ACEC98] hover:text-white border border-[#6CBE45]/45 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'إعادة الطلب' : 'Reorder'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Visual Progress Timeline */}
                    {!isCancelled && (
                      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                        {ORDER_STEPS.map((st, idx) => {
                          const done = idx <= currentStepIndex;
                          return (
                            <div key={st.key} className="space-y-1.5 text-center">
                              <div
                                className={`h-2 rounded-full transition-colors ${
                                  done
                                    ? 'bg-gradient-to-r from-[#006464] to-[#6CBE45]'
                                    : 'bg-[#EAECF0] dark:bg-[#2C3344]'
                                }`}
                              />
                              <span
                                className={`block text-[10px] sm:text-xs font-semibold leading-tight ${
                                  done ? 'text-[#006464] dark:text-[#ACEC98]' : 'text-[#667085] dark:text-[#94A3B8]'
                                }`}
                              >
                                {lang === 'ar' ? st.labelAr : st.labelEn}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Items Pill Summary */}
                    <div className="flex flex-wrap gap-2 text-xs text-[#475467] dark:text-[#CBD5E1] pt-1">
                      {order.items.map((it, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344]"
                        >
                          {it.name} × <strong>{it.quantity}</strong>
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Medication & Supplement Dose Reminders */}
      {activeTab === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display font-bold text-lg text-[#292933] dark:text-[#F8FAFC]">
              {lang === 'ar' ? 'جدول التنبيهات اليومية للأدوية' : 'Daily Medication Schedule'}
            </h2>

            {medicationReminders.length === 0 ? (
              <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-8 text-center text-sm text-[#667085] dark:text-[#94A3B8]">
                {lang === 'ar'
                  ? 'لا توجد منبهات أدوية حالياً. أضف أول دواء أو مكمل غذائي من النموذج.'
                  : 'No reminders yet. Add your first medication or supplement schedule.'}
              </div>
            ) : (
              medicationReminders.map((rem) => {
                const takenToday = rem.lastTakenDate === todayStr;
                return (
                  <div
                    key={rem.id}
                    className={`bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      rem.active ? '' : 'opacity-65'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                            takenToday
                              ? 'bg-[#E9F5E3] dark:bg-[#039D55]/30 text-[#039D55] dark:text-[#ACEC98]'
                              : 'bg-[#ECF8F1] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98]'
                          }`}
                        >
                          <BellRing className="w-4 h-4" />
                        </span>
                        <h3 className="font-display font-bold text-base text-[#292933] dark:text-[#F8FAFC]">
                          {rem.medicationName}
                        </h3>
                        {takenToday && (
                          <span className="px-2 py-0.5 rounded bg-[#E9F5E3] dark:bg-[#006464]/35 border border-[#6CBE45]/45 text-[#039D55] dark:text-[#ACEC98] text-[11px] font-bold">
                            {lang === 'ar' ? 'تم التناول اليوم' : 'Taken Today'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#475467] dark:text-[#CBD5E1]">{rem.dosageNote}</p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {rem.times.map((tm) => (
                          <span
                            key={tm}
                            dir="ltr"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECF8F1] dark:bg-[#006464]/30 border border-[#6CBE45]/35 text-xs font-mono font-bold text-[#006464] dark:text-[#ACEC98]"
                          >
                            <Clock className="w-3 h-3" />
                            {tm}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => markReminderTakenToday(rem.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          takenToday
                            ? 'bg-[#039D55] text-white border-[#039D55]'
                            : 'bg-white dark:bg-[#141720] border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#CBD5E1] hover:border-[#039D55] hover:text-[#039D55] dark:hover:text-[#ACEC98]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {takenToday
                            ? lang === 'ar'
                              ? 'مؤكد اليوم'
                              : 'Taken'
                            : lang === 'ar'
                            ? 'تم التناول'
                            : 'Mark Taken'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleReminderActive(rem.id)}
                        className="px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] text-xs font-semibold text-[#475467] dark:text-[#CBD5E1] hover:bg-[#F7F8FA] dark:hover:bg-[#141720] whitespace-nowrap"
                      >
                        {rem.active
                          ? lang === 'ar'
                            ? 'إيقاف مؤقت'
                            : 'Pause'
                          : lang === 'ar'
                          ? 'تفعيل'
                          : 'Resume'}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMedicationReminder(rem.id)}
                        aria-label={lang === 'ar' ? 'حذف المنبه' : 'Delete reminder'}
                        className="p-2 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] text-[#667085] dark:text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <aside className="lg:col-span-5 bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-5 sm:p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-[#292933] dark:text-[#F8FAFC]">
              {lang === 'ar' ? 'إضافة منبه دواء أو مكمل جديد' : 'Add Medication Reminder'}
            </h3>
            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'اختر من منتجات الصيدلية (اختياري)' : 'Pick from Store (Optional)'}
                </label>
                <SearchableSelect
                  variant="store"
                  ariaLabel={lang === 'ar' ? 'اختر من منتجات الصيدلية' : 'Pick from Store'}
                  size="sm"
                  value={remProductId}
                  onChange={(pid: string) => {
                    setRemProductId(pid);
                    const found = products.find((p) => p.id === pid);
                    if (found) setRemName(found.name);
                  }}
                  options={[
                    {
                      value: '',
                      label: lang === 'ar' ? '— أو اكتب اسم الدواء يدوياً أدناه —' : '— Or type name below —',
                    },
                    ...products.map((p) => ({
                      value: p.id,
                      label: p.name,
                      subtitle: p.unit,
                      keywords: [p.name, p.shortDesc, p.barcode || ''],
                    })),
                  ]}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'اسم الدواء أو المكمل' : 'Medication / Supplement Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={remName}
                  onChange={(e) => setRemName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: فيتامين د3 أو مسكن الأعصاب' : 'e.g. Vitamin D3'}
                  className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'تفاصيل الجرعة' : 'Dosage Instructions'}
                </label>
                <input
                  type="text"
                  value={remDosage}
                  onChange={(e) => setRemDosage(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: كبسولة بعد الغداء' : 'e.g. 1 capsule after lunch'}
                  className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                    {lang === 'ar' ? 'الوقت الأول' : 'Time 1'}
                  </label>
                  <input
                    type="time"
                    value={remTime1}
                    onChange={(e) => setRemTime1(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                    {lang === 'ar' ? 'وقت إضافي (اختياري)' : 'Time 2 (Optional)'}
                  </label>
                  <input
                    type="time"
                    value={remTime2}
                    onChange={(e) => setRemTime2(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="nodsec-btn-primary w-full py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'حفظ المنبه اليومي' : 'Save Reminder'}</span>
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Tab 3: Wallet & Loyalty Points */}
      {activeTab === 'wallet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-[#ECF8F1] dark:bg-[#006464]/35 border border-[#6CBE45]/40 text-[#006464] dark:text-[#ACEC98] inline-flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display font-bold text-base text-[#292933] dark:text-[#F8FAFC]">
                      {lang === 'ar' ? 'رصيد المحفظة الإلكتروني' : 'Store Wallet Balance'}
                    </h2>
                    <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                      {lang === 'ar' ? 'قابل للاستخدام المباشر عند الدفع' : 'Usable at checkout'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F8FA] dark:bg-[#141720] border border-[#EAECF0] dark:border-[#2C3344] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475467] dark:text-[#CBD5E1]">
                  {lang === 'ar' ? 'الرصيد المتاح' : 'Available Balance'}
                </span>
                <strong className="font-display font-bold text-2xl text-[#006464] dark:text-[#ACEC98] tabular-nums">
                  {formatPrice(walletBalanceYER)}
                </strong>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => topUpWallet(5000)}
                  className="nodsec-btn-teal flex-1 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap"
                >
                  {lang === 'ar' ? '+ شحن رصيد تجريبي (5,000 ر.ي)' : '+ Add Demo Credit (5,000 YER)'}
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/35 border border-[#6CBE45]/45 text-[#039D55] dark:text-[#ACEC98] inline-flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-base text-[#292933] dark:text-[#F8FAFC]">
                    {lang === 'ar' ? 'نقاط الولاء والمكافآت' : 'Loyalty Rewards'}
                  </h2>
                  <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                    {lang === 'ar'
                      ? `كل نقطة = ${LOYALTY_POINT_VALUE_YER} ر.ي خصم عند الدفع`
                      : `1 Point = ${LOYALTY_POINT_VALUE_YER} YER discount`}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#E9F5E3]/75 dark:bg-[#006464]/25 border border-[#6CBE45]/45 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#006464] dark:text-[#ACEC98] block">
                    {lang === 'ar' ? 'إجمالي النقاط' : 'Total Points'}
                  </span>
                  <span className="text-[11px] text-[#039D55] dark:text-[#CBD5E1]">
                    {lang === 'ar'
                      ? `تساوي خصم ${formatPrice(loyaltyPoints * LOYALTY_POINT_VALUE_YER)}`
                      : `Worth ${formatPrice(loyaltyPoints * LOYALTY_POINT_VALUE_YER)}`}
                  </span>
                </div>
                <strong className="font-display font-bold text-2xl text-[#039D55] dark:text-[#ACEC98] tabular-nums">
                  {loyaltyPoints}
                </strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-[#292933] dark:text-[#F8FAFC] border-b border-[#EAECF0] dark:border-[#2C3344] pb-3">
              {lang === 'ar' ? 'سجل حركات نقاط الولاء' : 'Loyalty Points Ledger'}
            </h3>
            <ul className="divide-y divide-[#EAECF0] dark:divide-[#2C3344] text-sm">
              {loyaltyHistory.map((entry) => (
                <li key={entry.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#292933] dark:text-[#F8FAFC] text-xs sm:text-sm">
                      {lang === 'ar' ? entry.descriptionAr : entry.descriptionEn}
                    </p>
                    <span className="text-[11px] text-[#667085] dark:text-[#94A3B8]">{entry.timestamp}</span>
                  </div>
                  <span
                    dir="ltr"
                    className={`font-mono font-bold text-sm shrink-0 tabular-nums ${
                      entry.points >= 0
                        ? 'text-[#039D55] dark:text-[#ACEC98]'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {entry.points > 0 ? `+${entry.points}` : entry.points} pts
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 4: Customer Profile & Saved Delivery Info */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-[#1B202C] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] p-6 sm:p-8 max-w-2xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-lg text-[#292933] dark:text-[#F8FAFC]">
              {lang === 'ar' ? 'بيانات الحساب وعنوان التوصيل المحفوظ' : 'Saved Account & Delivery Info'}
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
              {lang === 'ar'
                ? 'تُستخدم هذه البيانات للتعبئة التلقائية السريعة عند إتمام الطلب أو إرسال وصفة طبية.'
                : 'Used for fast auto-fill during checkout and prescription submissions.'}
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'ar' ? 'الاسم الثلاثي' : 'Full name'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'رقم الجوال (+967)' : 'Phone (+967)'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+967 7XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <GovernorateSelect
                  variant="store"
                  label={lang === 'ar' ? 'المحافظة' : 'Governorate'}
                  value={governorate}
                  onChange={setGovernorate}
                  clearable
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                  {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292933] dark:text-[#CBD5E1] mb-1">
                {lang === 'ar' ? 'عنوان التوصيل التفصيلي' : 'Default Delivery Address'}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'مثال: صنعاء — شارع حدة — جولة الرويشان'
                    : 'e.g. Hadda St, Sana’a'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-white dark:bg-[#141720] text-[#292933] dark:text-[#F8FAFC] text-sm"
              />
            </div>

            {profileSaved && (
              <p className="text-xs font-semibold text-[#039D55] dark:text-[#ACEC98] bg-[#E9F5E3] dark:bg-[#006464]/30 border border-[#6CBE45]/45 rounded-lg px-3 py-2 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'تم حفظ بيانات الحساب بنجاح، وستظهر تلقائياً عند إتمام الطلب.'
                    : 'Profile saved and ready for fast checkout.'}
                </span>
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="nodsec-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm whitespace-nowrap"
              >
                {lang === 'ar' ? 'حفظ البيانات' : 'Save Profile'}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCustomerProfile();
                  setFullName('');
                  setPhone('');
                  setAddress('');
                  setEmail('');
                }}
                className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold whitespace-nowrap"
              >
                {lang === 'ar' ? 'مسح البيانات المحفوظة' : 'Clear Saved Data'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

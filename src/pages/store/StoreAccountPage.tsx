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
import { SearchableSelect } from '../../components/ui/select';

type AccountTab = 'orders' | 'reminders' | 'wallet' | 'profile';

const YEMEN_GOVERNORATES_AR = [
  'صنعاء',
  'عدن',
  'تعز',
  'إب',
  'الحديدة',
  'حضرموت',
  'ذمار',
  'عمران',
  'مأرب',
  'البيضاء',
];

const YEMEN_GOVERNORATES_EN = [
  'Sana’a',
  'Aden',
  'Taizz',
  'Ibb',
  'Al Hudaydah',
  'Hadhramaut',
  'Dhamar',
  'Amran',
  'Marib',
  'Al Bayda',
];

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
  const [governorate, setGovernorate] = useState(customerProfile.governorate || 'صنعاء');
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
      <section className="rounded-2xl bg-gradient-to-br from-[#062B35] via-[#093542] to-[#0F4C5C] text-white p-6 sm:p-8 shadow-md border border-sky-400/25">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-sky-300/30 text-[#7DD3FC] text-xs font-bold">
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
            <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
              {lang === 'ar'
                ? 'تتبع حالة طلباتك خطوة بخطوة، اضبط منبه جرعات الأدوية، واستفد من رصيد المحفظة ونقاط الولاء في طلباتك القادمة.'
                : 'Track orders step-by-step, schedule daily medication reminders, and redeem wallet credit & loyalty points.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-sky-200 block">
                {lang === 'ar' ? 'نقاط الولاء' : 'Loyalty Points'}
              </span>
              <strong className="font-display font-bold text-xl text-white tabular-nums">
                {loyaltyPoints}{' '}
                <span className="text-xs font-medium text-[#7DD3FC]">
                  {lang === 'ar' ? 'نقطة' : 'pts'}
                </span>
              </strong>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-sky-200 block">
                {lang === 'ar' ? 'رصيد المحفظة' : 'Wallet Credit'}
              </span>
              <strong className="font-display font-bold text-xl text-white tabular-nums">
                {formatPrice(walletBalanceYER)}
              </strong>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <span className="text-[11px] text-sky-200 block">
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
              className={`btn-interactive inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                active
                  ? 'bg-gradient-to-r from-[#0F4C5C] to-[#0284C7] text-white border-[#0284C7] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F4C5C]/40 hover:text-[#0F4C5C]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-sky-50 text-[#0F4C5C]'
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
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{reorderToast}</span>
        </div>
      )}

      {/* Tab 1: Live Order Tracking */}
      {activeTab === 'orders' && (
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900">
                {lang === 'ar' ? 'تتبع الطلبات وإعادة الطلب السريع' : 'Live Order Tracking & Reorder'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'ar'
                  ? 'ابحث برقم الطلب (مثل ORD-...) أو رقم الهاتف لمتابعة حالة التجهيز والتوصيل'
                  : 'Search by Order Number or phone to inspect preparation & delivery steps'}
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder={lang === 'ar' ? 'رقم الطلب أو الهاتف...' : 'Order # or phone...'}
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <PackageCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                {lang === 'ar' ? 'لا توجد طلبات مطابقة لبحثك' : 'No matching orders found'}
              </p>
              <Link
                to="/store"
                className="inline-flex px-5 py-2.5 rounded-xl bg-[#0F4C5C] text-white text-xs font-bold"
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
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-base text-[#0F4C5C]"
                          >
                            {order.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              isCancelled
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : order.fulfillmentStatus === 'delivered'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-sky-50 text-[#0F4C5C] border border-sky-200'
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
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                              +{order.earnedPoints} {lang === 'ar' ? 'نقطة' : 'pts'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {order.createdAt} · {order.customerName}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-end">
                          <span className="text-[11px] text-slate-500 block">
                            {lang === 'ar' ? 'الإجمالي' : 'Total'}
                          </span>
                          <strong className="font-bold text-base text-slate-900 tabular-nums">
                            {formatPrice(order.total)}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="btn-interactive px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-[#0F4C5C] text-[#0F4C5C] hover:text-white border border-sky-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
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
                                    ? 'bg-gradient-to-r from-[#0F4C5C] to-[#0284C7]'
                                    : 'bg-slate-200 dark:bg-slate-800'
                                }`}
                              />
                              <span
                                className={`block text-[10px] sm:text-xs font-semibold leading-tight ${
                                  done ? 'text-[#0F4C5C]' : 'text-slate-400'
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
                    <div className="flex flex-wrap gap-2 text-xs text-slate-600 pt-1">
                      {order.items.map((it, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200"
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
            <h2 className="font-display font-bold text-lg text-slate-900">
              {lang === 'ar' ? 'جدول التنبيهات اليومية للأدوية' : 'Daily Medication Schedule'}
            </h2>

            {medicationReminders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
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
                    className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      rem.active ? 'border-slate-200' : 'border-slate-200 opacity-65'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                            takenToday
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-sky-50 text-[#0F4C5C]'
                          }`}
                        >
                          <BellRing className="w-4 h-4" />
                        </span>
                        <h3 className="font-display font-bold text-base text-slate-900">
                          {rem.medicationName}
                        </h3>
                        {takenToday && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                            {lang === 'ar' ? 'تم التناول اليوم' : 'Taken Today'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{rem.dosageNote}</p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {rem.times.map((tm) => (
                          <span
                            key={tm}
                            dir="ltr"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200/80 text-xs font-mono font-bold text-[#0F4C5C]"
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
                        className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors ${
                          takenToday
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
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
                        className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
                        className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-900">
              {lang === 'ar' ? 'إضافة منبه دواء أو مكمل جديد' : 'Add Medication Reminder'}
            </h3>
            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'اختر من منتجات الصيدلية (اختياري)' : 'Pick from Store (Optional)'}
                </label>
                <SearchableSelect
                  ariaLabel={lang === 'ar' ? 'اختر من منتجات الصيدلية' : 'Pick from Store'}
                  size="sm"
                  value={remProductId}
                  onChange={(pid) => {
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'اسم الدواء أو المكمل' : 'Medication / Supplement Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={remName}
                  onChange={(e) => setRemName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: فيتامين د3 أو مسكن الأعصاب' : 'e.g. Vitamin D3'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'تفاصيل الجرعة' : 'Dosage Instructions'}
                </label>
                <input
                  type="text"
                  value={remDosage}
                  onChange={(e) => setRemDosage(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: كبسولة بعد الغداء' : 'e.g. 1 capsule after lunch'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'الوقت الأول' : 'Time 1'}
                  </label>
                  <input
                    type="time"
                    value={remTime1}
                    onChange={(e) => setRemTime1(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'وقت إضافي (اختياري)' : 'Time 2 (Optional)'}
                  </label>
                  <input
                    type="time"
                    value={remTime2}
                    onChange={(e) => setRemTime2(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#0284C7] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"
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
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 text-[#0F4C5C] inline-flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display font-bold text-base text-slate-900">
                      {lang === 'ar' ? 'رصيد المحفظة الإلكتروني' : 'Store Wallet Balance'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {lang === 'ar' ? 'قابل للاستخدام المباشر عند الدفع' : 'Usable at checkout'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  {lang === 'ar' ? 'الرصيد المتاح' : 'Available Balance'}
                </span>
                <strong className="font-display font-bold text-2xl text-[#0F4C5C] tabular-nums">
                  {formatPrice(walletBalanceYER)}
                </strong>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => topUpWallet(5000)}
                  className="btn-interactive flex-1 px-4 py-2.5 rounded-xl bg-[#0F4C5C] hover:bg-[#093542] text-white text-xs font-bold"
                >
                  {lang === 'ar' ? '+ شحن رصيد تجريبي (5,000 ر.ي)' : '+ Add Demo Credit (5,000 YER)'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 inline-flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    {lang === 'ar' ? 'نقاط الولاء والمكافآت' : 'Loyalty Rewards'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'ar'
                      ? `كل نقطة = ${LOYALTY_POINT_VALUE_YER} ر.ي خصم عند الدفع`
                      : `1 Point = ${LOYALTY_POINT_VALUE_YER} YER discount`}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-emerald-800 block">
                    {lang === 'ar' ? 'إجمالي النقاط' : 'Total Points'}
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    {lang === 'ar'
                      ? `تساوي خصم ${formatPrice(loyaltyPoints * LOYALTY_POINT_VALUE_YER)}`
                      : `Worth ${formatPrice(loyaltyPoints * LOYALTY_POINT_VALUE_YER)}`}
                  </span>
                </div>
                <strong className="font-display font-bold text-2xl text-emerald-700 tabular-nums">
                  {loyaltyPoints}
                </strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              {lang === 'ar' ? 'سجل حركات نقاط الولاء' : 'Loyalty Points Ledger'}
            </h3>
            <ul className="divide-y divide-slate-100 text-sm">
              {loyaltyHistory.map((entry) => (
                <li key={entry.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-xs sm:text-sm">
                      {lang === 'ar' ? entry.descriptionAr : entry.descriptionEn}
                    </p>
                    <span className="text-[11px] text-slate-500">{entry.timestamp}</span>
                  </div>
                  <span
                    dir="ltr"
                    className={`font-mono font-bold text-sm shrink-0 tabular-nums ${
                      entry.points >= 0 ? 'text-emerald-700' : 'text-rose-700'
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
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-2xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-lg text-slate-900">
              {lang === 'ar' ? 'بيانات الحساب وعنوان التوصيل المحفوظ' : 'Saved Account & Delivery Info'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'ar'
                ? 'تُستخدم هذه البيانات للتعبئة التلقائية السريعة عند إتمام الطلب أو إرسال وصفة طبية.'
                : 'Used for fast auto-fill during checkout and prescription submissions.'}
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'ar' ? 'الاسم الثلاثي' : 'Full name'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'رقم الجوال (+967)' : 'Phone (+967)'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+967 7XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0F4C5C]" />
                    <span>{lang === 'ar' ? 'المحافظة' : 'Governorate'}</span>
                  </span>
                </label>
                <SearchableSelect
                  ariaLabel={lang === 'ar' ? 'المحافظة' : 'Governorate'}
                  clearable={false}
                  value={governorate}
                  onChange={setGovernorate}
                  options={(lang === 'ar' ? YEMEN_GOVERNORATES_AR : YEMEN_GOVERNORATES_EN).map((g) => ({
                    value: g,
                    label: g,
                  }))}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            {profileSaved && (
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 inline-flex items-center gap-1.5">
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
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#0284C7] text-white text-sm font-bold shadow-sm"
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
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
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

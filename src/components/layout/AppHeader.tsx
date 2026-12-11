import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  ExternalLink,
  Globe,
  Laptop,
  Menu,
  Moon,
  MoreHorizontal,
  Pill,
  Plus,
  Search,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { BranchRecord } from '../../types/adminErp';
import { PermissionKey, RoleId } from '../../types/clinic';
import { ROLE_META } from '../../utils/adminLabels';
import { CustomSelect, DropdownMenu, SelectOptionData } from '../ui/select';

export interface HeaderAlertCounts {
  pendingBookingsCount: number;
  expiryAlertCount: number;
  newRxCount: number;
  newOrdersCount: number;
  failedSmsCount: number;
  newInboxCount: number;
}

export interface AppHeaderProps {
  titleAr: string;
  titleEn: string;
  activeModuleLabelAr?: string;
  activeModuleLabelEn?: string;
  userName: string;
  userRoleId: RoleId;
  activeBranchId: string;
  onBranchChange: (branchId: string) => void;
  branches: BranchRecord[];
  hasPermission: (perm: PermissionKey) => boolean;
  alerts: HeaderAlertCounts;
  onOpenMobileSidebar: () => void;
  onOpenGlobalSearch: () => void;
  onLogout: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  titleAr,
  titleEn,
  activeModuleLabelAr,
  activeModuleLabelEn,
  userName,
  userRoleId,
  activeBranchId,
  onBranchChange,
  branches,
  hasPermission,
  alerts,
  onOpenMobileSidebar,
  onOpenGlobalSearch,
  onLogout,
}) => {
  const { lang, setLang } = useLanguage();
  const { preference, isDark, setTheme } = useTheme();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const totalNotifs =
    alerts.pendingBookingsCount +
    alerts.newOrdersCount +
    alerts.newRxCount +
    alerts.newInboxCount +
    alerts.failedSmsCount +
    alerts.expiryAlertCount;

  const branchOptions = useMemo<SelectOptionData[]>(
    () => [
      {
        value: 'all',
        label: lang === 'ar' ? 'كل الفروع' : 'All Branches',
      },
      ...branches.map((b) => ({
        value: b.id,
        label: lang === 'ar' ? b.nameAr : b.nameEn,
        subtitle: lang === 'ar' ? b.cityAr : b.cityEn,
      })),
    ],
    [branches, lang]
  );

  const roleLabel =
    lang === 'ar' ? ROLE_META[userRoleId]?.ar : ROLE_META[userRoleId]?.en;

  const quickOverflowItems = useMemo(() => {
    const items: {
      id: string;
      label: string;
      icon: React.ReactNode;
      onSelect: () => void;
    }[] = [];
    if (hasPermission('manage_bookings')) {
      items.push({
        id: 'quick-book',
        label: lang === 'ar' ? 'إدارة المواعيد' : 'Manage Bookings',
        icon: <Plus className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#97CDE9]" />,
        onSelect: () => navigate('/admin/bookings'),
      });
    }
    if (hasPermission('manage_pos')) {
      items.push({
        id: 'quick-pos',
        label: lang === 'ar' ? 'نقطة البيع POS' : 'Pharmacy POS',
        icon: <Pill className="w-3.5 h-3.5 text-[#006464] dark:text-[#6CBE45]" />,
        onSelect: () => navigate('/admin/pos'),
      });
    }
    return items;
  }, [hasPermission, lang, navigate]);

  return (
    <header className="sticky top-0 z-30 min-h-16 py-2 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-sm border-b border-slate-200 dark:border-[#334155] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
      {/* Start: Mobile Drawer Toggle + Page Heading */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          data-testid="mobile-sidebar-open"
          aria-label={lang === 'ar' ? 'فتح القائمة الجانبية' : 'Open navigation drawer'}
          className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#243449] shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
            {lang === 'ar' ? titleAr : titleEn}
          </h1>
          <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {activeModuleLabelAr || activeModuleLabelEn
              ? `${lang === 'ar' ? activeModuleLabelAr : activeModuleLabelEn} · ${roleLabel || ''}`
              : roleLabel}
          </p>
        </div>
      </div>

      {/* End: Controls & Utilities */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Global Search Trigger (Ctrl+K) */}
        <button
          type="button"
          onClick={onOpenGlobalSearch}
          className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] text-xs text-slate-600 dark:text-slate-300 hover:border-[#1B4965]/40 inline-flex items-center gap-2"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden md:inline">
            {lang === 'ar' ? 'بحث شامل...' : 'Global search...'}
          </span>
          <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] rounded">
            Ctrl+K
          </kbd>
        </button>

        {/* Branch Switcher (CustomSelect — Zero Native Select) */}
        <div className="hidden md:block w-[165px]">
          <CustomSelect
            value={activeBranchId}
            onChange={onBranchChange}
            options={branchOptions}
            size="sm"
            mobileBottomSheet={false}
            ariaLabel={lang === 'ar' ? 'تبديل الفرع النشط' : 'Active Branch'}
            triggerClassName="min-h-[36px] py-1 text-xs rounded-lg"
          />
        </div>

        {/* Role-Aware Quick Create (Desktop XL) + Responsive Overflow Menu (MD..LG) */}
        {hasPermission('manage_bookings') && (
          <Link
            to="/admin/bookings"
            title={lang === 'ar' ? 'إدارة المواعيد' : 'Bookings'}
            className="hidden xl:inline-flex min-h-[36px] items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F0F7FB] dark:bg-[#173C52] text-[#1B4965] dark:text-[#97CDE9] text-xs font-semibold hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'حجز' : 'Book'}</span>
          </Link>
        )}
        {hasPermission('manage_pos') && (
          <Link
            to="/admin/pos"
            title={lang === 'ar' ? 'نقطة البيع POS' : 'Pharmacy POS'}
            className="hidden xl:inline-flex min-h-[36px] items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ECF8F1] dark:bg-[#0F2922] text-[#006464] dark:text-[#6CBE45] text-xs font-semibold hover:opacity-90"
          >
            <Pill className="w-3.5 h-3.5" />
            <span>POS</span>
          </Link>
        )}
        {quickOverflowItems.length > 0 && (
          <div className="hidden sm:block xl:hidden">
            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label={lang === 'ar' ? 'اختصارات سريعة' : 'Quick actions'}
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#334155] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#243449]"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              }
              items={quickOverflowItems}
            />
          </div>
        )}

        {/* Notifications Center */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setAccountOpen(false);
            }}
            aria-label={lang === 'ar' ? 'مركز الإشعارات' : 'Notifications Center'}
            className="relative min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#334155] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#243449]"
          >
            <Bell className="w-4 h-4" />
            {totalNotifs > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[1.1rem] h-4 px-1 rounded-full bg-[#D4A843] text-[#0B1F2B] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalNotifs}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:end-0 sm:top-full sm:mt-2 sm:w-80 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] shadow-xl p-3 z-50 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#334155]">
                <span className="font-display font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'مركز التنبيهات التشغيلية' : 'Operational Alerts'}
                </span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label={lang === 'ar' ? 'إغلاق الإشعارات' : 'Close alerts'}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {alerts.pendingBookingsCount > 0 && hasPermission('manage_bookings') && (
                  <Link
                    to="/admin/bookings?status=pending_review"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] text-slate-700 dark:text-slate-200"
                  >
                    {lang === 'ar'
                      ? `${alerts.pendingBookingsCount} مواعيد بانتظار المراجعة`
                      : `${alerts.pendingBookingsCount} pending appointment requests`}
                  </Link>
                )}
                {alerts.expiryAlertCount > 0 && hasPermission('manage_inventory') && (
                  <Link
                    to="/admin/inventory?tab=batches"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/25 text-amber-900 dark:text-amber-200"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `${alerts.expiryAlertCount} دفعات دوائية منتهية أو قريبة الانتهاء`
                        : `${alerts.expiryAlertCount} expired / near-expiry batches`}
                    </span>
                  </Link>
                )}
                {alerts.newRxCount > 0 && hasPermission('manage_prescriptions') && (
                  <Link
                    to="/admin/prescriptions"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] text-slate-700 dark:text-slate-200"
                  >
                    {lang === 'ar'
                      ? `${alerts.newRxCount} وصفات طبية بانتظار المراجعة`
                      : `${alerts.newRxCount} prescriptions awaiting review`}
                  </Link>
                )}
                {alerts.newOrdersCount > 0 && hasPermission('manage_orders') && (
                  <Link
                    to="/admin/orders?status=pending_review"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] text-slate-700 dark:text-slate-200"
                  >
                    {lang === 'ar'
                      ? `${alerts.newOrdersCount} طلبات متجر جديدة`
                      : `${alerts.newOrdersCount} new store orders`}
                  </Link>
                )}
                {alerts.failedSmsCount > 0 && hasPermission('manage_bookings') && (
                  <Link
                    to="/admin/schedule-sms"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2 rounded-lg bg-rose-50 dark:bg-rose-900/25 text-rose-800 dark:text-rose-200"
                  >
                    {lang === 'ar'
                      ? `${alerts.failedSmsCount} رسائل SMS تعذر إرسالها`
                      : `${alerts.failedSmsCount} failed SMS deliveries`}
                  </Link>
                )}
                {alerts.newInboxCount > 0 && hasPermission('manage_inbox') && (
                  <Link
                    to="/admin/inbox?tab=messages"
                    onClick={() => setNotifOpen(false)}
                    className="block p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] text-slate-700 dark:text-slate-200"
                  >
                    {lang === 'ar'
                      ? `${alerts.newInboxCount} رسائل وتعليقات بانتظار المراجعة`
                      : `${alerts.newInboxCount} inbox messages & comments`}
                  </Link>
                )}
                {totalNotifs === 0 && (
                  <p className="text-slate-500 py-3 text-center">
                    {lang === 'ar' ? 'لا توجد تنبيهات معلقة' : 'No pending alerts'}
                  </p>
                )}
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-[#334155]">
                <Link
                  to="/admin/tasks"
                  onClick={() => setNotifOpen(false)}
                  className="block text-center font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                >
                  {lang === 'ar' ? 'فتح مركز المهام والتنبيهات ←' : 'Open Tasks & Alerts Center →'}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={() =>
            setTheme(preference === 'light' ? 'dark' : preference === 'dark' ? 'system' : 'light')
          }
          title={
            preference === 'system'
              ? lang === 'ar'
                ? 'الثيم: تلقائي حسب النظام'
                : 'Theme: System'
              : isDark
              ? lang === 'ar'
                ? 'الثيم: ليلي'
                : 'Theme: Dark'
              : lang === 'ar'
              ? 'الثيم: نهاري'
              : 'Theme: Light'
          }
          aria-label={lang === 'ar' ? 'تبديل الثيم' : 'Switch theme'}
          className="min-w-[36px] min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center justify-center gap-1"
        >
          {preference === 'system' ? (
            <Laptop className="w-3.5 h-3.5 text-[#5FA8D3]" />
          ) : isDark ? (
            <Sun className="w-3.5 h-3.5 text-[#D4A843]" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-[#1B4965]" />
          )}
          <span className="hidden xl:inline">
            {preference === 'system'
              ? lang === 'ar'
                ? 'النظام'
                : 'System'
              : isDark
              ? lang === 'ar'
                ? 'ليلي'
                : 'Dark'
              : lang === 'ar'
              ? 'نهاري'
              : 'Light'}
          </span>
        </button>

        {/* Language Switcher */}
        <button
          type="button"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>

        {/* Public Site Preview Link */}
        <Link
          to="/"
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{lang === 'ar' ? 'الموقع' : 'Site'}</span>
        </Link>

        {/* Account Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAccountOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-label={lang === 'ar' ? 'حساب المستخدم' : 'Account menu'}
            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#D4A843]" />
            <span className="hidden md:inline max-w-[110px] truncate">{userName}</span>
          </button>
          {accountOpen && (
            <div className="absolute end-0 top-full mt-2 w-64 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] rounded-xl shadow-xl p-3 z-50 space-y-2 text-xs">
              <div className="pb-2 border-b border-slate-100 dark:border-[#334155]">
                <p className="font-bold text-slate-900 dark:text-white">{userName}</p>
                <p className="text-[11px] text-[#1B4965] dark:text-[#D4A843] font-medium">
                  {roleLabel}
                </p>
              </div>
              <Link
                to="/admin/login"
                onClick={() => setAccountOpen(false)}
                className="block px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] font-medium"
              >
                {lang === 'ar' ? 'تبديل الدور التجريبي' : 'Switch Simulation Role'}
              </Link>
              {hasPermission('manage_users') && (
                <Link
                  to="/admin/users"
                  onClick={() => setAccountOpen(false)}
                  className="block px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#243449] font-medium"
                >
                  {lang === 'ar' ? 'إدارة الصلاحيات RBAC' : 'RBAC Matrix'}
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  onLogout();
                }}
                className="w-full text-start px-2.5 py-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 font-semibold"
              >
                {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

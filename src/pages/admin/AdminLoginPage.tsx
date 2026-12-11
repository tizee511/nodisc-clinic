import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  Globe,
  LogIn,
  Moon,
  Pill,
  ShieldCheck,
  Stethoscope,
  Sun,
  Truck,
} from 'lucide-react';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { ClinicLogoMark } from '../../components/ClinicLogoMark';
import { PERMISSION_LABELS, ROLE_META } from '../../utils/adminLabels';
import { RoleId } from '../../types/clinic';

const TOTAL_PERMISSIONS = Object.keys(PERMISSION_LABELS).length;

const DOMAIN_META: Record<
  'all' | 'executive' | 'medical' | 'pharmacy' | 'finance' | 'operations',
  {
    ar: string;
    en: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  all: {
    ar: 'جميع الأدوار',
    en: 'All Roles',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    icon: ShieldCheck,
  },
  executive: {
    ar: 'الإدارة العليا',
    en: 'Executive',
    badgeClass: 'bg-[#FBF8EE] text-[#9B7125] dark:bg-[#D4A843]/15 dark:text-[#E0C279]',
    icon: Building2,
  },
  medical: {
    ar: 'الوحدات الطبية والعيادات',
    en: 'Medical & Clinics',
    badgeClass: 'bg-[#F0F7FB] text-[#1B4965] dark:bg-[#173C52] dark:text-[#97CDE9]',
    icon: Stethoscope,
  },
  pharmacy: {
    ar: 'الصيدلية والمتجر والمخزون',
    en: 'Pharmacy, Store & Inventory',
    badgeClass: 'bg-[#ECF8F1] text-[#006464] dark:bg-[#0F2922] dark:text-[#6EE7B7]',
    icon: Pill,
  },
  finance: {
    ar: 'المالية والتدقيق',
    en: 'Finance & Audit',
    badgeClass: 'bg-sky-50 text-sky-800 dark:bg-sky-900/30 dark:text-sky-200',
    icon: Calculator,
  },
  operations: {
    ar: 'المحتوى والدعم والتوصيل',
    en: 'Content, Support & Delivery',
    badgeClass: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
    icon: Truck,
  },
};

export const AdminLoginPage: React.FC = () => {
  const { users, currentUser, loginAsRole, loginWithUser, permissionsMatrix } = useDataStore();
  const { lang, setLang, isRTL } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<RoleId>(
    currentUser?.roleId || 'super_admin'
  );
  const [domainFilter, setDomainFilter] = useState<
    'all' | 'executive' | 'medical' | 'pharmacy' | 'finance' | 'operations'
  >('all');

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const filteredUsers = useMemo(
    () =>
      users.filter((u) => {
        if (!u.active) return false;
        if (domainFilter === 'all') return true;
        return ROLE_META[u.roleId]?.domain === domainFilter;
      }),
    [users, domainFilter]
  );

  const handleEnterAdmin = (role: RoleId) => {
    loginAsRole(role);
    navigate('/admin');
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar */}
      <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="hover:opacity-90 min-w-0">
          <ClinicLogoMark />
        </Link>
        <div className="flex flex-wrap items-center gap-2 ms-auto">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Light Mode' : 'Dark Mode'}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-[#D4A843]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#1B4965]" />
            )}
            <span>{isDark ? (lang === 'ar' ? 'نهاري' : 'Light') : lang === 'ar' ? 'ليلي' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <Link
            to="/"
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#1E293B] text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:bg-slate-50 dark:hover:bg-[#243449] whitespace-nowrap"
          >
            {lang === 'ar' ? 'العودة للموقع العام' : 'Back to Public Site'}
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full mx-auto my-6 space-y-6">
        <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-[#334155] shadow-sm overflow-hidden">
          {/* Deep Navy Banner */}
          <div className="bg-[#0B1F2B] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4A843]">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'بوابة الدخول التجريبي ومحاكاة الصلاحيات (Frontend Session Simulation)'
                    : 'Role-Based Access Gateway (Frontend Prototype Simulation)'}
                </span>
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                {lang === 'ar'
                  ? 'لوحة الإدارة المتكاملة — نوديسك كلينك والصيدلية والمتجر'
                  : 'NODISC Integrated Clinic, Pharmacy & Store ERP'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                {lang === 'ar'
                  ? 'اختر أحد الأدوار الوظيفية الـ 13 أدناه لمحاكاة الجلسة الفعلية ومعاينة عزل الملفات الطبية (EMR)، ونقطة بيع الصيدلية، والمخزون FEFO، والمحاسبة المزدوجة في الوقت الفعلي.'
                  : 'Select one of the 13 clinical, pharmacy, warehouse, finance, or operations roles below to preview isolated EMR access, Pharmacy POS, FEFO inventory, and double-entry accounting.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleEnterAdmin(selectedRole)}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D4A843] hover:bg-[#BD9030] text-[#0B1F2B] text-sm font-bold transition-colors"
            >
              <span>
                {lang === 'ar'
                  ? `متابعة كـ ${ROLE_META[selectedRole].ar}`
                  : `Continue as ${ROLE_META[selectedRole].en}`}
              </span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-8 space-y-5">
            {/* Domain Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(DOMAIN_META) as (keyof typeof DOMAIN_META)[]).map((domainKey) => {
                const meta = DOMAIN_META[domainKey];
                const Icon = meta.icon;
                const active = domainFilter === domainKey;
                return (
                  <button
                    key={domainKey}
                    type="button"
                    onClick={() => setDomainFilter(domainKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                      active
                        ? 'bg-[#1B4965] text-white border-[#1B4965]'
                        : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155] hover:bg-slate-100 dark:hover:bg-[#243449]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? meta.ar : meta.en}</span>
                  </button>
                );
              })}
            </div>

            {/* 13 Roles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers.map((u) => {
                const meta = ROLE_META[u.roleId];
                const dMeta = DOMAIN_META[meta.domain];
                const isSelected = selectedRole === u.roleId;
                const enabledCount = Object.values(permissionsMatrix[u.roleId] || {}).filter(
                  Boolean
                ).length;

                return (
                  <div
                    key={u.id}
                    onClick={() => setSelectedRole(u.roleId)}
                    className={`cursor-pointer rounded-xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-all ${
                      isSelected
                        ? 'border-[#1B4965] dark:border-[#5FA8D3] bg-[#F0F7FB]/80 dark:bg-[#173C52]/50 shadow-sm'
                        : 'border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0F172A]/60 hover:border-slate-300 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${dMeta.badgeClass}`}
                          >
                            {lang === 'ar' ? dMeta.ar : dMeta.en}
                          </span>
                          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                            {lang === 'ar' ? meta.ar : meta.en}
                          </h2>
                        </div>
                        <span className="text-[11px] font-mono text-[#1B4965] dark:text-[#97CDE9] font-bold tabular-nums">
                          {enabledCount}/{TOTAL_PERMISSIONS}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {u.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {lang === 'ar' ? meta.descAr : meta.descEn}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        loginWithUser(u.id);
                        navigate('/admin');
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        isSelected
                          ? 'bg-[#1B4965] text-white hover:bg-[#143344]'
                          : 'bg-slate-100 dark:bg-[#243449] text-slate-800 dark:text-slate-100 hover:bg-[#1B4965] hover:text-white'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'دخول بهذا الدور' : 'Enter as Role'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-[#334155] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {lang === 'ar'
                  ? 'تنبيه أمني: الجلسات والبيانات محفوظة محليًا للمعاينة دون تمرير بيانات مرضى عبر التخزين العام، ويمكن ضبط الصلاحيات من شاشة المستخدمين.'
                  : 'Prototype Security Note: Sessions stay in memory with simulated RBAC; full permissions matrix can be edited by Super Admin.'}
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-400">
        {lang === 'ar'
          ? 'نظام إدارة نوديسك كلينك المتكامل — نموذج تفاعلي 2026'
          : 'NODISC Clinic Integrated Admin ERP — Interactive Prototype 2026'}
      </footer>
    </div>
  );
};

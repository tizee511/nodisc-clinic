import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Inbox, ShieldAlert, X } from 'lucide-react';
import { useDataStore } from '../../../context/DataStoreContext';
import { useLanguage } from '../../../context/LanguageContext';
import { PermissionKey } from '../../../types/clinic';

export const PageHeader: React.FC<{
  titleAr: string;
  titleEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  actions?: React.ReactNode;
}> = ({ titleAr, titleEn, subtitleAr, subtitleEn, actions }) => {
  const { lang } = useLanguage();
  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
      <div className="min-w-0 space-y-1">
        <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white truncate">
          {lang === 'ar' ? titleAr : titleEn}
        </h2>
        {(subtitleAr || subtitleEn) && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ar' ? subtitleAr : subtitleEn}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
};

export const FilterBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-3.5 sm:p-4 flex flex-wrap items-center gap-3 shadow-xs">
    {children}
  </div>
);

export const EmptyState: React.FC<{
  titleAr: string;
  titleEn: string;
  descAr?: string;
  descEn?: string;
  action?: React.ReactNode;
}> = ({ titleAr, titleEn, descAr, descEn, action }) => {
  const { lang } = useLanguage();
  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-8 sm:p-10 text-center space-y-3">
      <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
      <p className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white">
        {lang === 'ar' ? titleAr : titleEn}
      </p>
      {(descAr || descEn) && (
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {lang === 'ar' ? descAr : descEn}
        </p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24' }) => (
  <div className={`w-full rounded-xl bg-slate-200/70 dark:bg-[#334155]/60 animate-pulse ${className}`} />
);

export const ToastBanner: React.FC<{
  type?: 'success' | 'error' | 'info';
  message: string;
  onDismiss?: () => void;
}> = ({ type = 'success', message, onDismiss }) => {
  const styles =
    type === 'error'
      ? 'bg-rose-50 dark:bg-rose-900/25 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
      : type === 'info'
      ? 'bg-sky-50 dark:bg-sky-900/25 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200'
      : 'bg-emerald-50 dark:bg-emerald-900/25 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200';

  return (
    <div
      role="status"
      className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${styles}`}
    >
      <span className="flex items-center gap-2">
        {type === 'error' ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span>{message}</span>
      </span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ open, onClose, title, children, maxWidthClass = 'max-w-xl' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full ${maxWidthClass} bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] rounded-2xl shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col`}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between gap-3 shrink-0">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#243449]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

export const DetailsDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-950/55" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg bg-white dark:bg-[#1E293B] h-dvh border-s border-slate-200 dark:border-[#334155] shadow-2xl flex flex-col"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#243449]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 space-y-4">{children}</div>
      </aside>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, message, confirmLabel, danger = false }) => {
  const { lang } = useLanguage();
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {message}
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449]"
          >
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#1B4965] hover:bg-[#143344]'
            }`}
          >
            {confirmLabel || (lang === 'ar' ? 'تأكيد' : 'Confirm')}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-slate-950/55" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-md bg-white dark:bg-[#1E293B] rounded-t-2xl sm:rounded-2xl border-t sm:border border-slate-200 dark:border-[#334155] p-5 space-y-4 max-h-[82dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#334155]">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const PermissionGuard: React.FC<{
  permission: PermissionKey;
  children?: React.ReactNode;
  fallbackTitleAr?: string;
  fallbackTitleEn?: string;
}> = ({
  permission,
  children,
  fallbackTitleAr = 'لا تملك الصلاحية للوصول إلى هذه الشاشة أو القسم',
  fallbackTitleEn = 'You do not have permission to access this module',
}) => {
  const { hasPermission } = useDataStore();
  const { lang } = useLanguage();

  if (hasPermission(permission)) {
    return <>{children}</>;
  }

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-8 text-center space-y-3">
      <ShieldAlert className="w-8 h-8 text-amber-600 dark:text-[#D4A843] mx-auto" />
      <p className="font-display font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? fallbackTitleAr : fallbackTitleEn}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'ar'
          ? 'تم عزل هذه البيانات وفق مصفوفة الصلاحيات النشطة (RBAC).'
          : 'This resource is isolated according to your active RBAC role.'}
      </p>
      <div className="flex flex-wrap justify-center gap-2 pt-1">
        <Link
          to="/admin/login"
          className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold"
        >
          {lang === 'ar' ? 'تبديل الدور' : 'Switch Role'}
        </Link>
        <Link
          to="/admin"
          className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 text-xs font-semibold"
        >
          {lang === 'ar' ? 'لوحة المؤشرات' : 'Overview'}
        </Link>
      </div>
    </div>
  );
};

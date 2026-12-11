import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, FileUp, MessageSquare, Phone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const FloatingContactButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { lang, localizedConfig, t } = useLanguage();
  const isStoreRoute = pathname.startsWith('/store');

  if (!localizedConfig.features.showFloatingContactButton) return null;

  return (
    <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-5 end-3 sm:end-4 z-30">
      {open && (
        <div
          className="mb-3 w-72 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-11rem)] overflow-y-auto overscroll-contain bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] shadow-xl p-4 space-y-3"
          role="dialog"
          aria-label={lang === 'ar' ? 'خيارات التواصل السريع' : 'Quick Contact Options'}
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#334155] pb-2">
            <h3 className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">
              {isStoreRoute
                ? lang === 'ar'
                  ? 'خدمة عملاء المتجر والصيدلية'
                  : 'Store & Pharmacy Support'
                : lang === 'ar'
                ? 'التواصل السريع — نوديسك كلينك'
                : 'Quick Contact — NODISC Clinic'}
            </h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('common.cancel')}
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64748B] dark:text-[#CBD5E1] hover:text-[#1E293B] dark:hover:text-white hover:bg-[#F0F7FB] dark:hover:bg-[#243449]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <a
              href={`tel:${localizedConfig.contact.phones[0].value.replace(/\s+/g, '')}`}
              className="block p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#243449] hover:bg-[#F0F7FB] dark:hover:bg-[#143344] border border-[#E2E8F0] dark:border-[#334155] transition-colors"
            >
              <span className="text-[#64748B] dark:text-[#CBD5E1] block">
                {localizedConfig.contact.phones[0].label}
              </span>
              <span
                className="font-mono font-semibold text-[#1E293B] dark:text-[#F8FAFC] block mt-0.5 tabular-nums"
                dir="ltr"
              >
                {localizedConfig.contact.phones[0].value}
              </span>
            </a>

            {localizedConfig.contact.whatsappUrl ? (
              <a
                href={localizedConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-2.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 transition-colors"
              >
                <span className="text-emerald-900 dark:text-emerald-300 font-semibold block">
                  {lang === 'ar' ? 'محادثة واتساب المباشرة' : 'Direct Clinic WhatsApp'}
                </span>
                <span
                  className="font-mono font-semibold text-emerald-800 dark:text-emerald-200 block mt-0.5 tabular-nums"
                  dir="ltr"
                >
                  {localizedConfig.contact.whatsappDisplay}
                </span>
              </a>
            ) : (
              <div className="p-2.5 rounded-lg bg-[#F0F7FB] dark:bg-[#143344] border border-[#BCE0EF] dark:border-[#334155]">
                <span className="text-[#1B4965] dark:text-[#97CDE9] font-medium block">
                  {lang === 'ar' ? 'واتساب المركز' : 'Clinic WhatsApp'}
                </span>
                <span className="font-mono text-[#1E293B] dark:text-[#F8FAFC] block mt-0.5" dir="ltr">
                  {localizedConfig.contact.whatsappDisplay}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {isStoreRoute ? (
              <Link
                to="/store/prescription"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#006464] hover:bg-[#6CBE45] text-white text-xs font-bold transition-colors"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>{t('nav.prescriptionOrder')}</span>
              </Link>
            ) : (
              <Link
                to="/book"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-bold transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D4A843]" />
                <span>{t('nav.bookAppointment')}</span>
              </Link>
            )}
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#243449] hover:border-[#6CBE45] text-[#1E293B] dark:text-[#F8FAFC] text-xs font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{t('nav.contact')}</span>
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={lang === 'ar' ? 'التواصل السريع' : 'Quick Contact'}
        className={`h-12 px-4 rounded-full text-white shadow-lg inline-flex items-center gap-2 text-sm font-bold transition-colors ${
          isStoreRoute
            ? 'bg-[#006464] hover:bg-[#039D55] border border-[#6CBE45]/60'
            : 'bg-[#1B4965] hover:bg-[#143344] border border-[#D4A843]/45'
        }`}
      >
        <MessageSquare className={`w-4 h-4 ${isStoreRoute ? 'text-[#ACEC98]' : 'text-[#E0C279]'}`} />
        <span className="hidden sm:inline">{t('nav.contact')}</span>
      </button>
    </div>
  );
};

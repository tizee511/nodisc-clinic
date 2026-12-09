import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export const CareersPage: React.FC = () => {
  const { lang, t, localizedConfig } = useLanguage();
  const { addCareerApp } = useDataStore();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!localizedConfig.features.showCareersPage) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 dark:text-slate-400">
          {lang === 'ar' ? 'الصفحة مخفية من الإعدادات.' : 'Page hidden via configuration.'}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
      <Breadcrumbs items={[{ label: t('supportPages.careersTitle') }]} />
      <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
        {t('supportPages.careersTitle')}
      </h1>

      <div className="rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] px-4 py-3 flex items-start gap-2.5 text-xs text-[#1B4965] dark:text-[#CBD5E1]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#5FA8D3]" />
        <span>
          {lang === 'ar'
            ? 'نموذج تفاعلي محفوظ محليًا في هذه الجلسة حتى ربط بوابة التوظيف بالنظام الخلفي.'
            : 'Interactive prototype: career interest records are saved locally in this session.'}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          {t('supportPages.noOpenRoles')}
        </p>

        {localizedConfig.features.allowGeneralCareerInterest && (
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {t('supportPages.generalInterestTitle')}
            </h2>

            {submitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm">
                {lang === 'ar'
                  ? 'تم تسجيل اهتمامك الوظيفي العام بنجاح ومراجعته من قبل إدارة المركز عند توفر شواغر.'
                  : 'Your general career interest has been recorded for review by clinic administration.'}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (name.trim() && specialty.trim()) {
                    addCareerApp({ name: name.trim(), specialty: specialty.trim(), phone: phone.trim() });
                    setSubmitted(true);
                  }
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder={t('booking.fields.patientName')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'التخصص الطبي / الإداري' : 'Specialty / Role'}
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="tel"
                  dir="ltr"
                  placeholder={t('booking.fields.phone')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
                >
                  {t('common.submit')}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

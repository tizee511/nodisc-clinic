import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export const SurveyPage: React.FC = () => {
  const { lang, t, localizedConfig } = useLanguage();
  const { addSurvey } = useDataStore();
  const [clarity, setClarity] = useState(5);
  const [ease, setEase] = useState(5);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);

  if (!localizedConfig.features.showSurveyPage) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
      <Breadcrumbs items={[{ label: t('supportPages.surveyTitle') }]} />
      <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
        {t('supportPages.surveyTitle')}
      </h1>

      <div className="rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] px-4 py-3 flex items-start gap-2.5 text-xs text-[#1B4965] dark:text-[#CBD5E1]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#5FA8D3]" />
        <span>
          {lang === 'ar'
            ? 'استبيان تفاعلي محفوظ محليًا في متصفحك لقياس تجربة الاستخدام.'
            : 'Interactive survey saved locally in your browser session.'}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        {done ? (
          <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm">
            {t('supportPages.surveySuccess')}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSurvey({ clarityRating: clarity, easeRating: ease, note: note.trim() });
              setDone(true);
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {lang === 'ar'
                  ? '1. مدى وضوح المعلومات والأقسام في الموقع (من 1 إلى 5)'
                  : '1. Clarity of information and departments (1 to 5)'}
              </label>
              <select
                value={clarity}
                onChange={(e) => setClarity(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} / 5
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {lang === 'ar'
                  ? '2. سهولة الوصول إلى طلب الموعد والمتجر (من 1 إلى 5)'
                  : '2. Ease of reaching Appointment Booking and Pharmacy Store (1 to 5)'}
              </label>
              <select
                value={ease}
                onChange={(e) => setEase(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} / 5
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {lang === 'ar' ? 'ملاحظات إضافية للتحسين' : 'Additional improvement notes'}
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
            >
              {t('common.submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

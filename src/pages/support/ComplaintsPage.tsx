import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export const ComplaintsPage: React.FC = () => {
  const { lang, t, tArray } = useLanguage();
  const { addSupportMessage } = useDataStore();
  const types = tArray('supportPages.complaintTypes');
  const [msgType, setMsgType] = useState(types[0] || 'Complaint');
  const [text, setText] = useState('');
  const [contact, setContact] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmitAt < 2000) return;
    setErrorMsg('');
    if (text.trim().length < 5 || contact.trim().length < 5) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى كتابة نص الرسالة ووسيلة المتابعة.'
          : 'Please enter details and contact information.'
      );
      return;
    }
    setLastSubmitAt(now);
    const id = addSupportMessage({
      type:
        msgType.includes('اقتراح') || msgType.toLowerCase().includes('suggest')
          ? 'suggestion'
          : 'complaint',
      typeLabel: msgType,
      senderName: lang === 'ar' ? 'مراجع عبر بوابة الشكاوى' : 'Portal Feedback',
      contactInfo: contact.trim(),
      message: text.trim(),
    });
    setSubmittedRef(id);
    setText('');
    setContact('');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
      <Breadcrumbs items={[{ label: t('supportPages.complaintsTitle') }]} />
      <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
        {t('supportPages.complaintsTitle')}
      </h1>

      <div className="rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] px-4 py-3 flex items-start gap-2.5 text-xs text-[#1B4965] dark:text-[#CBD5E1]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#5FA8D3]" />
        <span>
          {lang === 'ar'
            ? 'نموذج تفاعلي محفوظ محليًا في جلسة المتصفح لأغراض المعاينة والتوثيق التجريبي.'
            : 'Interactive prototype: feedback entries are persisted in your browser session.'}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        {submittedRef && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm space-y-1">
            <p className="font-semibold">{t('supportPages.complaintSuccess')}</p>
            <p className="text-xs">
              {t('booking.result.referenceLabel')}:{' '}
              <strong className="font-mono" dir="ltr">
                {submittedRef}
              </strong>
            </p>
          </div>
        )}
        {errorMsg && (
          <p className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="cmp-type"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {t('supportPages.complaintType')}
            </label>
            <select
              id="cmp-type"
              value={msgType}
              onChange={(e) => setMsgType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {types.map((tp) => (
                <option key={tp} value={tp}>
                  {tp}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cmp-body"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {lang === 'ar' ? 'نص الشكوى أو المقترح' : 'Message Details'} *
            </label>
            <textarea
              id="cmp-body"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="cmp-contact"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {lang === 'ar' ? 'بيانات المتابعة (الهاتف أو البريد)' : 'Follow-up Contact (Phone or Email)'} *
            </label>
            <input
              id="cmp-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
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
      </div>
    </div>
  );
};

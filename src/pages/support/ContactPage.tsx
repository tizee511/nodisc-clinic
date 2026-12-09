import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { ClinicLocationMap } from '../../components/ClinicLocationMap';

export const ContactPage: React.FC = () => {
  const { lang, isRTL, t, localizedConfig, departments } = useLanguage();
  const { addSupportMessage } = useDataStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentRef, setSentRef] = useState<string | null>(null);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmitAt < 2000) return;
    setErrorMsg('');
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 7 || message.trim().length < 5) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى استكمال الاسم ورقم الهاتف ونص الاستفسار.'
          : 'Please complete your name, phone number, and inquiry message.'
      );
      return;
    }
    setLastSubmitAt(now);
    const id = addSupportMessage({
      type: 'inquiry',
      typeLabel: lang === 'ar' ? 'استفسار' : 'Inquiry',
      senderName: name.trim(),
      contactInfo: phone.trim(),
      message: message.trim(),
    });
    setSentRef(id);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: t('supportPages.contactTitle') }]} />
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            {t('supportPages.contactTitle')}
          </h1>
        </div>

        <Link
          to="/locations"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#F0F7FB] dark:bg-[#143344]/70 border border-[#BCE0EF] dark:border-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] hover:border-[#5FA8D3] text-xs font-bold transition-colors"
        >
          <span>{lang === 'ar' ? 'استعراض جميع الفروع والمواعيد' : 'View All Branches & Hours'}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Info Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {t('home.locationHeading')}
            </h2>
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] mt-0.5 shrink-0" />
                <span>{localizedConfig.contact.address}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] mt-0.5 shrink-0" />
                <span>
                  {localizedConfig.contact.workingDays} ·{' '}
                  {localizedConfig.contact.workingPeriods.map((p) => p.time).join(' / ')}
                </span>
              </p>
              <div className="space-y-1.5 pt-1">
                {localizedConfig.contact.phones.map((ph, i) => (
                  <p key={i} className="flex items-center gap-2.5 flex-wrap">
                    <Phone className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                    <span>{ph.label}: </span>
                    <a
                      href={`tel:${ph.value.replace(/\s+/g, '')}`}
                      className="font-mono font-semibold text-slate-900 dark:text-white hover:text-[#1B4965] dark:hover:text-[#97CDE9] tabular-nums"
                      dir="ltr"
                    >
                      {ph.value}
                    </a>
                  </p>
                ))}
                <p className="flex items-center gap-2.5 flex-wrap">
                  <Mail className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
                  <span>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}: </span>
                  <a
                    href={`mailto:${localizedConfig.contact.email}`}
                    className="font-mono font-semibold text-slate-900 dark:text-white hover:text-[#1B4965] dark:hover:text-[#97CDE9]"
                    dir="ltr"
                  >
                    {localizedConfig.contact.email}
                  </a>
                </p>
              </div>
              <p className="text-xs text-[#1B4965] dark:text-[#5FA8D3] pt-1">
                {localizedConfig.contact.directionsNote}
              </p>
              {(localizedConfig.contact.whatsappUrl || localizedConfig.contact.socialLinks) && (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {localizedConfig.contact.whatsappUrl && (
                    <a
                      href={localizedConfig.contact.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'واتساب المباشر' : 'WhatsApp Chat'}</span>
                    </a>
                  )}
                  {localizedConfig.contact.socialLinks?.facebook && (
                    <a
                      href={localizedConfig.contact.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                    >
                      <span>Facebook</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {localizedConfig.contact.socialLinks?.instagram && (
                    <a
                      href={localizedConfig.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                    >
                      <span>Instagram</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {localizedConfig.contact.socialLinks?.youtube && (
                    <a
                      href={localizedConfig.contact.socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {t('footer.departmentsTitle')}
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {departments.map((d) => (
                <li
                  key={d.id}
                  className="pb-2 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0"
                >
                  <strong className="text-slate-900 dark:text-white block">
                    {lang === 'ar' ? d.nameAr : d.nameEn}
                  </strong>
                  <span>{d.contactNote}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              {t('supportPages.inquiryFormTitle')}
            </h2>
            <div className="rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#1B4965] dark:text-[#CBD5E1]">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#5FA8D3]" />
              <span>
                {lang === 'ar'
                  ? 'ملاحظة: هذا النموذج التجريبي يحفظ رسالتك محليًا في المتصفح ويمكن استعراضها في لوحة الإدارة؛ للتواصل العاجل يُرجى الاتصال أو واتساب المباشر.'
                  : 'Note: This interactive prototype stores inquiries locally in your browser session. For urgent inquiries, please call or use WhatsApp directly.'}
              </span>
            </div>
          </div>

          {sentRef && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>
                {t('supportPages.inquirySuccess')}: <strong className="font-mono" dir="ltr">{sentRef}</strong>
              </span>
            </div>
          )}

          {errorMsg && (
            <p className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              {errorMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cnt-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t('booking.fields.patientName')} *
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="cnt-phone"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t('booking.fields.phone')} *
                </label>
                <input
                  id="cnt-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="cnt-msg"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                {lang === 'ar' ? 'نص الاستفسار' : 'Inquiry Message'} *
              </label>
              <textarea
                id="cnt-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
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

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9]">
            <Link to="/complaints" className="hover:underline">{t('nav.complaints')}</Link>
            {localizedConfig.features.showCareersPage && (
              <Link to="/careers" className="hover:underline">{t('nav.careers')}</Link>
            )}
            {localizedConfig.features.showSurveyPage && (
              <Link to="/survey" className="hover:underline">{t('nav.survey')}</Link>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Clinic Location Map */}
      <ClinicLocationMap />
    </div>
  );
};

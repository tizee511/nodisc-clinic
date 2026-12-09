import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { useDataStore } from '../context/DataStoreContext';
import { specializationsData } from '../data/specializations';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ClinicLocationMap } from '../components/ClinicLocationMap';

export const ContactPage: React.FC = () => {
  const { lang, isRTL, t, localizedConfig, departments } = useLanguage();
  const { addSupportMessage } = useDataStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentRef, setSentRef] = useState<string | null>(null);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 7 || message.trim().length < 5) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى استكمال الاسم ورقم الهاتف ونص الاستفسار.'
          : 'Please complete your name, phone number, and inquiry message.'
      );
      return;
    }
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
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            {t('supportPages.inquiryFormTitle')}
          </h2>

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

export const ComplaintsPage: React.FC = () => {
  const { lang, t, tArray } = useLanguage();
  const { addSupportMessage } = useDataStore();
  const types = tArray('supportPages.complaintTypes');
  const [msgType, setMsgType] = useState(types[0] || 'Complaint');
  const [text, setText] = useState('');
  const [contact, setContact] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (text.trim().length < 5 || contact.trim().length < 5) {
      setErrorMsg(
        lang === 'ar' ? 'يرجى كتابة نص الرسالة ووسيلة المتابعة.' : 'Please enter details and contact information.'
      );
      return;
    }
    const id = addSupportMessage({
      type: msgType.includes('اقتراح') || msgType.toLowerCase().includes('suggest') ? 'suggestion' : 'complaint',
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

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        {submittedRef && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm space-y-1">
            <p className="font-semibold">{t('supportPages.complaintSuccess')}</p>
            <p className="text-xs">
              {t('booking.result.referenceLabel')}: <strong className="font-mono" dir="ltr">{submittedRef}</strong>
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
                <option key={tp} value={tp}>{tp}</option>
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
                  <option key={v} value={v}>{v} / 5</option>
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
                  <option key={v} value={v}>{v} / 5</option>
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

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('q') || '';
  const [query, setQuery] = useState(initial);
  const { lang, t, departments, doctors, services, library, news, stories, campaigns, products } =
    useLanguage();
  const { formatPrice } = useClinic();

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: { id: string; type: string; title: string; desc: string; to: string }[] = [];

    departments.forEach((d) => {
      if (d.nameAr.toLowerCase().includes(q) || d.nameEn.toLowerCase().includes(q) || d.shortDesc.toLowerCase().includes(q)) {
        list.push({
          id: `d-${d.id}`,
          type: lang === 'ar' ? 'قسم' : 'Department',
          title: lang === 'ar' ? d.nameAr : d.nameEn,
          desc: d.shortDesc,
          to: `/departments/${d.slug}`,
        });
      }
    });

    specializationsData.forEach((sp) => {
      if (
        sp.ar.title.toLowerCase().includes(q) ||
        sp.en.title.toLowerCase().includes(q) ||
        sp.ar.shortDescription.toLowerCase().includes(q) ||
        sp.en.shortDescription.toLowerCase().includes(q)
      ) {
        list.push({
          id: `sp-${sp.id}`,
          type: lang === 'ar' ? 'تخصص دقيق' : 'Subspecialty',
          title: lang === 'ar' ? sp.ar.title : sp.en.title,
          desc: lang === 'ar' ? sp.ar.shortDescription : sp.en.shortDescription,
          to: `/specializations?spec=${sp.slug}`,
        });
      }
    });

    doctors.forEach((d) => {
      if (d.nameAr.toLowerCase().includes(q) || d.nameEn.toLowerCase().includes(q) || d.bio.toLowerCase().includes(q)) {
        list.push({
          id: `doc-${d.id}`,
          type: lang === 'ar' ? 'طبيب' : 'Physician',
          title: lang === 'ar' ? d.nameAr : d.nameEn,
          desc: d.roleTitle,
          to: `/doctors/${d.slug}`,
        });
      }
    });

    services.forEach((s) => {
      if (s.title.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q)) {
        list.push({
          id: `srv-${s.id}`,
          type: lang === 'ar' ? 'خدمة' : 'Service',
          title: s.title,
          desc: s.shortDesc,
          to: `/services/${s.slug}`,
        });
      }
    });

    library.forEach((l) => {
      if (
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.tags?.some((tag) => tag.toLowerCase().includes(q))
      ) {
        list.push({
          id: `lib-${l.id}`,
          type: l.typeLabel,
          title: l.title,
          desc: l.summary,
          to: `/library/${l.slug}`,
        });
      }
    });

    campaigns.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.serviceSummary.toLowerCase().includes(q)) {
        list.push({
          id: `cmp-${c.id}`,
          type: lang === 'ar' ? 'حملة طبية' : 'Campaign',
          title: c.title,
          desc: c.serviceSummary,
          to: `/campaigns/${c.slug}`,
        });
      }
    });

    news.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q)) {
        list.push({
          id: `nws-${n.id}`,
          type: lang === 'ar' ? 'خبر' : 'News',
          title: n.title,
          desc: n.summary,
          to: `/news/${n.slug}`,
        });
      }
    });

    stories.forEach((st) => {
      if (st.title.toLowerCase().includes(q) || st.summary.toLowerCase().includes(q)) {
        list.push({
          id: `st-${st.id}`,
          type: lang === 'ar' ? 'قصة نجاح' : 'Success Story',
          title: st.title,
          desc: st.summary,
          to: `/stories/${st.slug}`,
        });
      }
    });

    products.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.shortDesc.toLowerCase().includes(q)) {
        list.push({
          id: `prd-${p.id}`,
          type: lang === 'ar' ? 'منتج متجر' : 'Store Product',
          title: p.name,
          desc: `${formatPrice(p.priceYER)} · ${p.shortDesc}`,
          to: `/store/product/${p.slug}`,
        });
      }
    });

    return list;
  }, [query, departments, doctors, services, library, campaigns, news, stories, products, lang, formatPrice]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: t('nav.search') }]} />
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">
          {t('nav.search')}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchParams(query.trim() ? { q: query.trim() } : {});
        }}
        className="relative"
      >
        <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-4" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('common.searchPlaceholder')}
          className="w-full ps-12 pe-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm sm:text-base text-slate-900 dark:text-white"
        />
      </form>

      {!query.trim() ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('common.searchPlaceholder')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {departments.map((d) => (
              <Link
                key={d.id}
                to={`/departments/${d.slug}`}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#F0F7FB] dark:hover:bg-[#143344] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
              >
                {lang === 'ar' ? d.nameAr : d.nameEn}
              </Link>
            ))}
            <Link
              to="/specializations"
              className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold hover:bg-[#143344] transition-colors"
            >
              {lang === 'ar' ? 'التخصصات الـ 13' : '13 Subspecialties'}
            </Link>
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t('common.noResults')}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.tryAgain')}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {departments.map((d) => (
              <Link
                key={d.id}
                to={`/departments/${d.slug}`}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#5FA8D3]"
              >
                {lang === 'ar' ? d.nameAr : d.nameEn}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {lang === 'ar' ? `عدد النتائج: ${results.length}` : `Results found: ${results.length}`}
          </p>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {results.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="block p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <span className="text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                  {item.type}
                </span>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

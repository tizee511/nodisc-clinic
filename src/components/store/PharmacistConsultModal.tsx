import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Send, Stethoscope, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useClinic } from '../../context/ClinicContext';

interface PharmacistConsultModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
  productBarcode?: string;
}

export const PharmacistConsultModal: React.FC<PharmacistConsultModalProps> = ({
  isOpen,
  onClose,
  productName,
  productBarcode,
}) => {
  const { lang, localizedConfig } = useLanguage();
  const { addSupportMessage } = useDataStore();
  const { customerProfile } = useClinic();

  const [name, setName] = useState(customerProfile.fullName || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [question, setQuestion] = useState(
    productName
      ? lang === 'ar'
        ? `استفسار حول المنتج: ${productName}${productBarcode ? ` (باركود: ${productBarcode})` : ''} — الجرعة أو التداخلات الدوائية / البدائل المتاحة:`
        : `Question regarding ${productName}${productBarcode ? ` (${productBarcode})` : ''}: `
      : ''
  );
  const [sentId, setSentId] = useState<string | null>(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.trim().length < 7 || question.trim().length < 5) {
      setError(
        lang === 'ar'
          ? 'يرجى كتابة الاسم ورقم الهاتف ونص الاستشارة الطبية.'
          : 'Please enter your name, phone number, and consultation question.'
      );
      return;
    }

    const refId = addSupportMessage({
      type: 'inquiry',
      typeLabel: lang === 'ar' ? 'استشارة صيدلانية' : 'Pharmacist Consult',
      senderName: name.trim(),
      contactInfo: phone.trim(),
      message: productName
        ? `[${productName}${productBarcode ? ` · ${productBarcode}` : ''}] ${question.trim()}`
        : question.trim(),
    });
    setError('');
    setSentId(refId);
  };

  const whatsappConsultUrl = localizedConfig.contact.whatsappUrl
    ? `${localizedConfig.contact.whatsappUrl}?text=${encodeURIComponent(
        lang === 'ar'
          ? `مرحبًا صيدلي نوديسك، لدي استشارة صيدلانية${productName ? ` حول (${productName})` : ''}: ${question}`
          : `Hello NODISC Pharmacist, I have a question${productName ? ` about (${productName})` : ''}: ${question}`
      )}`
    : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'استشارة صيدلانية مباشرة' : 'Direct Pharmacist Consultation'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#062B35] via-[#093542] to-[#0F4C5C] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-sky-300/30 inline-flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-[#7DD3FC]" />
            </span>
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg leading-tight">
                {lang === 'ar' ? 'استشر الصيدلي المختص' : 'Ask the Pharmacist'}
              </h2>
              <p className="text-[11px] text-sky-200">
                {lang === 'ar'
                  ? 'استفسر عن الجرعات، البدائل، التداخلات الدوائية، أو تجهيز الوصفات'
                  : 'Ask about dosages, alternatives, interactions, or prescriptions'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {sentId ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {lang === 'ar'
                    ? 'تم إرسال استشارتك للصيدلي بنجاح'
                    : 'Your consultation was sent to our pharmacist'}
                </h3>
                <p className="text-xs text-slate-600">
                  {lang === 'ar' ? 'الرقم المرجعي:' : 'Reference:'}{' '}
                  <strong className="font-mono text-[#0F4C5C]" dir="ltr">
                    {sentId}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {whatsappConsultUrl && (
                  <a
                    href={whatsappConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'محادثة فورية عبر واتساب' : 'Chat on WhatsApp'}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSentId(null);
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {productName && (
                <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200/80 text-xs text-[#093542]">
                  <strong>{lang === 'ar' ? 'المنتج المحدد:' : 'Selected Product:'}</strong>{' '}
                  {productName}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'الاسم' : 'Your Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full name'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'} *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+967 7XXXXXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'تفاصيل الاستشارة الصيدلانية' : 'Consultation Question'} *
                </label>
                <textarea
                  rows={4}
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'اكتب اسم الدواء أو الأعراض أو استفسارك حول الجرعة أو البديل...'
                      : 'Write the medicine name or your question about dosage or alternatives...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {whatsappConsultUrl && (
                  <a
                    href={whatsappConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'واتساب الصيدلية' : 'Pharmacy WhatsApp'}</span>
                  </a>
                )}
                <button
                  type="submit"
                  className="ms-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#0284C7] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إرسال للصيدلي' : 'Send to Pharmacist'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

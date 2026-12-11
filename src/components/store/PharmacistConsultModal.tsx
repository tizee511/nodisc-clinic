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
      className="fixed inset-0 z-50 bg-[#292933]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'استشارة صيدلانية مباشرة' : 'Direct Pharmacist Consultation'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#1B202C] rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#004E4E] via-[#006464] to-[#015555] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-[#ACEC98]/35 inline-flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-[#ACEC98]" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-base sm:text-lg leading-tight">
                {lang === 'ar' ? 'استشر الصيدلي المختص' : 'Ask the Pharmacist'}
              </h2>
              <p className="text-[11px] text-[#ACEC98]">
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
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {sentId ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#6CBE45] mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-lg text-[#292933] dark:text-[#F8FAFC]">
                  {lang === 'ar'
                    ? 'تم إرسال استشارتك للصيدلي بنجاح'
                    : 'Your consultation was sent to our pharmacist'}
                </h3>
                <p className="text-xs text-[#667085] dark:text-[#CBD5E1]">
                  {lang === 'ar' ? 'الرقم المرجعي:' : 'Reference:'}{' '}
                  <strong className="font-mono text-[#006464] dark:text-[#ACEC98]" dir="ltr">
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
                    className="px-4 py-2.5 rounded-xl bg-[#6CBE45] hover:bg-[#039D55] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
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
                  className="px-4 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] text-xs font-bold"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {productName && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#E9F5E3] dark:bg-[#006464]/35 border border-[#6CBE45]/35 text-xs text-[#006464] dark:text-[#ACEC98]">
                  <strong>{lang === 'ar' ? 'المنتج المحدد:' : 'Selected Product:'}</strong>{' '}
                  {productName}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#292933] dark:text-[#F8FAFC] mb-1">
                    {lang === 'ar' ? 'الاسم' : 'Your Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full name'}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm outline-none focus:border-[#6CBE45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#292933] dark:text-[#F8FAFC] mb-1">
                    {lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'} *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+967 7XXXXXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm outline-none focus:border-[#6CBE45]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292933] dark:text-[#F8FAFC] mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm outline-none focus:border-[#6CBE45]"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {whatsappConsultUrl && (
                  <a
                    href={whatsappConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl border border-[#6CBE45]/45 bg-[#E9F5E3] dark:bg-[#006464]/35 text-[#006464] dark:text-[#ACEC98] hover:bg-[#6CBE45] hover:text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'واتساب الصيدلية' : 'Pharmacy WhatsApp'}</span>
                  </a>
                )}
                <button
                  type="submit"
                  className="nodsec-btn-primary ms-auto px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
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

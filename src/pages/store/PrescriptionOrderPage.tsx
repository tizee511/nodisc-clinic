import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, FileUp, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export const PrescriptionOrderPage: React.FC = () => {
  const { lang, t, localizedConfig } = useLanguage();
  const { lastPrescription, setLastPrescription, customerProfile } = useClinic();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [name, setName] = useState(customerProfile.fullName || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    const chosen = e.target.files?.[0];
    if (!chosen) return;

    const maxBytes = localizedConfig.prescriptionRules.maxFileSizeMB * 1024 * 1024;
    if (!localizedConfig.prescriptionRules.allowedExtensions.includes(chosen.type)) {
      setErrorMsg(
        lang === 'ar'
          ? 'صيغة الملف غير مدعومة. يُرجى إرفاق صورة (JPG/PNG/WEBP) أو ملف PDF.'
          : 'Unsupported file type. Please attach an image (JPG/PNG/WEBP) or PDF.'
      );
      return;
    }

    if (chosen.size > maxBytes) {
      setErrorMsg(
        lang === 'ar'
          ? `حجم الملف يتجاوز الحد المسموح (${localizedConfig.prescriptionRules.maxFileSizeMB} ميجابايت).`
          : `File size exceeds maximum (${localizedConfig.prescriptionRules.maxFileSizeMB} MB).`
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(chosen);
    if (chosen.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(chosen));
    } else {
      setPreviewUrl(undefined);
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(undefined);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!file) {
      setErrorMsg(
        lang === 'ar' ? 'يرجى إرفاق صورة الوصفة الطبية أولًا.' : 'Please attach a prescription file first.'
      );
      return;
    }
    if (name.trim().length < 3 || phone.replace(/\D/g, '').length < 7) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى كتابة الاسم الكامل ورقم الهاتف الصحيح.'
          : 'Please enter a valid full name and phone number.'
      );
      return;
    }

    setLastPrescription({
      referenceId: `RX-${Math.floor(100000 + Math.random() * 900000)}`,
      patientName: name.trim(),
      phone: phone.trim(),
      notes: notes.trim() || undefined,
      fileName: file.name,
      fileSizeLabel: `${(file.size / 1024).toFixed(0)} KB`,
      fileType: file.type,
      previewUrl,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'new',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.store'), to: '/store' },
            { label: t('store.prescription.title') },
          ]}
        />
        <h1 className="font-display font-black text-2xl sm:text-3xl text-[#292933] dark:text-[#F8FAFC]">
          {t('store.prescription.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#667085] dark:text-[#94A3B8] mt-2">
          {t('store.prescription.subtitle')}
        </p>
      </div>

      {lastPrescription ? (
        <div className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 sm:p-10 space-y-6 shadow-xs">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#6CBE45] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-extrabold text-[#006464] dark:text-[#ACEC98]">
                {t('store.prescription.resultStatus')}
              </span>
              <h2 className="font-display font-black text-2xl text-[#292933] dark:text-[#F8FAFC] mt-0.5">
                {t('store.prescription.resultTitle')}
              </h2>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
                {t('booking.result.referenceLabel')}
              </span>
              <span className="font-mono font-extrabold text-base text-[#006464] dark:text-[#ACEC98] font-tabular" dir="ltr">
                {lastPrescription.referenceId}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
                {t('booking.fields.patientName')}
              </span>
              <span className="font-bold text-[#292933] dark:text-[#F8FAFC]">{lastPrescription.patientName}</span>
            </div>
            <div>
              <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
                {t('booking.fields.phone')}
              </span>
              <span className="font-mono text-[#292933] dark:text-[#CBD5E1] font-tabular" dir="ltr">
                {lastPrescription.phone}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#667085] dark:text-[#94A3B8] block">
                {lang === 'ar' ? 'الملف المرفق' : 'Attached File'}
              </span>
              <span className="text-[#292933] dark:text-[#CBD5E1]">
                {lastPrescription.fileName} ({lastPrescription.fileSizeLabel})
              </span>
            </div>
          </div>

          {lastPrescription.previewUrl && (
            <div className="max-w-sm rounded-2xl overflow-hidden border border-[#EAECF0] dark:border-[#2C3344]">
              <img
                src={lastPrescription.previewUrl}
                alt={lastPrescription.fileName}
                className="w-full h-auto object-contain max-h-64 bg-[#F9FAFB] dark:bg-[#141720]"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setLastPrescription(null);
                handleRemoveFile();
                setName('');
                setPhone('');
                setNotes('');
              }}
              className="nodsec-btn-primary px-5 py-2.5 rounded-xl text-white text-sm font-extrabold"
            >
              {lang === 'ar' ? 'إرسال وصفة أخرى' : 'Submit Another Prescription'}
            </button>
            <Link
              to="/store"
              className="px-5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] text-[#292933] dark:text-[#F8FAFC] hover:border-[#6CBE45] text-sm font-bold"
            >
              {t('store.orderResult.continueShopping')}
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] p-6 sm:p-8 space-y-6 shadow-xs"
        >
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-200 text-sm font-bold">
              {errorMsg}
            </div>
          )}

          {/* File Upload & Preview */}
          <div className="space-y-3">
            <label className="block text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC]">
              {t('store.prescription.dropLabel')} *
            </label>
            <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
              {localizedConfig.prescriptionRules.helperText}
            </p>

            {!file ? (
              <label className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#6CBE45] bg-[#F9FAFB] dark:bg-[#141720] cursor-pointer transition-colors text-center">
                <FileUp className="w-8 h-8 text-[#006464] dark:text-[#6CBE45] mb-2" />
                <span className="text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC]">
                  {t('store.prescription.dropLabel')}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="p-4 rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-[#006464] dark:text-[#6CBE45] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-[#667085] dark:text-[#94A3B8] font-tabular">
                        {(file.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1B202C] border border-[#D0D5DD] dark:border-[#2C3344] text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{t('store.prescription.removeFile')}</span>
                  </button>
                </div>

                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={file.name}
                    className="max-h-64 rounded-xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] object-contain"
                  />
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rx-name" className="block text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                {t('booking.fields.patientName')} *
              </label>
              <input
                id="rx-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm outline-none focus:border-[#6CBE45]"
              />
            </div>

            <div>
              <label htmlFor="rx-phone" className="block text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
                {t('booking.fields.phone')} *
              </label>
              <input
                id="rx-phone"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm font-tabular outline-none focus:border-[#6CBE45]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rx-notes" className="block text-sm font-extrabold text-[#292933] dark:text-[#F8FAFC] mb-1.5">
              {t('booking.fields.notes')}
            </label>
            <textarea
              id="rx-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] dark:border-[#2C3344] bg-[#F9FAFB] dark:bg-[#141720] text-sm outline-none focus:border-[#6CBE45]"
            />
          </div>

          <button
            type="submit"
            className="nodsec-btn-primary px-7 py-3 rounded-xl text-white text-sm font-extrabold"
          >
            {t('store.prescription.submitBtn')}
          </button>
        </form>
      )}
    </div>
  );
};

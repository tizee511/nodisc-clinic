import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const HomeDisclaimerSection: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
      <div className="rounded-2xl bg-[#F0F7FB] dark:bg-[#143344]/60 border border-[#BCE0EF] dark:border-[#334155] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#1B4965] text-[#E0C279] inline-flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-[#F8FAFC] flex items-center gap-2">
              <span>{lang === 'ar' ? 'إخلاء المسؤولية الطبية وخصوصية المريض' : 'Medical Disclaimer & Patient Privacy'}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
              {lang === 'ar'
                ? 'المعلومات المنشورة في هذا الموقع مخصصة للتوعية الصحية والتعريف بخدمات المركز، ولا تغني عن الفحص السريري أو قراءة الأشعة لدى الطبيب المختص. في الحالات العصبية الطارئة يُرجى التوجه فورًا للطوارئ أو الاتصال الهاتفي.'
                : 'Educational materials on this website support patient awareness and do not substitute for direct clinical evaluation or MRI review by a qualified specialist. For urgent neurological symptoms, please seek immediate medical care.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-bold">
          <Link
            to="/policies/medical-disclaimer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-[#1B4965] dark:text-[#97CDE9] hover:border-[#5FA8D3]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D4A843]" />
            <span>{lang === 'ar' ? 'الإخلاء الطبي' : 'Disclaimer'}</span>
          </Link>
          <Link
            to="/policies/privacy"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white"
          >
            <span>{lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

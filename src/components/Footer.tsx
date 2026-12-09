import React from 'react';
import { Link } from 'react-router-dom';
import { Banknote, ExternalLink, Lock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { ClinicLogoMark } from './ClinicLogoMark';
import { getShortWalletLabel, WalletBrandIcon } from './PaymentMethodIcons';
import { CustomSelect } from './ui/select';

export const Footer: React.FC = () => {
  const { lang, setLang, t, localizedConfig, departments } = useLanguage();
  const { currencyCode, setCurrencyCode } = useClinic();

  return (
    <footer className="bg-[#0B1F2B] text-[#CBD5E1] border-t border-[#334155]/70 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Summary & Settings */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center">
              <ClinicLogoMark tone="dark" />
            </Link>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              {localizedConfig.brand.shortAbout}
            </p>
            <div className="space-y-2 text-xs text-[#CBD5E1]">
              <Link
                to="/locations"
                className="flex items-start gap-2 hover:text-[#97CDE9] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#D4A843] shrink-0 mt-0.5" />
                <span>{localizedConfig.contact.address}</span>
              </Link>
              {localizedConfig.contact.phones[0] && (
                <a
                  href={`tel:${localizedConfig.contact.phones[0].value.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#97CDE9] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
                  <span className="font-mono tabular-nums" dir="ltr">
                    {localizedConfig.contact.phones[0].value}
                  </span>
                </a>
              )}
              <a
                href={`mailto:${localizedConfig.contact.email}`}
                className="flex items-center gap-2 hover:text-[#97CDE9] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
                <span className="font-mono" dir="ltr">
                  {localizedConfig.contact.email}
                </span>
              </a>
            </div>

            {(localizedConfig.contact.whatsappUrl || localizedConfig.contact.socialLinks) && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {localizedConfig.contact.whatsappUrl && (
                  <a
                    href={localizedConfig.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-900/50 hover:bg-emerald-800/70 border border-emerald-700/60 text-emerald-200 transition-colors"
                  >
                    <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {localizedConfig.contact.socialLinks?.facebook && (
                  <a
                    href={localizedConfig.contact.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#143344] hover:bg-[#1B4965] border border-[#334155] text-slate-200 transition-colors"
                  >
                    <span>Facebook</span>
                  </a>
                )}
                {localizedConfig.contact.socialLinks?.instagram && (
                  <a
                    href={localizedConfig.contact.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#143344] hover:bg-[#1B4965] border border-[#334155] text-slate-200 transition-colors"
                  >
                    <span>Instagram</span>
                  </a>
                )}
                {localizedConfig.contact.socialLinks?.youtube && (
                  <a
                    href={localizedConfig.contact.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#143344] hover:bg-[#1B4965] border border-[#334155] text-slate-200 transition-colors"
                  >
                    <span>YouTube</span>
                  </a>
                )}
              </div>
            )}

            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="footer-currency" className="text-slate-400">
                  {t('common.currencyLabel')}:
                </label>
                <CustomSelect
                  id="footer-currency"
                  ariaLabel={t('common.currencyLabel')}
                  size="sm"
                  mobileBottomSheet={false}
                  value={currencyCode}
                  onChange={setCurrencyCode}
                  options={Object.entries(siteConfig.currency.exchangeRatesFromYER).map(([code, info]) => ({
                    value: code,
                    label: info.label,
                  }))}
                  className="min-w-[145px]"
                  triggerClassName="!bg-[#143344] !border-[#334155] !text-white hover:!border-[#5FA8D3] min-h-[34px] py-1 px-2.5 text-xs rounded-lg"
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">{t('nav.languageLabel')}:</span>
                <button
                  type="button"
                  onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                  className="bg-[#143344] hover:bg-[#1B4965] border border-[#334155] rounded px-2.5 py-1 text-xs text-white transition-colors"
                >
                  {lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
                </button>
              </div>
            </div>
          </div>

          {/* Departments & Subspecialties */}
          <div>
            <h3 className="font-display font-bold text-[#E0C279] text-sm mb-4">
              {t('footer.departmentsTitle')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/departments" className="hover:text-[#97CDE9] transition-colors font-medium">
                  {t('nav.departmentsHub')}
                </Link>
              </li>
              {departments.map((dept) => (
                <li key={dept.id}>
                  <Link
                    to={`/departments/${dept.slug}`}
                    className="hover:text-[#97CDE9] transition-colors"
                  >
                    {dept.nameAr}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/specializations" className="hover:text-[#E0C279] transition-colors">
                  {t('nav.specializations')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.services')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Knowledge, Media & Locations */}
          <div>
            <h3 className="font-display font-bold text-[#E0C279] text-sm mb-4">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.about')}
                </Link>
              </li>
              <li>
                <Link to="/patient-journey" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.patientJourney')}
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.doctors')}
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.library')}
                </Link>
              </li>
              <li>
                <Link to="/media-center" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.mediaCenter')}
                </Link>
              </li>
              <li>
                <Link to="/stories" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.stories')}
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.news')}
                </Link>
              </li>
              <li>
                <Link to="/campaigns" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.campaigns')}
                </Link>
              </li>
              <li>
                <Link to="/locations" className="hover:text-[#E0C279] transition-colors">
                  {t('nav.locations')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Store */}
          <div>
            <h3 className="font-display font-bold text-[#E0C279] text-sm mb-4">
              {t('footer.supportTitle')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/book" className="hover:text-[#E0C279] transition-colors font-semibold text-white">
                  {t('nav.bookAppointment')}
                </Link>
              </li>
              <li>
                <Link to="/store" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.store')}
                </Link>
              </li>
              <li>
                <Link to="/store/offers" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.offers')}
                </Link>
              </li>
              <li>
                <Link to="/store/prescription" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.prescriptionOrder')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.contact')}
                </Link>
              </li>
              <li>
                <Link to="/complaints" className="hover:text-[#97CDE9] transition-colors">
                  {t('nav.complaints')}
                </Link>
              </li>
              {localizedConfig.features.showCareersPage && (
                <li>
                  <Link to="/careers" className="hover:text-[#97CDE9] transition-colors">
                    {t('nav.careers')}
                  </Link>
                </li>
              )}
              {localizedConfig.features.showSurveyPage && (
                <li>
                  <Link to="/survey" className="hover:text-[#97CDE9] transition-colors">
                    {t('nav.survey')}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Electronic Payment Methods Strip */}
        <div className="mt-10 pt-6 border-t border-[#334155]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#CBD5E1] font-medium shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#D4A843] shrink-0" />
            <span>
              {lang === 'ar' ? 'وسائل الدفع الإلكتروني المعتمدة:' : 'Accepted Electronic Payments:'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {localizedConfig.payment.ePaymentNetworks.map((net) => (
              <div
                key={net.id}
                title={`${net.name} — ${net.accountHint}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#143344]/90 border border-[#334155] text-xs text-slate-100"
              >
                <WalletBrandIcon id={net.id} size="sm" logoUrl={net.logoUrl} name={net.name} />
                <span className="font-medium whitespace-nowrap">
                  {getShortWalletLabel(net.id, lang, net.name)}
                </span>
              </div>
            ))}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#143344]/60 border border-[#334155]/80 text-xs text-[#CBD5E1]">
              <span
                className="w-7 h-7 rounded-lg bg-[#1B4965] border border-[#334155] text-slate-200 inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Banknote className="w-3.5 h-3.5" />
              </span>
              <span className="font-medium whitespace-nowrap">
                {lang === 'ar' ? 'نقدًا عند الاستلام' : 'Cash on Delivery'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-[#334155]/70 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center lg:text-start">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-2">
            <p className="text-[#CBD5E1]">{t('footer.legalNote')}</p>
            <span className="hidden sm:inline text-slate-700" aria-hidden="true">·</span>
            <div className="inline-flex flex-wrap items-center justify-center gap-2 text-slate-400">
              <span>
                {lang === 'ar' ? (
                  <>
                    تصميم وتطوير:{' '}
                    <span className="text-[#97CDE9] font-semibold">م. نشوان حاتم</span>
                  </>
                ) : (
                  <>
                    Designed &amp; Developed by{' '}
                    <span className="text-[#97CDE9] font-semibold">Eng. Nashwan Hatem</span>
                  </>
                )}
              </span>
              <a
                href="tel:+967784392285"
                dir="ltr"
                aria-label={lang === 'ar' ? 'اتصال بالمطور: 784392285' : 'Call developer: 784392285'}
                className="inline-flex items-center gap-1.5 ps-1.5 pe-2.5 py-1 rounded-lg bg-[#143344] hover:bg-[#1B4965] border border-[#5FA8D3]/35 text-white text-[11px] font-mono font-semibold tabular-nums transition-colors"
              >
                <span className="w-5 h-5 rounded bg-white/10 inline-flex items-center justify-center shrink-0">
                  <Phone className="w-3 h-3 text-[#E0C279]" />
                </span>
                <span>784392285</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              to="/policies/privacy"
              className="text-slate-300 hover:text-[#97CDE9] transition-colors"
            >
              {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </Link>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <Link
              to="/policies/terms"
              className="text-slate-300 hover:text-[#97CDE9] transition-colors"
            >
              {lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
            </Link>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <Link
              to="/policies/medical-disclaimer"
              className="text-slate-300 hover:text-[#E0C279] transition-colors"
            >
              {t('nav.medicalDisclaimer')}
            </Link>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors"
              aria-label={lang === 'ar' ? 'لوحة الإدارة' : 'Admin Portal'}
            >
              <Lock className="w-3 h-3" />
              <span>{lang === 'ar' ? 'الإدارة' : 'Admin'}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

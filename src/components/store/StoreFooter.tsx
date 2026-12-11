import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  MessageSquareHeart,
  Phone,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { getShortWalletLabel, WalletBrandIcon } from '../PaymentMethodIcons';
import { StoreLogoBadge } from './StoreLogoMark';
import { CustomSelect } from '../ui/select';

export const StoreFooter: React.FC = () => {
  const { lang, isRTL, setLang, t, localizedConfig, storeMainSections } = useLanguage();
  const { currencyCode, setCurrencyCode } = useClinic();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  const trustBlocks = [
    {
      icon: CheckCircle2,
      title: lang === 'ar' ? 'منتجات أصلية 100%' : '100% Authentic Products',
      desc: lang === 'ar' ? 'مصادر معتمدة وتخزين قياسي' : 'Certified sources & proper storage',
    },
    {
      icon: Truck,
      title: lang === 'ar' ? 'توصيل سريع وآمن' : 'Fast & Safe Delivery',
      desc: lang === 'ar' ? 'تغليف محكم حتى باب المنزل' : 'Insulated packaging to your door',
    },
    {
      icon: MessageSquareHeart,
      title: lang === 'ar' ? 'إشراف صيدلاني' : 'Pharmacist Supervision',
      desc: lang === 'ar' ? 'مراجعة الوصفات والاستشارات' : 'Rx review & clinical guidance',
    },
    {
      icon: Wallet,
      title: lang === 'ar' ? 'دفع مرن وآمن' : 'Flexible & Secure Pay',
      desc: lang === 'ar' ? 'محافظ إلكترونية وعند الاستلام' : 'Yemeni e-wallets & Cash on Delivery',
    },
  ];

  return (
    <footer className="relative m-0 mt-auto w-full bg-[#292933] dark:bg-[#11131A] pt-9 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-[calc(2rem+env(safe-area-inset-bottom))] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#6CBE45] via-[#006464] to-[#6CBE45]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top 4 Trust Blocks */}
        <div className="grid grid-cols-2 gap-3 border-b border-[#344054] pb-7 lg:grid-cols-4">
          {trustBlocks.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-start transition-colors hover:border-[#6CBE45]/45 hover:bg-white/[0.06]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6CBE45]/15 text-[#6CBE45]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#98A2B3] line-clamp-1">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 4 Footer Columns */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#344054] py-8 text-start sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand + Contact + Currency/Language */}
          <div>
            <Link to="/store" className="inline-flex items-center gap-3 group">
              <StoreLogoBadge size="md" tone="light" />
              <div>
                <span className="block text-lg font-black text-white">
                  {lang === 'ar' ? 'متجر نوديسك كلينك' : 'NODISC Store'}
                </span>
                <span className="block text-[11px] font-bold text-[#6CBE45]">
                  {lang === 'ar' ? 'صيدلية ورعاية صحية متكاملة' : 'Complete Pharmacy & Healthcare'}
                </span>
              </div>
            </Link>

            <p className="mt-3.5 text-xs leading-relaxed text-[#D0D5DD]">
              {lang === 'ar'
                ? 'متجر صيدلاني متخصص يوفر الدعامات الطبية، أجهزة العلاج الطبيعي، الفيتامينات والمكملات، ومستلزمات العناية بإشراف فريق نوديسك كلينك.'
                : 'Dedicated pharmacy store offering spine supports, physiotherapy equipment, supplements, and daily wellness care.'}
            </p>

            <div className="mt-4 space-y-2 text-xs text-[#D0D5DD]">
              {localizedConfig.contact.phones[0] && (
                <a
                  href={`tel:${localizedConfig.contact.phones[0].value.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#6CBE45] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#6CBE45] shrink-0" />
                  <span className="font-mono font-tabular" dir="ltr">
                    {localizedConfig.contact.phones[0].value}
                  </span>
                </a>
              )}
              <a
                href={`mailto:${localizedConfig.contact.email}`}
                className="flex items-center gap-2 hover:text-[#6CBE45] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#6CBE45] shrink-0" />
                <span className="font-mono" dir="ltr">
                  {localizedConfig.contact.email}
                </span>
              </a>
              {localizedConfig.contact.whatsappUrl && (
                <a
                  href={localizedConfig.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#006464]/50 hover:bg-[#006464] border border-[#6CBE45]/35 text-[#ACEC98] transition-colors"
                >
                  <span>{lang === 'ar' ? 'واتساب الصيدلية' : 'Pharmacy WhatsApp'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#98A2B3] shrink-0">{t('common.currencyLabel')}:</span>
                <CustomSelect
                  id="store-footer-currency"
                  ariaLabel={t('common.currencyLabel')}
                  size="sm"
                  variant="store"
                  mobileBottomSheet={false}
                  value={currencyCode}
                  onChange={setCurrencyCode}
                  options={Object.entries(siteConfig.currency.exchangeRatesFromYER).map(
                    ([code, info]) => ({
                      value: code,
                      label: info.label,
                    })
                  )}
                  className="min-w-[140px]"
                  triggerClassName="!bg-white/10 !border-white/20 !text-white hover:!border-[#6CBE45] min-h-[32px] py-1 px-2.5 text-xs rounded-lg"
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#98A2B3] shrink-0">{t('nav.languageLabel')}:</span>
                <button
                  type="button"
                  onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                  className="bg-white/10 hover:bg-[#6CBE45] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-white transition-colors"
                >
                  {lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Store Categories */}
          <div>
            <h3 className="text-sm font-extrabold text-white mb-4">
              {lang === 'ar' ? 'أقسام المتجر' : 'Store Categories'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#D0D5DD]">
              {storeMainSections.map((sec) => (
                <li key={sec.id}>
                  <Link
                    to={`/store/category/${sec.slug}`}
                    className="hover:text-[#6CBE45] transition-colors"
                  >
                    {lang === 'ar' ? sec.nameAr : sec.nameEn}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/store/category/all"
                  className="text-[#ACEC98] hover:text-white font-bold transition-colors"
                >
                  {t('store.allProducts')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Shopping Links */}
          <div>
            <h3 className="text-sm font-extrabold text-white mb-4">
              {lang === 'ar' ? 'روابط التسوق السريعة' : 'Shopping Links'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#D0D5DD]">
              <li>
                <Link to="/store" className="hover:text-[#6CBE45] transition-colors">
                  {lang === 'ar' ? 'رئيسية المتجر' : 'Store Home'}
                </Link>
              </li>
              <li>
                <Link to="/store/offers" className="hover:text-[#6CBE45] transition-colors">
                  {t('nav.offers')}
                </Link>
              </li>
              <li>
                <Link to="/store/wishlist" className="hover:text-[#6CBE45] transition-colors">
                  {lang === 'ar' ? 'المفضلة' : 'Favorites Wishlist'}
                </Link>
              </li>
              <li>
                <Link to="/store/prescription" className="hover:text-[#6CBE45] transition-colors">
                  {t('nav.prescriptionOrder')}
                </Link>
              </li>
              <li>
                <Link to="/store/cart" className="hover:text-[#6CBE45] transition-colors">
                  {t('nav.cart')}
                </Link>
              </li>
              <li>
                <Link to="/store/checkout" className="hover:text-[#6CBE45] transition-colors">
                  {lang === 'ar' ? 'إتمام الطلب' : 'Checkout & Payment'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Customer Care & Return to Clinic */}
          <div>
            <h3 className="text-sm font-extrabold text-white mb-4">
              {lang === 'ar' ? 'خدمة العملاء والمركز' : 'Customer Care'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#D0D5DD]">
              <li>
                <Link to="/store/account" className="hover:text-[#6CBE45] transition-colors">
                  {lang === 'ar' ? 'حسابي وتتبع الطلبات' : 'Account & Track Orders'}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#6CBE45] transition-colors">
                  {lang === 'ar' ? 'استشارة وتواصل' : 'Support & Contact'}
                </Link>
              </li>
              <li>
                <Link to="/complaints" className="hover:text-[#6CBE45] transition-colors">
                  {t('nav.complaints')}
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#6CBE45] transition-colors">
                  {t('nav.bookAppointment')}
                </Link>
              </li>
              <li className="pt-1.5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#006464] hover:bg-[#6CBE45] text-white text-xs font-extrabold transition-colors"
                >
                  <BackIcon className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'العودة إلى المركز الطبي' : 'Return to Clinic'}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Policies & Accepted Payment Methods Strip */}
        <div className="py-5 border-b border-[#344054] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ACEC98] me-1">
              <ShieldCheck className="w-4 h-4 text-[#6CBE45]" />
              <span>{lang === 'ar' ? 'السياسات:' : 'Policies:'}</span>
            </span>
            <Link
              to="/store/policies/returns"
              className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-[#006464] border border-white/10 text-xs text-[#D0D5DD] hover:text-white transition-colors"
            >
              {lang === 'ar' ? 'الاستبدال والاسترجاع' : 'Returns & Exchanges'}
            </Link>
            <Link
              to="/store/policies/shipping"
              className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-[#006464] border border-white/10 text-xs text-[#D0D5DD] hover:text-white transition-colors"
            >
              {lang === 'ar' ? 'الشحن والتوصيل' : 'Shipping'}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {localizedConfig.payment.ePaymentNetworks.map((net) => (
              <div
                key={net.id}
                title={`${net.name} — ${net.accountHint}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-white"
              >
                <WalletBrandIcon id={net.id} size="sm" logoUrl={net.logoUrl} name={net.name} />
                <span className="font-medium whitespace-nowrap">
                  {getShortWalletLabel(net.id, lang, net.name)}
                </span>
              </div>
            ))}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-[#D0D5DD]">
              <Banknote className="w-3.5 h-3.5 text-[#6CBE45]" />
              <span className="font-medium whitespace-nowrap">
                {lang === 'ar' ? 'نقداً عند الاستلام' : 'Cash on Delivery'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#98A2B3]">
          <p>
            {lang === 'ar'
              ? 'جميع الحقوق محفوظة © 2026 متجر نوديسك كلينك (NODISC Clinic)'
              : `All Rights Reserved © 2026 ${localizedConfig.brand.nameEn}`}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/store/policies/privacy" className="hover:text-[#6CBE45] transition-colors">
              {lang === 'ar' ? 'الخصوصية' : 'Privacy'}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/store/policies/terms" className="hover:text-[#6CBE45] transition-colors">
              {lang === 'ar' ? 'الشروط والأحكام' : 'Terms'}
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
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

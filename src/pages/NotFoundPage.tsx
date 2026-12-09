import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home, MapPin, Search, ShoppingBag, Stethoscope } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { lang, t } = useLanguage();

  const quickLinks = [
    { to: '/', label: t('nav.home'), icon: Home },
    { to: '/departments', label: lang === 'ar' ? 'الأقسام الطبية' : 'Departments', icon: Building2 },
    { to: '/specializations', label: lang === 'ar' ? 'التخصصات الدقيقة' : 'Specializations', icon: Stethoscope },
    { to: '/locations', label: lang === 'ar' ? 'الفروع والمواقع' : 'Locations', icon: MapPin },
    { to: '/store', label: t('nav.store'), icon: ShoppingBag },
    { to: '/search', label: t('nav.search'), icon: Search },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 lg:py-24 text-center space-y-8">
      <div className="space-y-3">
        <span className="inline-block font-mono text-5xl sm:text-6xl font-extrabold text-[#1B4965] dark:text-[#5FA8D3] tabular-nums">
          404
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          {lang === 'ar' ? 'عذرًا، الصفحة المطلوبة غير موجودة' : 'Page Not Found'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
          {lang === 'ar'
            ? 'قد يكون الرابط قديمًا أو تم نقل الصفحة. يمكنك العودة إلى الرئيسية أو اختيار أحد الأقسام أدناه.'
            : 'The requested link may have moved or is unavailable. Return home or pick one of the clinic sections below.'}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-start">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#5FA8D3] text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
            >
              <Icon className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

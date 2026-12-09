import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  MapPin,
  MessageSquareQuote,
  Phone,
  Star,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  Campaign,
  Department,
  LibraryItem,
  SuccessStory,
} from '../../types/clinic';
import { ClinicLocationItem } from '../../data/locations';
import { ApprovedDepartmentReview } from '../../hooks/useDepartmentData';
import { ResolvedDepartmentVisualTheme } from '../../hooks/useDepartmentTheme';
import { BookActionButton } from '../BookActionLink';

export const DepartmentCampaignsSection: React.FC<{
  campaigns: Campaign[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ campaigns, theme }) => {
  const { lang, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  if (campaigns.length === 0) return null;

  return (
    <section id="dept-sec-campaigns" className="scroll-mt-32 space-y-5">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {lang === 'ar' ? 'الحملات والمبادرات الطبية المرتبطة' : 'Associated Medical Campaigns'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {campaigns.map((camp) => (
          <Link
            key={camp.id}
            to={`/campaigns/${camp.slug}`}
            className="rounded-2xl border border-[#D4A843]/40 bg-[#FBF8EE]/60 dark:bg-[#1E293B] p-6 space-y-3 hover:border-[#D4A843] transition-colors"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#9B7125] dark:text-[#E0C279]">{camp.dayLabel}</span>
              <span className="text-[#64748B] dark:text-[#94A3B8] tabular-nums">{camp.periodLabel}</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#1E293B] dark:text-[#F8FAFC]">
              {camp.title}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{camp.serviceSummary}</p>
            <span
              className="inline-flex items-center gap-1 text-xs font-bold"
              style={{ color: theme.foregroundText }}
            >
              <span>{lang === 'ar' ? 'عرض تفاصيل الحملة والتسجيل' : 'View Campaign Details'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const DepartmentStoriesSection: React.FC<{
  stories: SuccessStory[];
  videos: LibraryItem[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ stories, videos, theme }) => {
  const { t } = useLanguage();
  if (stories.length === 0 && videos.length === 0) return null;

  return (
    <section id="dept-sec-stories" className="scroll-mt-32 space-y-6">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {t('departmentPage.storiesVideosHeading')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stories.map((st) => (
          <Link
            key={st.id}
            to={`/stories/${st.slug}`}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2 hover:border-[#5FA8D3] transition-colors"
          >
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{t('nav.stories')}</span>
            <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {st.title}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{st.summary}</p>
          </Link>
        ))}
        {videos.map((vid) => (
          <Link
            key={vid.id}
            to={`/library/${vid.slug}`}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2 hover:border-[#5FA8D3] transition-colors"
          >
            <span className="text-xs font-medium tabular-nums" style={{ color: theme.foregroundText }}>
              {vid.typeLabel} · {vid.videoDuration}
            </span>
            <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {vid.title}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{vid.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const DepartmentReviewsSection: React.FC<{
  reviews: ApprovedDepartmentReview[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ reviews, theme }) => {
  const { lang } = useLanguage();
  if (reviews.length === 0) return null;

  return (
    <section id="dept-sec-reviews" className="scroll-mt-32 space-y-5">
      <div className="flex items-center gap-2">
        <MessageSquareQuote className="w-5 h-5" style={{ color: theme.foregroundText }} />
        <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'انطباعات المراجعين المعتمدة' : 'Approved Patient Reflections'}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC]">{rev.author}</p>
                <Link
                  to={`/stories/${rev.storySlug}`}
                  className="text-xs hover:underline"
                  style={{ color: theme.foregroundText }}
                >
                  {rev.storyTitle}
                </Link>
              </div>
              <div className="flex items-center gap-0.5 text-[#D4A843]" aria-label={`${rev.rating}/5`}>
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            </div>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">{rev.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentLibrarySection: React.FC<{
  topics: LibraryItem[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ topics, theme }) => {
  const { t } = useLanguage();
  if (topics.length === 0) return null;

  return (
    <section id="dept-sec-library" className="scroll-mt-32 space-y-6">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {t('departmentPage.libraryHeading')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {topics.map((item) => (
          <Link
            key={item.id}
            to={`/library/${item.slug}`}
            className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 space-y-2.5 hover:border-[#5FA8D3] transition-colors"
          >
            <span className="text-xs font-medium" style={{ color: theme.foregroundText }}>
              {item.typeLabel}
            </span>
            <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
              {item.title}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">{item.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const DepartmentLocationsSection: React.FC<{
  department: Department;
  branches: ClinicLocationItem[];
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, branches, theme }) => {
  const { lang } = useLanguage();
  if (branches.length === 0) return null;

  return (
    <section id="dept-sec-locations" className="scroll-mt-32 space-y-5">
      <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
        {lang === 'ar' ? 'الفروع وساعات العمل المتاحة للقسم' : 'Branches & Operating Hours'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {branches.map((br) => (
          <div
            key={br.id}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: theme.foregroundText }}>
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? br.cityAr : br.cityEn}</span>
              </div>
              <h3 className="font-display font-bold text-base text-[#1E293B] dark:text-[#F8FAFC]">
                {lang === 'ar' ? br.nameAr : br.nameEn}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed">
                {lang === 'ar' ? br.addressAr : br.addressEn}
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] flex items-start gap-1.5 pt-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: theme.gold }} />
                <span>{lang === 'ar' ? br.workingHoursAr : br.workingHoursEn}</span>
              </p>
            </div>

            {!department.isPharmacy && (
              <BookActionButton
                departmentId={department.id}
                branchId={br.id}
                sourceLabel={`${department.nameAr} — ${lang === 'ar' ? br.nameAr : br.nameEn}`}
                className="w-full py-2.5 px-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155] hover:border-[#5FA8D3] text-xs font-bold text-center transition-colors"
                style={{ color: theme.foregroundText }}
              >
                {lang === 'ar' ? 'احجز في هذا الفرع' : 'Book at This Branch'}
              </BookActionButton>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export const DepartmentFaqAndCtaSections: React.FC<{
  department: Department;
  faqs: LibraryItem[];
  showFaq: boolean;
  showCta: boolean;
  theme: ResolvedDepartmentVisualTheme;
}> = ({ department, faqs, showFaq, showCta, theme }) => {
  const { t, localizedConfig } = useLanguage();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  return (
    <>
      {showFaq && faqs.length > 0 && (
        <section id="dept-sec-faq" className="scroll-mt-32 space-y-4">
          <h2 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
            {t('departmentPage.faqHeading')}
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 text-start flex items-center justify-between gap-4"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#1E293B] dark:text-[#F8FAFC]">
                      {faq.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#64748B] dark:text-[#CBD5E1] border-t border-slate-100 dark:border-slate-700/70 pt-3">
                      {faq.faqAnswer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {showCta && (
        <section
          id="dept-sec-cta"
          className="scroll-mt-32 text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#334155]"
          style={{ background: theme.heroGradient }}
        >
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display font-bold text-xl sm:text-2xl">
              {t('departmentPage.ctaBannerTitle')}
            </h2>
            <p className="text-sm text-[#CBD5E1]">{t('departmentPage.ctaBannerDesc')}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-200 pt-1 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D4A843]" />
                {department.workingHoursNote}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#D4A843]" />
                {department.contactNote}
              </span>
              <span>{localizedConfig.contact.city}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {department.isPharmacy ? (
              <Link
                to="/store"
                className="px-5 py-3 rounded-xl bg-[#D4A843] text-[#0B1F2B] hover:bg-[#E0C279] text-sm font-bold"
              >
                {t('departmentPage.openStoreCta')}
              </Link>
            ) : (
              <BookActionButton
                departmentId={department.id}
                branchId={department.branchIds?.[0]}
                sourceLabel={department.nameAr}
                className="px-5 py-3 rounded-xl bg-[#D4A843] text-[#0B1F2B] hover:bg-[#E0C279] text-sm font-bold inline-flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>{t('common.bookNow')}</span>
              </BookActionButton>
            )}
            <Link
              to="/locations"
              className="px-5 py-3 rounded-xl border border-white/30 hover:bg-white/10 text-white text-sm font-medium"
            >
              {t('nav.locations')}
            </Link>
          </div>
        </section>
      )}
    </>
  );
};

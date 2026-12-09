import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageSquareQuote, ShieldCheck, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { GeometricTitleRule } from './HomeSectionHelpers';

export const HomeReviewsSection: React.FC = () => {
  const { lang, isRTL, stories, localizedConfig } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const approvedReviews = stories
    .flatMap((st) =>
      st.comments
        .filter((c) => c.status === 'approved')
        .map((c) => ({ ...c, storyTitle: st.title, storySlug: st.slug }))
    )
    .slice(0, 3);

  if (approvedReviews.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9B7125] dark:text-[#E0C279] mb-1">
            <MessageSquareQuote className="w-3.5 h-3.5 text-[#D4A843]" />
            <span>
              {lang === 'ar'
                ? 'آراء المرضى المنشورة بعد المراجعة'
                : 'Moderated Patient Reviews'}
            </span>
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
            {lang === 'ar' ? 'انطباعات المراجعين' : 'Patient Feedback & Impressions'}
          </h2>
          <GeometricTitleRule />
        </div>

        <Link
          to="/media-center?tab=reviews"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
        >
          <span>{lang === 'ar' ? 'إضافة أو استعراض التقييمات' : 'Share or Read Reviews'}</span>
          <ArrowIcon className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {approvedReviews.map((rev) => (
          <article
            key={rev.id}
            className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="inline-flex items-center gap-0.5 text-[#D4A843]"
                  aria-label={`${rev.rating} / 5`}
                >
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 tabular-nums">
                  {rev.date}
                </span>
              </div>
              <p className="text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                “{rev.text}”
              </p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] space-y-1">
              <p className="text-xs font-bold text-[#1E293B] dark:text-[#F8FAFC]">{rev.author}</p>
              <Link
                to={`/stories/${rev.storySlug}`}
                className="text-[11px] text-[#1B4965] dark:text-[#97CDE9] hover:underline block truncate"
              >
                {rev.storyTitle}
              </Link>
            </div>
          </article>
        ))}
      </div>

      <p className="text-xs text-[#64748B] dark:text-slate-400 inline-flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
        <span>{localizedConfig.reviewsPolicy.moderationNotice}</span>
      </p>
    </section>
  );
};

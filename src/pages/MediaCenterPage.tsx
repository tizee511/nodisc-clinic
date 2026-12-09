import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  Newspaper,
  Play,
  Send,
  Star,
  Video,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { BookActionButton } from '../components/BookActionLink';

type MediaTab = 'stories' | 'news' | 'videos' | 'gallery' | 'reviews';

export const MediaCenterPage: React.FC = () => {
  const { lang, isRTL, t, stories, news, library, departments, localizedConfig } = useLanguage();
  const { pendingStoryComments, addStoryCommentForReview } = useClinic();
  const [searchParams, setSearchParams] = useSearchParams();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const initialTab = (searchParams.get('tab') as MediaTab) || 'stories';
  const [activeTab, setActiveTab] = useState<MediaTab>(
    ['stories', 'news', 'videos', 'gallery', 'reviews'].includes(initialTab) ? initialTab : 'stories'
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Patient Review Form State
  const [selectedStoryId, setSelectedStoryId] = useState(stories[0]?.id || 'story-lumbar-recovery');
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const galleryItems = localizedConfig.brand.clinicGallery;

  useEffect(() => {
    const tabParam = searchParams.get('tab') as MediaTab | null;
    if (tabParam && ['stories', 'news', 'videos', 'gallery', 'reviews'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (lightboxIdx === null || galleryItems.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null
            ? 0
            : isRTL
            ? (prev - 1 + galleryItems.length) % galleryItems.length
            : (prev + 1) % galleryItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? 0
            : isRTL
            ? (prev + 1) % galleryItems.length
            : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryItems.length, isRTL]);

  const handleTabChange = (tab: MediaTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'stories' ? {} : { tab });
  };

  const videos = library.filter((item) => item.type === 'video');

  // Collect approved reviews + locally pending comments across stories
  const allApprovedReviews = stories.flatMap((st) =>
    st.comments
      .filter((c) => c.status === 'approved')
      .map((c) => ({ ...c, storyTitle: st.title, storySlug: st.slug }))
  );

  const allPendingReviews = stories.flatMap((st) =>
    (pendingStoryComments[st.id] || [])
      .filter((p) => {
        const existing = st.comments.find((c) => c.id === p.id);
        return !existing || existing.status === 'pending';
      })
      .map((c) => ({ ...c, storyTitle: st.title, storySlug: st.slug }))
  );

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (reviewerName.trim().length < 2 || reviewText.trim().length < 5) {
      setReviewError(
        lang === 'ar'
          ? 'يرجى كتابة الاسم ونص التقييم بوضوح.'
          : 'Please provide your name and a brief review.'
      );
      return;
    }

    const targetId = selectedStoryId || stories[0]?.id;
    if (!targetId) return;

    addStoryCommentForReview(targetId, {
      id: `pending-${Date.now()}`,
      author: reviewerName.trim(),
      rating,
      text: reviewText.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: 'pending',
    });

    setReviewerName('');
    setReviewText('');
    setRating(5);
    setReviewSubmitted(true);
  };

  const tabItems: { key: MediaTab; label: string; icon: React.ComponentType<{ className?: string }>; count: number }[] = [
    {
      key: 'stories',
      label: lang === 'ar' ? 'قصص النجاح والتعافي' : 'Success Stories',
      icon: Award,
      count: stories.length,
    },
    {
      key: 'news',
      label: lang === 'ar' ? 'الأخبار والزيارات' : 'Clinic News',
      icon: Newspaper,
      count: news.length,
    },
    {
      key: 'videos',
      label: lang === 'ar' ? 'الفيديوهات التوعوية' : 'Educational Videos',
      icon: Video,
      count: videos.length,
    },
    {
      key: 'gallery',
      label: lang === 'ar' ? 'معرض صور المركز' : 'Clinic Facilities Gallery',
      icon: ImageIcon,
      count: galleryItems.length,
    },
    {
      key: 'reviews',
      label: lang === 'ar' ? 'آراء وتقييمات المرضى' : 'Patient Reviews',
      icon: MessageSquare,
      count: allApprovedReviews.length,
    },
  ];

  return (
    <div className="pb-12">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white border-b border-[#1B4965]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-4">
          <Breadcrumbs
            items={[{ label: lang === 'ar' ? 'المركز الإعلامي' : 'Media Center' }]}
            lightText
          />
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E0C279]">
              <Video className="w-4 h-4 text-[#D4A843]" />
              <span>{lang === 'ar' ? 'منصة التوثيق والتوعية الطبية' : 'Clinical Media & Awareness Hub'}</span>
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-white">
              {lang === 'ar' ? 'المركز الإعلامي لمركز نوديسك' : 'NODISC Clinic Media Center'}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {lang === 'ar'
                ? 'منصة تجمع قصص التعافي السريرية، وأخبار المركز والتجهيزات الطبية، ومكتبة الفيديوهات التوعوية بإشراف الدكتور محمد عبدالله الجرباني.'
                : 'Explore patient recovery pathways, clinic announcements, educational video briefings, and moderated patient feedback supervised by Dr. Mohammed Abdullah Al-Jurbani.'}
            </p>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'أقسام المركز الإعلامي' : 'Media Center Tabs'}
          className="bg-white dark:bg-slate-900 rounded-2xl p-2 border border-slate-200 dark:border-slate-800 shadow-lg flex items-center gap-2 overflow-x-auto scrollbar-none"
        >
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.key)}
                className={`flex-1 min-w-[165px] py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#1B4965] text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#E0C279]' : 'text-[#5FA8D3]'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-[#E0C279]' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-10">
        {/* TAB 1: Success Stories */}
        {activeTab === 'stories' && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'قصص النجاح والمسارات العلاجية' : 'Patient Recovery Pathways'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {lang === 'ar'
                    ? 'استعرض مراحل التقييم الطبي والمسار التأهيلي أو الجراحي حتى التعافي.'
                    : 'Clinical evaluation, conservative or microscopic intervention, and structured rehabilitation outcomes.'}
                </p>
              </div>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
              >
                <span>{lang === 'ar' ? 'عرض الأرشيف الكامل' : 'Open Full Stories Archive'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stories.map((story) => {
                const dept = departments.find((d) => d.id === story.departmentId);
                return (
                  <Link
                    key={story.id}
                    to={`/stories/${story.slug}`}
                    className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] hover:shadow-md transition-all"
                  >
                    <div>
                      <SafeImage src={story.image} alt={story.title} aspectClass="aspect-[4/3]" />
                      <div className="p-5 space-y-3">
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                            {lang === 'ar' ? dept?.nameAr : dept?.nameEn}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{story.date}</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                          {story.title}
                        </h3>
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <p className="line-clamp-2">
                            <strong className="text-slate-900 dark:text-white">
                              {lang === 'ar' ? 'الحالة المبدئية: ' : 'Initial State: '}
                            </strong>
                            {story.beforeState}
                          </p>
                          <p className="line-clamp-2">
                            <strong className="text-emerald-700 dark:text-emerald-400">
                              {lang === 'ar' ? 'النتيجة: ' : 'Outcome: '}
                            </strong>
                            {story.outcome}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#F0F7FB]/70 dark:bg-slate-800/40 flex items-center justify-between text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                      <span className="truncate text-slate-600 dark:text-slate-300 font-medium">
                        {story.patientLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <span>{t('common.readMore')}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: Clinic News */}
        {activeTab === 'news' && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  {t('nav.news')}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {lang === 'ar'
                    ? 'أحدث التحديثات الطبية وتوسعات التجهيزات والفعاليات المعلنة في المركز.'
                    : 'Latest clinic updates, medical equipment upgrades, and community initiatives.'}
                </p>
              </div>
              <Link
                to="/news"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
              >
                <span>{lang === 'ar' ? 'فتح صفحة الأخبار الكاملة' : 'View All News'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.map((item) => (
                <Link
                  key={item.id}
                  to={`/news/${item.slug}`}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] hover:shadow-md transition-all"
                >
                  <div>
                    <SafeImage src={item.image} alt={item.title} aspectClass="aspect-[4/3]" />
                    <div className="p-5 space-y-2.5">
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                          {item.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.date}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#F0F7FB]/70 dark:bg-slate-800/40 flex items-center justify-between text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    <span>{t('common.readMore')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: Educational Videos */}
        {activeTab === 'videos' && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  {t('library.types.video')}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {lang === 'ar'
                    ? 'شروحات مرئية مبسطة لقراءة الأشعة، والوقاية الحركية، ومسارات العلاج غير الجراحي.'
                    : 'Clear video briefings on spine MRI interpretation, posture ergonomics, and non-surgical care.'}
                </p>
              </div>
              <Link
                to="/library?type=video"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
              >
                <span>{lang === 'ar' ? 'فتح المكتبة الطبية' : 'Browse Medical Library'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videos.map((vid) => {
                const dept = departments.find((d) => d.id === vid.departmentId);
                return (
                  <Link
                    key={vid.id}
                    to={`/library/${vid.slug}`}
                    className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="relative">
                        <SafeImage src={vid.image} alt={vid.title} aspectClass="aspect-[16/9]" />
                        <div className="absolute inset-0 bg-[#0B1F2B]/40 flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-white/95 text-[#1B4965] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                            <Play className="w-6 h-6 fill-current" />
                          </span>
                        </div>
                        {vid.videoDuration && (
                          <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B1F2B]/85 text-white text-xs font-medium tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#E0C279]" />
                            <span>{vid.videoDuration}</span>
                          </span>
                        )}
                        {!vid.videoUrl && (
                          <span className="absolute top-3 end-3 px-2.5 py-1 rounded-md bg-[#0B1F2B]/85 text-[#E0C279] text-[11px] font-bold">
                            {lang === 'ar' ? 'ملخص توعوي' : 'Written Briefing'}
                          </span>
                        )}
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                            {lang === 'ar' ? dept?.nameAr : dept?.nameEn}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{vid.authorName}</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                          {vid.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {vid.summary}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3B: Clinic Facilities Photo Gallery */}
        {activeTab === 'gallery' && (
          <section className="space-y-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                {lang === 'ar' ? 'معرض صور مرافق نوديسك كلينك' : 'NODISC Clinic Facilities Photo Gallery'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {lang === 'ar'
                  ? 'اضغط على أي صورة للمعاينة المكبرة والتنقل عبر لوحة المفاتيح أو الأسهم.'
                  : 'Select any photo for a full preview lightbox with keyboard and arrow navigation.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {galleryItems.map((img, idx) => (
                <figure
                  key={idx}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#5FA8D3] overflow-hidden flex flex-col transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={img.caption}
                    className="relative w-full text-start"
                  >
                    <SafeImage
                      src={img.url}
                      alt={img.caption}
                      aspectClass="aspect-[4/3]"
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2.5 end-2.5 w-8 h-8 rounded-lg bg-[#0B1F2B]/80 text-white inline-flex items-center justify-center">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </button>
                  <figcaption className="p-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {img.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: Patient Reviews & Feedback */}
        {activeTab === 'reviews' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  {t('stories.commentsHeading')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {localizedConfig.reviewsPolicy.moderationNotice}
                </p>
              </div>

              <div className="space-y-4">
                {allApprovedReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-slate-900 dark:text-white block">
                          {review.author}
                        </span>
                        <Link
                          to={`/stories/${review.storySlug}`}
                          className="text-xs font-medium text-[#1B4965] dark:text-[#5FA8D3] hover:underline"
                        >
                          {review.storyTitle}
                        </Link>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className="inline-flex items-center gap-0.5 text-[#D4A843]"
                          aria-label={`${review.rating} / 5`}
                        >
                          {Array.from({ length: review.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </span>
                        <span className="tabular-nums">{review.date}</span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {review.text}
                    </p>
                  </div>
                ))}

                {allPendingReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-[#F0F7FB] dark:bg-[#143344]/60 rounded-2xl border border-[#BCE0EF] dark:border-[#1B4965] p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {review.author}
                      </span>
                      <span className="text-xs font-bold text-[#9B7125] dark:text-[#E0C279]">
                        {lang === 'ar' ? 'بانتظار مراجعة الإدارة' : 'Pending Moderation'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{review.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Review Form */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {t('stories.addCommentTitle')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ar'
                    ? 'تخضع كافة التقييمات لمراجعة الفريق الإشرافي قبل النشر العام.'
                    : 'All feedback is reviewed prior to public posting.'}
                </p>
              </div>

              {reviewSubmitted && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>{t('stories.commentSubmittedNotice')}</span>
                </div>
              )}

              {reviewError && (
                <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3.5 py-2.5">
                  {reviewError}
                </p>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {stories.length > 0 && (
                  <div>
                    <label
                      htmlFor="mc-story"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {lang === 'ar' ? 'الحالة أو القسم المرتبط' : 'Related Recovery Pathway'}
                    </label>
                    <select
                      id="mc-story"
                      value={selectedStoryId}
                      onChange={(e) => setSelectedStoryId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    >
                      {stories.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="mc-author"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t('stories.commentName')} *
                  </label>
                  <input
                    id="mc-author"
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mc-rating"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t('stories.ratingLabel')}
                  </label>
                  <select
                    id="mc-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mc-text"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t('stories.commentText')} *
                  </label>
                  <textarea
                    id="mc-text"
                    rows={3}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-bold transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{t('stories.submitComment')}</span>
                </button>
              </form>
            </div>
          </section>
        )}

        {/* Bottom Clinic Consultation CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-[#0B1F2B] via-[#143344] to-[#1B4965] text-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#1B4965]/40">
          <div className="space-y-1.5">
            <h3 className="font-display font-bold text-xl text-white">
              {lang === 'ar'
                ? 'هل تحتاج إلى تقييم طبي متخصص لحالتك؟'
                : 'Need a Specialist Consultation for Your Spine or Nerve Symptoms?'}
            </h3>
            <p className="text-sm text-slate-200">
              {lang === 'ar'
                ? 'احجز موعدًا لتقييم حالتك ومراجعة صور الرنين المغناطيسي مع د. محمد عبدالله الجرباني.'
                : 'Schedule a clinical evaluation and MRI review with Dr. Mohammed Abdullah Al-Jurbani.'}
            </p>
          </div>
          <BookActionButton
            sourceLabel={lang === 'ar' ? 'المركز الإعلامي' : 'Media Center'}
            className="px-6 py-3 rounded-xl bg-[#D4A843] hover:bg-[#E0C279] text-[#0B1F2B] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            {t('common.bookNow')}
          </BookActionButton>
        </section>
      </div>

      {/* Gallery Lightbox Modal */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={galleryItems[lightboxIdx].caption}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="relative bg-slate-900">
              <SafeImage
                src={galleryItems[lightboxIdx].url}
                alt={galleryItems[lightboxIdx].caption}
                aspectClass="aspect-[16/10]"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={lang === 'ar' ? 'إغلاق المعاينة' : 'Close preview'}
                className="absolute top-3 end-3 w-10 h-10 rounded-xl bg-slate-950/75 hover:bg-slate-950 text-white inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {galleryItems[lightboxIdx].caption}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]"
                >
                  {lang === 'ar' ? 'السابق' : 'Previous'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % galleryItems.length))
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#1B4965] text-white text-xs font-bold"
                >
                  {lang === 'ar' ? 'التالي' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

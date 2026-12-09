import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Info,
  ListOrdered,
  Share2,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { BookActionButton } from '../components/BookActionLink';

function resolveSafeVideoSource(
  rawUrl?: string
): { kind: 'youtube'; embedUrl: string } | { kind: 'file'; srcUrl: string } | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (id) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${vParam}?rel=0` };
      }
      const segments = parsed.pathname.split('/').filter(Boolean);
      if ((segments[0] === 'embed' || segments[0] === 'shorts') && segments[1]) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${segments[1]}?rel=0`,
        };
      }
    }

    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      /\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)
    ) {
      return { kind: 'file', srcUrl: trimmed };
    }
  } catch {
    return null;
  }
  return null;
}

export const LibraryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, isRTL, t, library, departments, doctors, services } = useLanguage();
  const [faqOpen, setFaqOpen] = useState(true);
  const [readProgress, setReadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const item = library.find((l) => l.slug === slug || l.id === slug);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100)));
      setReadProgress(pct);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          {lang === 'ar' ? 'المادة الطبية غير متوفرة' : 'Library item not found'}
        </h1>
        <Link
          to="/library"
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
        >
          {t('nav.library')}
        </Link>
      </div>
    );
  }

  const dept = departments.find((d) => d.id === item.departmentId);
  const doctor = doctors.find((d) => d.id === item.doctorId);
  const relatedServices = services.filter((s) => item.relatedServiceIds?.includes(s.id));

  const relatedItems = library
    .filter((l) => {
      if (l.id === item.id) return false;
      const sameDept = l.departmentId === item.departmentId;
      const sharedTag = item.tags?.some((tag) => l.tags?.includes(tag));
      return sameDept || sharedTag;
    })
    .slice(0, 3);

  return (
    <>
      {/* Reading Progress Indicator for Long-Form Materials */}
      {item.type !== 'faq' && (
        <div
          aria-hidden="true"
          className="fixed top-0 start-0 end-0 z-50 h-1 bg-slate-200/60 dark:bg-slate-800/60 pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-[#1B4965] via-[#5FA8D3] to-[#D4A843] transition-[width] duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      )}

      <article className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
        <div>
          <Breadcrumbs
            items={[
              { label: t('nav.library'), to: '/library' },
              { label: item.typeLabel, to: `/library?type=${item.type}` },
              { label: item.title },
            ]}
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#1B4965] dark:text-[#5FA8D3]">{item.typeLabel}</span>
                {dept && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link
                      to={`/departments/${dept.slug}`}
                      className="hover:text-[#1B4965] dark:hover:text-[#97CDE9] font-medium"
                    >
                      {lang === 'ar' ? dept.nameAr : dept.nameEn}
                    </Link>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{item.publishedAt}</span>
                {item.readTime && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#5FA8D3] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {lang === 'ar' ? 'تم نسخ الرابط' : 'Link copied'}
                    </span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3]" />
                    <span>{lang === 'ar' ? 'مشاركة المقال' : 'Share Article'}</span>
                  </>
                )}
              </button>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white leading-tight">
              {item.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {item.authorName && (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="text-slate-500 dark:text-slate-400">
                    {lang === 'ar' ? 'إعداد ومراجعة: ' : 'Authored & Reviewed by: '}
                  </span>
                  {doctor ? (
                    <Link
                      to={`/doctors/${doctor.slug}`}
                      className="font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                    >
                      {item.authorName}
                    </Link>
                  ) : (
                    <span className="font-medium text-slate-800 dark:text-slate-200">{item.authorName}</span>
                  )}
                </p>
              )}

              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md bg-[#F0F7FB] dark:bg-[#143344]/70 border border-[#BCE0EF] dark:border-[#1B4965] text-xs font-medium text-[#1B4965] dark:text-[#97CDE9]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Video Player Layout */}
        {item.type === 'video' ? (
          (() => {
            const videoSource = resolveSafeVideoSource(item.videoUrl);
            return (
              <div className="bg-[#0B1F2B] rounded-2xl overflow-hidden border border-[#1B4965] text-white shadow-lg">
                {videoSource?.kind === 'youtube' ? (
                  <div className="aspect-[16/9] w-full bg-black">
                    <iframe
                      src={videoSource.embedUrl}
                      title={item.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : videoSource?.kind === 'file' ? (
                  <div className="aspect-[16/9] w-full bg-black">
                    <video
                      src={videoSource.srcUrl}
                      controls
                      preload="metadata"
                      poster={item.image}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <SafeImage src={item.image} alt={item.title} aspectClass="aspect-[16/9]" />
                    <div className="absolute inset-0 bg-[#0B1F2B]/75 backdrop-blur-[1px] flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <span className="w-14 h-14 rounded-2xl bg-[#1B4965] border border-[#5FA8D3]/40 text-[#D4A843] inline-flex items-center justify-center">
                        <Video className="w-6 h-6" />
                      </span>
                      <div className="space-y-1.5 max-w-lg">
                        <p className="text-sm sm:text-base font-bold text-white">
                          {lang === 'ar'
                            ? 'لم يُرفع رابط الفيديو الرسمي بعد — محتوى التوعية متاح في الملخص أدناه'
                            : 'Official Video Link Pending Upload — Educational Summary Below'}
                        </p>
                        {item.videoDuration && (
                          <p className="inline-flex items-center gap-1.5 text-xs text-[#E0C279] tabular-nums">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'ar'
                                ? `المدة المخططة: ${item.videoDuration}`
                                : `Planned duration: ${item.videoDuration}`}
                            </span>
                          </p>
                        )}
                        <p className="text-xs text-slate-300 leading-relaxed flex items-center justify-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-[#5FA8D3] shrink-0" />
                          <span>
                            {lang === 'ar'
                              ? 'يمكن إضافة رابط يوتيوب أو ملف الفيديو المعتمد عبر لوحة إدارة المحتوى.'
                              : 'An official YouTube or MP4 video link can be attached via the Clinic Content Manager.'}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-3 bg-[#0B1F2B]">
                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed">{item.summary}</p>
                  {item.videoPreviewNote && (
                    <p className="text-xs text-[#97CDE9]">{item.videoPreviewNote}</p>
                  )}
                </div>
              </div>
            );
          })()
        ) : item.type === 'faq' ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              aria-expanded={faqOpen}
              onClick={() => setFaqOpen((p) => !p)}
              className="w-full px-6 py-5 text-start flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/70"
            >
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {item.title}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 transition-transform ${
                  faqOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {faqOpen && (
              <div className="p-6 text-base text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800">
                {item.faqAnswer}
              </div>
            )}
          </div>
        ) : (
          /* Article / Condition / Procedure Layout */
          <div className="space-y-8">
            <SafeImage
              src={item.image}
              alt={item.title}
              aspectClass="aspect-[16/9]"
              className="rounded-2xl border border-slate-200 dark:border-slate-800"
            />

            {/* Table of Contents */}
            {item.sections && item.sections.length > 1 && (
              <nav
                aria-label={lang === 'ar' ? 'محتويات المقال' : 'Table of contents'}
                className="bg-[#F0F7FB] dark:bg-[#143344]/60 rounded-2xl border border-[#BCE0EF] dark:border-[#1B4965] p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B4965] dark:text-[#97CDE9]">
                  <ListOrdered className="w-4 h-4 text-[#D4A843]" />
                  <span>{lang === 'ar' ? 'محتويات هذه المادة الطبية' : 'Article Sections'}</span>
                </div>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {item.sections.map((sec, idx) => (
                    <li key={idx}>
                      <a
                        href={`#section-${idx}`}
                        className="inline-flex items-baseline gap-2 text-slate-700 dark:text-slate-200 hover:text-[#1B4965] dark:hover:text-[#97CDE9] font-medium transition-colors"
                      >
                        <span className="font-mono text-xs font-bold text-[#9B7125] dark:text-[#E0C279] tabular-nums">
                          {idx + 1}.
                        </span>
                        <span>{sec.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 space-y-7">
              <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed border-b border-slate-100 dark:border-slate-800 pb-6">
                {item.summary}
              </p>

              {item.sections?.map((sec, idx) => (
                <section key={idx} id={`section-${idx}`} className="space-y-2.5 scroll-mt-24">
                  <h2 className="font-display font-bold text-xl text-[#1B4965] dark:text-[#97CDE9]">
                    {sec.heading}
                  </h2>
                  <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {sec.body}
                  </p>
                </section>
              ))}

              {/* Scientific References */}
              {item.references && item.references.length > 0 && (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    <BookOpen className="w-4 h-4 text-[#D4A843]" />
                    <span>{lang === 'ar' ? 'المراجع والإرشادات العلمية' : 'Clinical Guidelines & References'}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {item.references.map((ref, idx) => (
                      <li key={idx} className="flex flex-wrap items-baseline gap-1.5">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{ref.title}</span>
                        <span aria-hidden="true">—</span>
                        <span>{ref.source}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Medical Review & Disclaimer */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {lang === 'ar'
                      ? 'إخلاء مسؤولية طبية: هذا المحتوى التثقيفي مخصص للتوعية الصحية العامة ولا يغني بأي حال عن الفحص السريري أو التقييم الطبي المباشر.'
                      : 'Medical Disclaimer: This educational content is intended for general patient awareness and does not replace direct clinical evaluation or medical diagnosis.'}
                  </p>
                </div>
                <Link
                  to="/policies/medical-disclaimer"
                  className="font-bold text-[#1B4965] dark:text-[#97CDE9] hover:underline whitespace-nowrap shrink-0"
                >
                  {lang === 'ar' ? 'الإخلاء الطبي الكامل' : 'Full Medical Disclaimer'}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Linked Services & Booking CTA */}
        {(relatedServices.length > 0 || doctor) && (
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {lang === 'ar' ? 'الخدمات والطبيب المرتبط' : 'Related Services & Specialist'}
            </h2>
            <div className="flex flex-wrap gap-3">
              {relatedServices.map((srv) => (
                <Link
                  key={srv.id}
                  to={`/services/${srv.slug}`}
                  className="px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#5FA8D3] text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors"
                >
                  {srv.title}
                </Link>
              ))}
              <BookActionButton
                departmentId={item.departmentId}
                doctorId={item.doctorId}
                sourceLabel={item.title}
                className="px-5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
              >
                {t('common.bookNow')}
              </BookActionButton>
            </div>
          </section>
        )}

        {/* Related Materials */}
        {relatedItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              {lang === 'ar' ? 'مواد مرتبطة من المكتبة' : 'Related Library Materials'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/library/${rel.slug}`}
                  className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 hover:border-[#5FA8D3] transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-[#1B4965] dark:text-[#5FA8D3]">
                      {rel.typeLabel}
                    </span>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                      {rel.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9B7125] dark:text-[#E0C279] pt-2">
                    <span>{t('common.readMore')}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
};

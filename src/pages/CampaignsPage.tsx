import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useDataStore } from '../context/DataStoreContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { getFilterTabClass, ScrollableFilterBar } from '../components/ScrollableFilterBar';
import { CampaignStatus } from '../types/clinic';

export const CampaignsPage: React.FC = () => {
  const { lang, isRTL, t, campaigns, departments } = useLanguage();
  const { getCampaignBookedCount, getCampaignEffectiveStatus } = useDataStore();
  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all');
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const statusTabs: { key: 'all' | CampaignStatus; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'open', label: t('campaigns.status.open') },
    { key: 'full', label: t('campaigns.status.full') },
    { key: 'scheduled', label: t('campaigns.status.scheduled') },
    { key: 'ended', label: t('campaigns.status.ended') },
  ];

  const filteredCampaigns =
    statusFilter === 'all'
      ? campaigns
      : campaigns.filter((c) => getCampaignEffectiveStatus(c) === statusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: t('campaigns.title') }]} />
        <h1 className="font-display font-bold text-3xl text-[#1E293B] dark:text-[#F8FAFC]">{t('campaigns.title')}</h1>
        <p className="text-sm sm:text-base text-[#64748B] dark:text-[#CBD5E1] mt-2 max-w-2xl">
          {t('campaigns.subtitle')}
        </p>
      </div>

      {/* Campaign Status Filter Bar */}
      <ScrollableFilterBar ariaLabel={lang === 'ar' ? 'تصفية الحملات الطبية' : 'Filter medical campaigns'}>
        {statusTabs.map((tab) => {
          const count =
            tab.key === 'all'
              ? campaigns.length
              : campaigns.filter((c) => getCampaignEffectiveStatus(c) === tab.key).length;
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={getFilterTabClass(isActive)}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? 'text-[#97CDE9]' : 'text-slate-400'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </ScrollableFilterBar>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCampaigns.map((camp) => {
          const dept = departments.find((d) => d.id === camp.departmentId);
          const booked = getCampaignBookedCount(camp.id);
          const effectiveStatus = getCampaignEffectiveStatus(camp);
          const remaining = Math.max(0, camp.totalCapacity - booked);

          return (
            <Link
              key={camp.id}
              to={`/campaigns/${camp.slug}`}
              className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden flex flex-col justify-between hover:border-[#5FA8D3] transition-colors"
            >
              <div>
                <SafeImage src={camp.image} alt={camp.title} aspectClass="aspect-[16/9]" />
                <div className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        effectiveStatus === 'open'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : effectiveStatus === 'full'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {t(`campaigns.status.${effectiveStatus}`)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#3176A6] dark:text-[#97CDE9]">{dept?.nameAr}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#64748B] dark:text-slate-400">{camp.dayLabel}</span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC] group-hover:text-[#1B4965] dark:group-hover:text-[#97CDE9]">
                    {camp.title}
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">{camp.serviceSummary}</p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB]/80 dark:bg-[#0B1F2B]/80 flex items-center justify-between gap-2 text-xs">
                <span className="text-[#1E293B] dark:text-[#CBD5E1] font-medium tabular-nums">
                  {t('home.remainingSeats')}: <strong className="text-[#1B4965] dark:text-[#E0C279]">{remaining}</strong> / {camp.totalCapacity}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E293B] group-hover:bg-[#1B4965] text-[#1B4965] dark:text-[#97CDE9] group-hover:text-white border border-[#E2E8F0] dark:border-[#334155] group-hover:border-transparent font-bold shadow-2xs transition-all duration-200 whitespace-nowrap">
                  <span>{t('common.readMore')}</span>
                  <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const CampaignDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, campaigns, departments, doctors, localizedConfig } = useLanguage();
  const { getCampaignBookedCount, getCampaignEffectiveStatus, addCampaignBooking } = useDataStore();

  const campaign = campaigns.find((c) => c.slug === slug || c.id === slug);

  const [previewOverrideStatus, setPreviewOverrideStatus] = useState<CampaignStatus | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successRef, setSuccessRef] = useState<string | null>(null);

  if (!campaign) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#1E293B] dark:text-[#F8FAFC]">
          {lang === 'ar' ? 'الحملة غير متوفرة' : 'Campaign not found'}
        </h1>
        <Link to="/campaigns" className="inline-flex px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-semibold">
          {t('nav.campaigns')}
        </Link>
      </div>
    );
  }

  const dept = departments.find((d) => d.id === campaign.departmentId);
  const doctor = doctors.find((d) => d.id === campaign.doctorId);

  const bookedCount = getCampaignBookedCount(campaign.id);
  const computedStatus = getCampaignEffectiveStatus(campaign);

  const activeStatus = previewOverrideStatus || computedStatus;
  const remainingSeats =
    activeStatus === 'full' ? 0 : Math.max(0, campaign.totalCapacity - bookedCount);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 3 || phone.replace(/\D/g, '').length < 7) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال الاسم الكامل ورقم الهاتف الصحيح.'
          : 'Please enter a valid full name and phone number.'
      );
      return;
    }

    const refId = `CMP-${Math.floor(10000 + Math.random() * 90000)}`;
    const res = addCampaignBooking({
      referenceId: refId,
      campaignId: campaign.id,
      patientName: name.trim(),
      phone: phone.trim(),
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'confirmed',
    });

    if (!res.ok) {
      setErrorMsg(res.error || t('campaigns.details.fullMessage'));
      return;
    }

    setSuccessRef(refId);
    setName('');
    setPhone('');
    setNotes('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: t('campaigns.title'), to: '/campaigns' },
            { label: campaign.title },
          ]}
        />

        {/* Reviewer State Preview Bar */}
        <div className="mb-6 bg-[#F0F7FB] dark:bg-[#1E293B] rounded-xl border border-[#BCE0EF] dark:border-[#334155] p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#1E293B] dark:text-[#CBD5E1]">
            {t('campaigns.details.previewControls')}:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPreviewOverrideStatus(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                previewOverrideStatus === null
                  ? 'bg-[#1B4965] text-white border-[#1B4965]'
                  : 'bg-white dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#334155]'
              }`}
            >
              {lang === 'ar' ? 'الحالة الفعلية من البيانات' : 'Actual Data State'}
            </button>
            {(['open', 'full', 'scheduled', 'ended'] as CampaignStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setPreviewOverrideStatus(st);
                  setSuccessRef(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  previewOverrideStatus === st
                    ? 'bg-[#1B4965] text-white border-[#1B4965]'
                    : 'bg-white dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                {t(`campaigns.status.${st}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <SafeImage
              src={campaign.image}
              alt={campaign.title}
              aspectClass="aspect-[16/9]"
              className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155]"
            />

            <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    activeStatus === 'open'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : activeStatus === 'full'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {t(`campaigns.status.${activeStatus}`)}
                </span>
                {dept && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link to={`/departments/${dept.slug}`} className="text-[#3176A6] dark:text-[#97CDE9] font-medium hover:underline">
                      {dept.nameAr}
                    </Link>
                  </>
                )}
                {doctor && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link to={`/doctors/${doctor.slug}`} className="text-[#64748B] dark:text-[#CBD5E1] hover:underline">
                      {doctor.nameAr}
                    </Link>
                  </>
                )}
              </div>

              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] dark:text-[#F8FAFC]">
                {campaign.title}
              </h1>
              <p className="text-base text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">{campaign.serviceSummary}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm border-t border-slate-100 dark:border-slate-700/70">
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#D4A843]" />
                    {t('campaigns.details.day')}
                  </dt>
                  <dd className="font-semibold text-[#1E293B] dark:text-[#F8FAFC] mt-0.5">{campaign.dayLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">{t('campaigns.details.period')}</dt>
                  <dd className="font-semibold text-[#1E293B] dark:text-[#F8FAFC] mt-0.5">{campaign.periodLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5FA8D3]" />
                    {t('campaigns.details.location')}
                  </dt>
                  <dd className="text-[#1E293B] dark:text-[#CBD5E1] mt-0.5">{campaign.locationLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">{t('campaigns.details.registrationWindow')}</dt>
                  <dd className="text-[#1E293B] dark:text-[#CBD5E1] mt-0.5">{campaign.registrationWindow}</dd>
                </div>
              </dl>

              <div className="p-4 rounded-xl bg-[#F0F7FB] dark:bg-[#0B1F2B] border border-[#BCE0EF] dark:border-[#334155] space-y-1.5">
                <h2 className="font-display font-bold text-sm text-[#1B4965] dark:text-[#97CDE9]">
                  {t('campaigns.details.freeMeaning')}
                </h2>
                <p className="text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
                  {campaign.freeScopeExplanation}
                </p>
              </div>

              <ul className="space-y-2 text-sm text-[#64748B] dark:text-[#CBD5E1] list-disc list-inside">
                {campaign.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Registration & Capacity Sidebar */}
          <aside className="lg:col-span-5 bg-white dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] p-6 space-y-5">
            <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-700/70">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#64748B] dark:text-[#CBD5E1] inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3]" />
                  {t('campaigns.details.capacity')}
                </span>
                <span className="font-bold text-[#1E293B] dark:text-[#F8FAFC] tabular-nums">
                  {remainingSeats} / {campaign.totalCapacity}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1B4965] dark:bg-[#5FA8D3] transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(((campaign.totalCapacity - remainingSeats) / Math.max(1, campaign.totalCapacity)) * 100)
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">{localizedConfig.bookingRules.capacityPolicyNote}</p>
            </div>

            <h2 className="font-display font-bold text-xl text-[#1E293B] dark:text-[#F8FAFC]">
              {t('campaigns.details.registerTitle')}
            </h2>

            {successRef ? (
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t('campaigns.details.successMessage')}</span>
                </div>
                <p className="text-xs text-emerald-900 dark:text-emerald-100">
                  {t('booking.result.referenceLabel')}:{' '}
                  <strong className="font-mono" dir="ltr">{successRef}</strong>
                </p>
              </div>
            ) : activeStatus === 'open' ? (
              <form onSubmit={handleRegister} className="space-y-4">
                {errorMsg && (
                  <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    {errorMsg}
                  </p>
                )}
                <div>
                  <label htmlFor="cmp-name" className="block text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1] mb-1">
                    {t('booking.fields.patientName')} *
                  </label>
                  <input
                    id="cmp-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-phone" className="block text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1] mb-1">
                    {t('booking.fields.phone')} *
                  </label>
                  <input
                    id="cmp-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#F8FAFC] tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-note" className="block text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1] mb-1">
                    {t('booking.fields.notes')}
                  </label>
                  <textarea
                    id="cmp-note"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#F8FAFC]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-interactive w-full py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-semibold transition-colors"
                >
                  {t('common.submit')}
                </button>
              </form>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1F2B] border border-[#E2E8F0] dark:border-[#334155] text-sm text-[#1E293B] dark:text-[#CBD5E1] space-y-3">
                <p>
                  {activeStatus === 'full'
                    ? t('campaigns.details.fullMessage')
                    : activeStatus === 'scheduled'
                    ? t('campaigns.details.scheduledMessage')
                    : t('campaigns.details.endedMessage')}
                </p>
                <Link
                  to="/book"
                  className="inline-block text-xs font-semibold text-[#1B4965] dark:text-[#97CDE9] hover:underline"
                >
                  {t('nav.bookAppointment')}
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

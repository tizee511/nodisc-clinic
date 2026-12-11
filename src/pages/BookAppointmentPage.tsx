import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Info,
  Loader2,
  MessageSquare,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinic } from '../context/ClinicContext';
import { useDataStore } from '../context/DataStoreContext';
import { clinicLocationsData } from '../data/locations';
import {
  getBranchesForDepartment,
  isPubliclyPublished,
  matchesDepartment,
  matchesDoctorBranch,
} from '../utils/departmentRelations';
import {
  CustomSelect,
  SearchableSelect,
  toBranchOptions,
  toDoctorOptions,
} from '../components/ui/select';
import { DatePicker, PhoneInput, TextInput, Textarea } from '../components/ui/forms';
import { useFormValidation } from '../hooks/useFormValidation';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { WizardStepper } from '../components/WizardStepper';
import { AppointmentSubmission, DepartmentId } from '../types/clinic';

type WizardStep = 1 | 2 | 3;

interface BookingContactValues {
  patientName: string;
  phone: string;
  previousFileNumber: string;
  notes: string;
}

export const BookAppointmentPage: React.FC = () => {
  const { lang, isRTL, t, localizedConfig, departments, services, doctors } = useLanguage();
  const {
    bookingPrefill,
    clearBookingPrefill,
    lastAppointment,
    setLastAppointment,
    customerProfile,
  } = useClinic();
  const { scheduleSettings, appointments } = useDataStore();

  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<WizardStep>(1);

  // Step 1: Department (including "triage_unsure")
  const [departmentId, setDepartmentId] = useState<DepartmentId | ''>(
    bookingPrefill.departmentId || ''
  );
  const [departmentError, setDepartmentError] = useState<string>('');

  // Step 2: Branch (progressive), Doctor (optional), Date & Period
  const [branchId, setBranchId] = useState<string>(bookingPrefill.branchId || '');
  const [doctorId, setDoctorId] = useState<string>(bookingPrefill.doctorId || '');
  const [serviceId, setServiceId] = useState<string>(bookingPrefill.serviceId || '');
  const [preferredDay, setPreferredDay] = useState<string>('2026-11-28');
  const [preferredPeriod, setPreferredPeriod] = useState<string>(
    localizedConfig.bookingRules.periods[0]
  );
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({});

  // Step 3: Patient Details (touched-first validation + optional inline file lookup)
  const [showReturningLookup, setShowReturningLookup] = useState(false);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupState, setLookupState] = useState<'idle' | 'found' | 'not_found' | 'autofilled'>('idle');
  const [matchedRecord, setMatchedRecord] = useState<AppointmentSubmission | null>(null);

  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [prefillSource, setPrefillSource] = useState<string | undefined>(
    bookingPrefill.fromSourceLabel
  );

  const contactValidators = useMemo(
    () => ({
      patientName: (val: string) =>
        val.trim().length < 3 ? t('booking.errors.nameRequired') : undefined,
      phone: (val: string) =>
        val.replace(/\D/g, '').length < 7 ? t('booking.errors.phoneRequired') : undefined,
    }),
    [t]
  );

  const contactForm = useFormValidation<BookingContactValues>({
    initialValues: {
      patientName: customerProfile.fullName || '',
      phone: customerProfile.phone || '',
      previousFileNumber: '',
      notes: '',
    },
    validators: contactValidators,
  });

  // Apply bookingPrefill once when navigating from Department/Doctor/Service card
  useEffect(() => {
    if (
      bookingPrefill.departmentId ||
      bookingPrefill.branchId ||
      bookingPrefill.serviceId ||
      bookingPrefill.doctorId
    ) {
      if (bookingPrefill.departmentId) setDepartmentId(bookingPrefill.departmentId);
      if (bookingPrefill.branchId) setBranchId(bookingPrefill.branchId);
      if (bookingPrefill.serviceId) setServiceId(bookingPrefill.serviceId);
      if (bookingPrefill.doctorId) setDoctorId(bookingPrefill.doctorId);
      setPrefillSource(bookingPrefill.fromSourceLabel);
      setLastAppointment(null);
      clearBookingPrefill();
    }
  }, [bookingPrefill, clearBookingPrefill, setLastAppointment]);

  // Keep preferredPeriod aligned with active language labels
  useEffect(() => {
    if (!localizedConfig.bookingRules.periods.includes(preferredPeriod)) {
      setPreferredPeriod(localizedConfig.bookingRules.periods[0]);
    }
  }, [localizedConfig, preferredPeriod]);

  const isUnsureDepartment = departmentId === 'triage_unsure';
  const activeDepartmentObj = !isUnsureDepartment
    ? departments.find((d) => d.id === departmentId)
    : undefined;

  const availableBranches =
    departmentId && activeDepartmentObj
      ? getBranchesForDepartment(clinicLocationsData, activeDepartmentObj)
      : clinicLocationsData;

  const availableDoctors = doctors.filter((d) => {
    if (!isPubliclyPublished(d)) return false;
    if (departmentId && !isUnsureDepartment && !matchesDepartment(d, departmentId)) return false;
    if (branchId && !matchesDoctorBranch(d, branchId, clinicLocationsData)) return false;
    return true;
  });

  // Auto-select single branch silently when only 1 branch matches
  useEffect(() => {
    if (availableBranches.length === 1 && branchId !== availableBranches[0].id) {
      setBranchId(availableBranches[0].id);
    } else if (
      branchId &&
      availableBranches.length > 0 &&
      !availableBranches.some((b) => b.id === branchId)
    ) {
      setBranchId(availableBranches[0].id);
    }
  }, [availableBranches, branchId]);

  const closedDates = scheduleSettings.closedDates;

  const handleSelectDepartment = (val: DepartmentId) => {
    setDepartmentId(val);
    setDepartmentError('');
    if (val === 'triage_unsure') {
      setDoctorId('');
      setServiceId('');
      return;
    }
    const nextDept = departments.find((d) => d.id === val);
    const validBranches = nextDept
      ? getBranchesForDepartment(clinicLocationsData, nextDept)
      : clinicLocationsData;
    if (validBranches.length === 1) {
      setBranchId(validBranches[0].id);
    } else if (branchId && !validBranches.some((b) => b.id === branchId)) {
      setBranchId(validBranches[0]?.id || '');
    }
    if (doctorId) {
      const matchedDoc = doctors.find((d) => d.id === doctorId);
      if (matchedDoc && !matchesDepartment(matchedDoc, val)) {
        setDoctorId('');
      }
    }
  };

  const handleLookupExistingFile = () => {
    const raw = lookupInput.trim();
    if (!raw) return;
    const normalizedQuery = raw.toLowerCase();
    const queryDigits = raw.replace(/\D/g, '');

    const found = appointments.find((app) => {
      const fileMatch =
        app.previousFileNumber && app.previousFileNumber.toLowerCase() === normalizedQuery;
      const refMatch = app.referenceId.toLowerCase() === normalizedQuery;
      const phoneDigits = app.phone.replace(/\D/g, '');
      const phoneMatch =
        queryDigits.length >= 6 && phoneDigits.endsWith(queryDigits.slice(-9));
      return Boolean(fileMatch || refMatch || phoneMatch);
    });

    if (found) {
      setMatchedRecord(found);
      setLookupState('found');
      contactForm.setFieldValue(
        'previousFileNumber',
        found.previousFileNumber || raw.toUpperCase()
      );
    } else {
      setMatchedRecord(null);
      setLookupState('not_found');
      if (!contactForm.values.previousFileNumber.trim()) {
        contactForm.setFieldValue('previousFileNumber', raw);
      }
    }
  };

  const handleAutofillMatched = () => {
    if (!matchedRecord) return;
    contactForm.setFieldValue('patientName', matchedRecord.patientName);
    contactForm.setFieldValue('phone', matchedRecord.phone);
    if (matchedRecord.previousFileNumber) {
      contactForm.setFieldValue('previousFileNumber', matchedRecord.previousFileNumber);
    }
    setLookupState('autofilled');
  };

  const validateStep1 = (): boolean => {
    if (!departmentId) {
      setDepartmentError(t('booking.errors.departmentRequired'));
      return false;
    }
    setDepartmentError('');
    return true;
  };

  const validateStep2 = (): boolean => {
    const nextErr: Record<string, string> = {};
    if (!preferredDay) {
      nextErr.preferredDay = t('booking.errors.dayRequired');
    } else if (closedDates.includes(preferredDay)) {
      nextErr.preferredDay = t('booking.errors.unavailableDay');
    }
    if (!preferredPeriod) {
      nextErr.preferredPeriod = t('booking.errors.periodRequired');
    }
    setScheduleErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const goToNextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    if (currentStep < 3) {
      const next = (currentStep + 1) as WizardStep;
      setCurrentStep(next);
      setMaxReachedStep((prev) => (next > prev ? next : prev));
    }
  };

  const goToPrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as WizardStep);
    }
  };

  const jumpToStep = (target: WizardStep) => {
    if (target <= maxReachedStep || target < currentStep) {
      setCurrentStep(target);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    if (!validateStep1()) {
      setCurrentStep(1);
      return;
    }
    if (!validateStep2()) {
      setCurrentStep(2);
      return;
    }
    const contactValidation = contactForm.validateAll();
    if (!contactValidation.valid) {
      setCurrentStep(3);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const refId = `ND-${Math.floor(100000 + Math.random() * 900000)}`;
      const fallbackService =
        serviceId ||
        services.find((s) => !isUnsureDepartment && matchesDepartment(s, departmentId))?.id ||
        '';

      const submission: AppointmentSubmission = {
        referenceId: refId,
        departmentId: departmentId as DepartmentId,
        branchId: branchId || availableBranches[0]?.id || undefined,
        serviceId: fallbackService,
        doctorId: doctorId || '',
        visitType: contactForm.values.previousFileNumber.trim()
          ? localizedConfig.bookingRules.visitTypes[1] || localizedConfig.bookingRules.visitTypes[0]
          : localizedConfig.bookingRules.visitTypes[0],
        preferredDay,
        preferredPeriod,
        patientName: contactForm.values.patientName.trim(),
        phone: contactForm.values.phone.trim(),
        previousFileNumber: contactForm.values.previousFileNumber.trim() || undefined,
        notes: contactForm.values.notes.trim() || undefined,
        status: 'pending_review',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      setLastAppointment(submission);
      setIsSubmitting(false);
    }, 350);
  };

  const handleResetNewRequest = () => {
    setLastAppointment(null);
    setCurrentStep(1);
    setMaxReachedStep(1);
    setDepartmentError('');
    setScheduleErrors({});
    setSubmitError('');
  };

  const resolveDepartmentLabel = (depId: DepartmentId | '') => {
    if (!depId) return '—';
    if (depId === 'triage_unsure') return t('booking.wizard.unsureDeptTitle');
    const obj = departments.find((d) => d.id === depId);
    if (!obj) return depId;
    return lang === 'ar' ? obj.nameAr : obj.nameEn || obj.nameAr;
  };

  const selectedBranchObj = clinicLocationsData.find((b) => b.id === branchId);
  const selectedDoctorObj = doctors.find((d) => d.id === doctorId);

  const stepsMeta: { step: WizardStep; label: string }[] = [
    { step: 1, label: t('booking.wizard.steps.department') },
    { step: 2, label: t('booking.wizard.steps.schedule') },
    { step: 3, label: t('booking.wizard.steps.details') },
  ];

  const NextArrow = isRTL ? ArrowLeft : ArrowRight;
  const PrevArrow = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: t('booking.title') }]} />
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
          {t('booking.title')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          {t('booking.subtitle')}
        </p>
      </div>

      {lastAppointment ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 max-w-3xl space-y-6 shadow-xs">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className={`w-7 h-7 shrink-0 mt-0.5 ${
                lastAppointment.status === 'confirmed' ? 'text-emerald-600' : 'text-[#0284C7]'
              }`}
            />
            <div className="space-y-1">
              <span className="text-xs font-semibold text-[#0284C7]">
                {lastAppointment.status === 'confirmed'
                  ? t('booking.result.confirmedStatus')
                  : t('booking.result.pendingStatus')}
              </span>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                {lastAppointment.status === 'confirmed'
                  ? t('booking.result.confirmedTitle')
                  : t('booking.result.pendingTitle')}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {t('booking.result.pendingDesc')}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">
                {t('booking.result.referenceLabel')}
              </span>
              <span className="font-mono font-bold text-base text-[#0F4C5C] tabular-nums" dir="ltr">
                {lastAppointment.referenceId}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                {t('booking.fields.patientName')}
              </span>
              <span className="font-semibold text-slate-900">{lastAppointment.patientName}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                {t('booking.fields.department')}
              </span>
              <span className="font-medium text-slate-800">
                {resolveDepartmentLabel(lastAppointment.departmentId)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                {t('booking.fields.doctor')}
              </span>
              <span className="font-medium text-slate-800">
                {doctors.find((d) => d.id === lastAppointment.doctorId)?.nameAr ||
                  t('booking.wizard.noPreferredDoctor')}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                {t('booking.fields.preferredDay')}
              </span>
              <span className="font-medium text-slate-800 tabular-nums">
                {lastAppointment.confirmedDateTime ||
                  `${lastAppointment.preferredDay} · ${lastAppointment.preferredPeriod}`}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t('booking.fields.phone')}</span>
              <span className="font-mono font-medium text-slate-800 tabular-nums" dir="ltr">
                {lastAppointment.phone}
              </span>
            </div>
            {lastAppointment.previousFileNumber && (
              <div>
                <span className="text-xs text-slate-500 block">
                  {t('booking.fields.previousFileNumber')}
                </span>
                <span className="font-mono font-semibold text-[#0F4C5C]" dir="ltr">
                  {lastAppointment.previousFileNumber}
                </span>
              </div>
            )}
          </div>

          {lastAppointment.simulatedSmsText && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F4C5C]">
                <MessageSquare className="w-4 h-4" />
                <span>{t('booking.result.smsPreviewLabel')}</span>
              </div>
              <p className="text-sm text-slate-800 bg-white rounded-lg border border-sky-100 p-3.5 leading-relaxed">
                {lastAppointment.simulatedSmsText}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetNewRequest}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#0F4C5C] text-white text-sm font-semibold hover:bg-[#093542]"
            >
              {t('booking.result.newRequest')}
            </button>
            <Link
              to="/"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              {t('nav.home')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 3-Step Booking Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
          >
            <WizardStepper
              steps={stepsMeta}
              currentStep={currentStep}
              maxReachedStep={maxReachedStep}
              isStepCompleted={(step) =>
                (step < currentStep || step <= maxReachedStep) &&
                currentStep !== step &&
                ((step === 1 && Boolean(departmentId)) ||
                  (step === 2 && Boolean(preferredDay && preferredPeriod)) ||
                  step < currentStep)
              }
              onStepClick={jumpToStep}
              counterLabel={t('booking.wizard.stepCounter')
                .replace('{{current}}', String(currentStep))
                .replace('{{total}}', '3')}
            />

            <div className="p-5 sm:p-8 space-y-6">
              {prefillSource && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-[#093542] flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <span>
                    {t('booking.prefilledBanner')} ({prefillSource})
                  </span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {/* STEP 1: SELECT DEPARTMENT (OR UNSURE) */}
                {currentStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1.5">
                      <h2 className="font-display font-bold text-xl text-slate-900">
                        {t('booking.wizard.step1Title')}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {t('booking.wizard.step1Subtitle')}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {departments.map((dept) => {
                        const selected = departmentId === dept.id;
                        return (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => handleSelectDepartment(dept.id)}
                            aria-pressed={selected}
                            className={`text-start p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-3 cursor-pointer ${
                              selected
                                ? 'border-[#0F4C5C] bg-[#0F4C5C]/[0.04] ring-2 ring-[#0F4C5C]/15'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <span className="block font-bold text-sm text-slate-900">
                                {lang === 'ar' ? dept.nameAr : dept.nameEn || dept.nameAr}
                              </span>
                              <span className="block text-xs text-slate-500 line-clamp-2">
                                {lang === 'ar'
                                  ? dept.shortDesc
                                  : dept.shortDescEn || dept.shortDesc}
                              </span>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full border-2 inline-flex items-center justify-center shrink-0 mt-0.5 ${
                                selected
                                  ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                                  : 'border-slate-300'
                              }`}
                            >
                              {selected && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      })}

                      {/* Dedicated "Not sure which department" option */}
                      <button
                        type="button"
                        onClick={() => handleSelectDepartment('triage_unsure')}
                        aria-pressed={isUnsureDepartment}
                        className={`sm:col-span-2 text-start p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-3 cursor-pointer ${
                          isUnsureDepartment
                            ? 'border-[#0F4C5C] bg-[#0F4C5C]/[0.05] ring-2 ring-[#0F4C5C]/15'
                            : 'border-dashed border-slate-300 hover:border-[#0F4C5C]/60 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                              isUnsureDepartment
                                ? 'bg-[#0F4C5C] text-white'
                                : 'bg-white border border-slate-200 text-[#0F4C5C]'
                            }`}
                          >
                            <HelpCircle className="w-5 h-5" />
                          </span>
                          <div className="space-y-1 min-w-0">
                            <span className="block font-bold text-sm text-slate-900">
                              {t('booking.wizard.unsureDeptTitle')}
                            </span>
                            <span className="block text-xs text-slate-600 leading-relaxed">
                              {t('booking.wizard.unsureDeptDesc')}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border-2 inline-flex items-center justify-center shrink-0 mt-0.5 ${
                            isUnsureDepartment
                              ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                              : 'border-slate-300'
                          }`}
                        >
                          {isUnsureDepartment && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    </div>

                    {departmentError && (
                      <p className="text-xs sm:text-sm font-medium text-red-600 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{departmentError}</span>
                      </p>
                    )}
                  </motion.div>
                )}

                {/* STEP 2: SCHEDULE, OPTIONAL DOCTOR & PROGRESSIVE BRANCH */}
                {currentStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1.5">
                      <h2 className="font-display font-bold text-xl text-slate-900">
                        {t('booking.wizard.step2Title')}
                      </h2>
                      <p className="text-sm text-slate-600">{t('booking.wizard.step2Subtitle')}</p>
                    </div>

                    {/* Branch (only show selector if >1 valid branches; otherwise display compactly) */}
                    {availableBranches.length > 1 ? (
                      <CustomSelect
                        id="bk-branch"
                        label={lang === 'ar' ? 'الفرع' : 'Clinic Branch'}
                        value={branchId}
                        onChange={setBranchId}
                        options={toBranchOptions(availableBranches, lang)}
                      />
                    ) : availableBranches.length === 1 ? (
                      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
                        <Building2 className="w-4 h-4 text-[#0F4C5C] shrink-0" />
                        <span className="text-slate-500">
                          {t('booking.wizard.singleBranchNotice')}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {lang === 'ar'
                            ? availableBranches[0].nameAr
                            : availableBranches[0].nameEn}
                        </span>
                      </div>
                    ) : null}

                    {/* Doctor (optional, includes "No preferred physician") */}
                    {availableDoctors.length === 1 ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <Stethoscope className="w-4 h-4 text-[#0F4C5C] shrink-0" />
                          <span className="text-slate-500">
                            {t('booking.wizard.singleDoctorNotice')}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {lang === 'ar'
                              ? availableDoctors[0].nameAr
                              : availableDoctors[0].nameEn}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDoctorId(
                              doctorId === availableDoctors[0].id ? '' : availableDoctors[0].id
                            )
                          }
                          className="text-xs font-semibold text-[#0F4C5C] hover:underline"
                        >
                          {doctorId === availableDoctors[0].id
                            ? t('booking.wizard.noPreferredDoctor')
                            : lang === 'ar'
                            ? 'تعيين الطبيب'
                            : 'Select physician'}
                        </button>
                      </div>
                    ) : availableDoctors.length > 1 ? (
                      <SearchableSelect
                        id="bk-doctor"
                        clearable
                        label={`${t('booking.fields.doctor')} (${lang === 'ar' ? 'اختياري' : 'Optional'})`}
                        value={doctorId}
                        onChange={setDoctorId}
                        placeholder={t('booking.wizard.noPreferredDoctor')}
                        options={toDoctorOptions(
                          availableDoctors,
                          lang,
                          t('booking.wizard.noPreferredDoctor')
                        )}
                      />
                    ) : null}

                    {/* Preferred Date */}
                    <div className="max-w-sm">
                      <DatePicker
                        id="bk-day"
                        name="preferredDay"
                        required
                        label={t('booking.fields.preferredDay')}
                        value={preferredDay}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPreferredDay(val);
                          if (closedDates.includes(val)) {
                            setScheduleErrors((prev) => ({
                              ...prev,
                              preferredDay: t('booking.errors.unavailableDay'),
                            }));
                          } else {
                            setScheduleErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.preferredDay;
                              return copy;
                            });
                          }
                        }}
                        error={scheduleErrors.preferredDay}
                      />
                    </div>

                    {/* Preferred Period */}
                    <div className="space-y-2">
                      <label className="block text-xs sm:text-sm font-semibold text-[#1E293B]">
                        {t('booking.fields.preferredPeriod')} *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {localizedConfig.bookingRules.periods.map((period) => {
                          const selected = preferredPeriod === period;
                          return (
                            <button
                              key={period}
                              type="button"
                              onClick={() => {
                                setPreferredPeriod(period);
                                setScheduleErrors((prev) => {
                                  const copy = { ...prev };
                                  delete copy.preferredPeriod;
                                  return copy;
                                });
                              }}
                              className={`text-start p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                selected
                                  ? 'border-[#0F4C5C] bg-[#0F4C5C]/[0.04] ring-1 ring-[#0F4C5C]/20'
                                  : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 ${
                                    selected
                                      ? 'bg-[#0F4C5C] text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  <Clock className="w-4 h-4" />
                                </span>
                                <span className="font-semibold text-xs sm:text-sm text-slate-900">
                                  {period}
                                </span>
                              </div>
                              <span
                                className={`w-5 h-5 rounded-full border-2 inline-flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                                    : 'border-slate-300'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {scheduleErrors.preferredPeriod && (
                        <p className="text-xs text-red-600 mt-1">
                          {scheduleErrors.preferredPeriod}
                        </p>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200 text-xs text-[#0F4C5C] flex items-start gap-2.5">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0284C7]" />
                      <span className="leading-relaxed">
                        {t('booking.wizard.requestPendingNotice')}
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: PATIENT DETAILS & INLINE OPTIONAL RETURNING LOOKUP */}
                {currentStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1.5">
                      <h2 className="font-display font-bold text-xl text-slate-900">
                        {t('booking.wizard.step3Title')}
                      </h2>
                      <p className="text-sm text-slate-600">{t('booking.wizard.step3Subtitle')}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <TextInput
                        id="patientName"
                        name="patientName"
                        required
                        label={t('booking.fields.patientName')}
                        placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full name'}
                        value={contactForm.values.patientName}
                        onChange={(e) => contactForm.setFieldValue('patientName', e.target.value)}
                        onBlur={() => contactForm.setFieldTouched('patientName')}
                        error={contactForm.getFieldError('patientName')}
                      />

                      <PhoneInput
                        id="phone"
                        name="phone"
                        required
                        label={t('booking.fields.phone')}
                        value={contactForm.values.phone}
                        onChange={(e) => contactForm.setFieldValue('phone', e.target.value)}
                        onBlur={() => contactForm.setFieldTouched('phone')}
                        error={contactForm.getFieldError('phone')}
                      />

                      <div className="sm:col-span-2">
                        <Textarea
                          id="notes"
                          name="notes"
                          rows={3}
                          label={t('booking.fields.notes')}
                          value={contactForm.values.notes}
                          onChange={(e) => contactForm.setFieldValue('notes', e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Subtle Inline Returning Patient Lookup Toggle (not a separate step) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <button
                        type="button"
                        aria-expanded={showReturningLookup}
                        onClick={() => setShowReturningLookup((prev) => !prev)}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F4C5C] hover:underline"
                      >
                        <FileCheck2 className="w-4 h-4 shrink-0" />
                        <span>{t('booking.wizard.returningToggleLabel')}</span>
                      </button>

                      {showReturningLookup && (
                        <div className="space-y-3 pt-1">
                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                              type="text"
                              dir="ltr"
                              value={lookupInput}
                              onChange={(e) => {
                                setLookupInput(e.target.value);
                                contactForm.setFieldValue('previousFileNumber', e.target.value);
                                if (lookupState !== 'idle') setLookupState('idle');
                              }}
                              placeholder={t('booking.wizard.returningLookupPlaceholder')}
                              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                            />
                            <button
                              type="button"
                              onClick={handleLookupExistingFile}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#0F4C5C] hover:bg-[#093542] text-white text-xs sm:text-sm font-semibold shrink-0"
                            >
                              <Search className="w-4 h-4" />
                              <span>{t('booking.wizard.returningLookupBtn')}</span>
                            </button>
                          </div>

                          <p className="text-xs text-slate-500">
                            {t('booking.wizard.returningLookupHint')}
                          </p>

                          {lookupState === 'found' && matchedRecord && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-xs font-medium text-emerald-900">
                                {t('booking.wizard.returningMatchFound').replace(
                                  '{{name}}',
                                  matchedRecord.patientName
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={handleAutofillMatched}
                                className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold shrink-0"
                              >
                                {t('booking.wizard.returningAutofillBtn')}
                              </button>
                            </div>
                          )}

                          {lookupState === 'autofilled' && (
                            <p className="text-xs text-emerald-800 font-medium flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>{t('booking.wizard.returningAutofillDone')}</span>
                            </p>
                          )}

                          {lookupState === 'not_found' && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                              {t('booking.wizard.returningNoMatch')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Compact Appointment Summary Box above Submit */}
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                      <h3 className="text-xs font-bold text-slate-700">
                        {t('booking.wizard.reviewBoxTitle')}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-slate-700">
                        <div>
                          <span className="text-slate-500">{t('booking.fields.department')}: </span>
                          <span className="font-semibold text-slate-900">
                            {resolveDepartmentLabel(departmentId)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">{t('booking.fields.doctor')}: </span>
                          <span className="font-semibold text-slate-900">
                            {selectedDoctorObj?.nameAr || t('booking.wizard.noPreferredDoctor')}
                          </span>
                        </div>
                        {selectedBranchObj && (
                          <div>
                            <span className="text-slate-500">
                              {lang === 'ar' ? 'الفرع' : 'Branch'}:{' '}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {lang === 'ar' ? selectedBranchObj.nameAr : selectedBranchObj.nameEn}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-slate-500">
                            {t('booking.fields.preferredDay')}:{' '}
                          </span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {preferredDay} · {preferredPeriod}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step Footer Navigation */}
              <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <div className="w-full sm:w-auto">
                  {currentStep > 1 && (
                    <button
                      type="button"
                      onClick={goToPrevStep}
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
                    >
                      <PrevArrow className="w-4 h-4" />
                      <span>{t('booking.wizard.prevBtn')}</span>
                    </button>
                  )}
                </div>

                <div className="w-full sm:w-auto">
                  {currentStep < 3 ? (
                    <button
                      type="button"
                      onClick={goToNextStep}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0F4C5C] hover:bg-[#093542] text-white text-sm font-semibold transition-colors shadow-xs"
                    >
                      <span>{t('booking.wizard.nextBtn')}</span>
                      <NextArrow className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#0F4C5C] hover:bg-[#093542] disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-xs"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t('booking.submitting')}</span>
                        </>
                      ) : (
                        <>
                          <Calendar className="w-4 h-4" />
                          <span>{t('booking.submitButton')}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </form>

          {/* Live Summary Panel */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 lg:sticky lg:top-24 shadow-xs">
            <h2 className="font-display font-bold text-lg text-slate-900 border-b border-slate-100 pb-3">
              {t('booking.summaryTitle')}
            </h2>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{t('booking.fields.department')}</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">
                    {resolveDepartmentLabel(departmentId)}
                  </dd>
                </div>
                {currentStep !== 1 && (
                  <button
                    type="button"
                    onClick={() => jumpToStep(1)}
                    className="text-xs font-semibold text-[#0F4C5C] hover:underline shrink-0"
                  >
                    {t('booking.wizard.editStep')}
                  </button>
                )}
              </div>

              <div className="flex items-start justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="space-y-2 min-w-0">
                  {selectedBranchObj && (
                    <div>
                      <dt className="text-xs text-slate-500">
                        {lang === 'ar' ? 'الفرع' : 'Branch'}
                      </dt>
                      <dd className="text-xs font-medium text-slate-800 mt-0.5">
                        {lang === 'ar' ? selectedBranchObj.nameAr : selectedBranchObj.nameEn}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-xs text-slate-500">{t('booking.fields.doctor')}</dt>
                    <dd className="font-medium text-slate-800 mt-0.5">
                      {selectedDoctorObj?.nameAr || t('booking.wizard.noPreferredDoctor')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t('booking.fields.preferredDay')}</dt>
                    <dd className="text-slate-800 mt-0.5 tabular-nums">
                      {preferredDay || '—'} · {preferredPeriod}
                    </dd>
                  </div>
                </div>
                {maxReachedStep >= 2 && currentStep !== 2 && (
                  <button
                    type="button"
                    onClick={() => jumpToStep(2)}
                    className="text-xs font-semibold text-[#0F4C5C] hover:underline shrink-0"
                  >
                    {t('booking.wizard.editStep')}
                  </button>
                )}
              </div>

              {(contactForm.values.patientName.trim() || contactForm.values.phone.trim()) && (
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <dt className="text-xs text-slate-500">{t('booking.fields.patientName')}</dt>
                  <dd className="font-semibold text-slate-900">
                    {contactForm.values.patientName || '—'}
                  </dd>
                  {contactForm.values.phone.trim() && (
                    <dd className="text-xs font-mono text-slate-700 tabular-nums" dir="ltr">
                      {contactForm.values.phone}
                    </dd>
                  )}
                </div>
              )}
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  FilePlus2,
  Lock,
  Plus,
  Stethoscope,
  UserPlus,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  DataTable,
  DataTableColumn,
  DetailsDrawer,
  Modal,
  PageHeader,
  PermissionGuard,
  StatCard,
  ToastBanner,
} from '../../components/admin/ui';
import {
  CustomSelect,
  SearchableSelect,
  toBranchOptions,
  toDepartmentOptions,
  toDoctorOptions,
  toServiceOptions,
} from '../../components/ui/select';
import {
  NumberInput,
  PhoneInput,
  TextInput,
  Textarea,
} from '../../components/ui/forms';
import { CitySelect, GovernorateSelect } from '../../shared/components/forms';
import { useFormValidation } from '../../hooks/useFormValidation';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import { PatientRecord } from '../../types/adminErp';
import { DepartmentId } from '../../types/clinic';

interface NewPatientFormValues {
  fullName: string;
  phone: string;
  city: string;
  gender: '' | 'male' | 'female';
  birthYear: string;
  governorate: string;
  address: string;
  secondaryPhone: string;
  email: string;
  emergencyContact: string;
  adminNote: string;
}

const EMPTY_PATIENT_VALUES: NewPatientFormValues = {
  fullName: '',
  phone: '',
  city: '',
  gender: '',
  birthYear: '',
  governorate: '',
  address: '',
  secondaryPhone: '',
  email: '',
  emergencyContact: '',
  adminNote: '',
};

export const AdminPatientsEmrPage: React.FC<{ emrMode?: boolean }> = ({ emrMode = false }) => {
  const {
    patients,
    setPatients,
    visits,
    medicalNotes,
    referrals,
    followUps,
    branches,
    createClinicVisitAndInvoice,
    addMedicalNote,
  } = useAdminErp();
  const { hasPermission, departments, doctors, services, recordAudit } = useDataStore();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();

  const canViewEmr = hasPermission('view_emr');
  const canEditEmr = hasPermission('edit_emr');

  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
  const [newPatientOpen, setNewPatientOpen] = useState(false);
  const [showExtraDetails, setShowExtraDetails] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [emrNoteModalOpen, setEmrNoteModalOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const patientValidators = useMemo(
    () => ({
      fullName: (val: string) =>
        val.trim().length < 3
          ? lang === 'ar'
            ? 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).'
            : 'Please enter the full name (at least 3 characters).'
          : undefined,
      phone: (val: string) =>
        val.replace(/\D/g, '').length < 7
          ? lang === 'ar'
            ? 'يرجى إدخال رقم هاتف صحيح (7 أرقام على الأقل).'
            : 'Please enter a valid phone number (at least 7 digits).'
          : undefined,
      birthYear: (val: string) => {
        if (!val.trim()) return undefined;
        const n = Number(val);
        const currentYear = new Date().getFullYear();
        if (Number.isNaN(n) || n < 1900 || n > currentYear) {
          return lang === 'ar'
            ? `يرجى إدخال سنة ميلاد صحيحة (1900–${currentYear}).`
            : `Enter a valid birth year (1900–${currentYear}).`;
        }
        return undefined;
      },
      email: (val: string) => {
        if (!val.trim()) return undefined;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? undefined
          : lang === 'ar'
          ? 'صيغة البريد الإلكتروني غير صحيحة.'
          : 'Invalid email address.';
      },
    }),
    [lang]
  );

  const patientForm = useFormValidation<NewPatientFormValues>({
    initialValues: EMPTY_PATIENT_VALUES,
    validators: patientValidators,
  });

  // Visit + Invoice Form
  const [vPatientId, setVPatientId] = useState(patients[0]?.id || '');
  const [vBranchId, setVBranchId] = useState(branches[0]?.id || 'sanaa-ibn-sina-primary');
  const [vDeptId, setVDeptId] = useState<DepartmentId>('neurosurgery');
  const [vDoctorId, setVDoctorId] = useState(doctors[0]?.id || 'dr-mohammed-aljurbani');
  const [vServiceId, setVServiceId] = useState(services[0]?.id || 'srv-neuro-consult');
  const [vFee, setVFee] = useState(15000);
  const [vPaid, setVPaid] = useState(15000);
  const [vVisitType, setVVisitType] = useState('استشارة تخصصية');

  // Protected EMR Note Form
  const [emrVisitId, setEmrVisitId] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [clinicalFindings, setClinicalFindings] = useState('');
  const [assessment, setAssessment] = useState('');
  const [carePlan, setCarePlan] = useState('');
  const [painScore, setPainScore] = useState(5);

  const openNewPatientModal = () => {
    patientForm.resetForm(EMPTY_PATIENT_VALUES);
    setShowExtraDetails(false);
    setNewPatientOpen(true);
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    const res = patientForm.validateAll();
    if (!res.valid) return;

    const vals = patientForm.values;
    const num = Math.floor(2300 + Math.random() * 699);
    const parsedYear = vals.birthYear.trim() ? Number(vals.birthYear.trim()) : undefined;

    const created: PatientRecord = {
      id: `PAT-${num}`,
      fileNumber: `MR-${num}`,
      fullName: vals.fullName.trim(),
      phone: vals.phone.trim(),
      gender: vals.gender || undefined,
      birthYear: parsedYear,
      city: vals.city.trim() || undefined,
      governorate: vals.governorate.trim() || undefined,
      address: vals.address.trim() || undefined,
      secondaryPhone: vals.secondaryPhone.trim() || undefined,
      email: vals.email.trim() || undefined,
      emergencyContact: vals.emergencyContact.trim() || undefined,
      branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
      adminNote: vals.adminNote.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      totalVisits: 0,
      outstandingBalanceYER: 0,
    };

    setPatients((prev) => [created, ...prev]);
    recordAudit('المرضى', 'إنشاء ملف مريض جديد', created.fileNumber);
    patientForm.resetForm(EMPTY_PATIENT_VALUES);
    setShowExtraDetails(false);
    setNewPatientOpen(false);
    setToast({
      type: 'success',
      text: lang === 'ar' ? `تم إنشاء ملف المريض ${created.fileNumber}` : `Created ${created.fileNumber}`,
    });
  };

  const handleCreateVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const srv = services.find((s) => s.id === vServiceId);
    const res = createClinicVisitAndInvoice({
      patientId: vPatientId,
      branchId: vBranchId,
      departmentId: vDeptId,
      doctorId: vDoctorId,
      serviceId: vServiceId,
      serviceTitle: srv?.title || vVisitType,
      feeYER: Number(vFee),
      paidNowYER: Number(vPaid),
      visitType: vVisitType,
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error || 'تعذر تسجيل الزيارة' });
      return;
    }
    setVisitModalOpen(false);
    setToast({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم تسجيل الزيارة وإصدار فاتورة العيادة وتحديث القيد المحاسبي بنجاح.'
          : 'Visit created and posted to clinic invoices & double-entry ledger.',
    });
  };

  const handleSaveEmrNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    const visitId =
      emrVisitId ||
      visits.find((v) => v.patientId === selectedPatient.id)?.id ||
      `VIS-${Date.now().toString().slice(-4)}`;
    const res = addMedicalNote({
      visitId,
      patientId: selectedPatient.id,
      doctorId: vDoctorId,
      chiefComplaint,
      clinicalFindings,
      assessment,
      carePlan,
      vitals: { painScore },
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error || 'غير مصرح' });
      return;
    }
    setChiefComplaint('');
    setClinicalFindings('');
    setAssessment('');
    setCarePlan('');
    setEmrNoteModalOpen(false);
    setToast({
      type: 'success',
      text: lang === 'ar' ? 'تم توثيق الملاحظة السريرية في الملف الطبي.' : 'EMR note saved.',
    });
  };

  const formatPatientDemographics = (p: PatientRecord): string => {
    const parts: string[] = [];
    if (p.city) parts.push(p.city);
    if (p.gender) {
      parts.push(
        p.gender === 'male'
          ? lang === 'ar'
            ? 'ذكر'
            : 'Male'
          : lang === 'ar'
          ? 'أنثى'
          : 'Female'
      );
    }
    if (p.birthYear) {
      const age = Math.max(0, new Date().getFullYear() - p.birthYear);
      parts.push(lang === 'ar' ? `${age} سنة` : `${age} yrs`);
    }
    return parts.join(' · ') || (lang === 'ar' ? 'بيانات أساسية' : 'Basic profile');
  };

  const patientCols: DataTableColumn<PatientRecord>[] = [
    {
      key: 'fileNumber',
      headerAr: 'رقم الملف',
      headerEn: 'File #',
      sortable: true,
      sortValue: (p) => p.fileNumber,
      exportValue: (p) => p.fileNumber,
      render: (p) => (
        <span className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9] tabular-nums" dir="ltr">
          {p.fileNumber}
        </span>
      ),
    },
    {
      key: 'fullName',
      headerAr: 'اسم المريض',
      headerEn: 'Patient Name',
      sortable: true,
      sortValue: (p) => p.fullName,
      exportValue: (p) => p.fullName,
      render: (p) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{p.fullName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {formatPatientDemographics(p)}
          </p>
        </div>
      ),
    },
    {
      key: 'phone',
      headerAr: 'الهاتف',
      headerEn: 'Phone',
      exportValue: (p) => p.phone,
      render: (p) => (
        <span className="font-mono text-[11px]" dir="ltr">
          {p.phone}
        </span>
      ),
    },
    {
      key: 'visits',
      headerAr: 'الزيارات',
      headerEn: 'Visits',
      sortable: true,
      sortValue: (p) => p.totalVisits,
      exportValue: (p) => p.totalVisits,
      render: (p) => <span className="tabular-nums font-semibold">{p.totalVisits}</span>,
    },
    {
      key: 'balance',
      headerAr: 'الرصيد المستحق',
      headerEn: 'Balance',
      sortable: true,
      sortValue: (p) => p.outstandingBalanceYER,
      exportValue: (p) => p.outstandingBalanceYER,
      render: (p) => (
        <span
          className={`tabular-nums font-bold ${
            p.outstandingBalanceYER > 0
              ? 'text-amber-700 dark:text-[#D4A843]'
              : 'text-emerald-700 dark:text-emerald-400'
          }`}
        >
          {formatPrice(p.outstandingBalanceYER)}
        </span>
      ),
    },
    {
      key: 'action',
      headerAr: 'الملف',
      headerEn: 'Record',
      render: (p) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPatient(p);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#F0F7FB] dark:bg-[#173C52] text-[#1B4965] dark:text-[#97CDE9] text-xs font-semibold hover:opacity-90"
        >
          {canViewEmr
            ? lang === 'ar'
              ? 'فتح EMR والزيارات'
              : 'Open EMR'
            : lang === 'ar'
            ? 'عرض السجل الإداري'
            : 'View Admin File'}
        </button>
      ),
    },
  ];

  const requiredPerm = emrMode ? 'view_emr' : 'manage_patients';

  const patientVisits = selectedPatient
    ? visits.filter((v) => v.patientId === selectedPatient.id)
    : [];
  const patientNotes =
    selectedPatient && canViewEmr
      ? medicalNotes.filter((n) => n.patientId === selectedPatient.id)
      : [];
  const patientReferrals = selectedPatient
    ? referrals.filter((r) => r.patientId === selectedPatient.id)
    : [];
  const patientFollowUps = selectedPatient
    ? followUps.filter((f) => f.patientId === selectedPatient.id)
    : [];

  return (
    <AdminLayout
      titleAr={emrMode ? 'الملف الطبي السريري EMR' : 'سجل المرضى والزيارات'}
      titleEn={emrMode ? 'Protected Clinical EMR' : 'Patients Registry & Visits'}
    >
      <PermissionGuard
        permission={requiredPerm}
        fallbackTitleAr="الوصول للملفات الطبية محصور بالأطباء والطاقم المصرح له فقط"
        fallbackTitleEn="Clinical EMR access is strictly restricted to authorized medical roles"
      >
        {toast && (
          <ToastBanner
            type={toast.type}
            message={toast.text}
            onDismiss={() => setToast(null)}
          />
        )}

        <PageHeader
          titleAr={
            emrMode
              ? 'الملف الطبي الإلكتروني السري (EMR) — عزل سريري تام'
              : 'سجل المرضى المركزي والزيارات والفوترة'
          }
          titleEn={
            emrMode
              ? 'Protected Clinical EMR Notes & Assessments'
              : 'Central Patient Registry, Visits & Clinic Billing'
          }
          subtitleAr={
            canViewEmr
              ? 'الملاحظات السريرية مفصولة تمامًا عن البيانات التجارية وتظهر للأدوار الطبية فقط.'
              : 'تصفح الملفات الإدارية والزيارات وفواتير العيادة — الملاحظات السريرية محجوبة عن هذا الدور.'
          }
          subtitleEn={
            canViewEmr
              ? 'Clinical notes are separated from commercial/billing logs and gated by view_emr.'
              : 'Administrative & billing view only — clinical EMR notes are masked for your role.'
          }
          actions={
            <div className="flex flex-wrap gap-2">
              {hasPermission('manage_patients') && (
                <>
                  <button
                    type="button"
                    onClick={openNewPatientModal}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#243449]"
                  >
                    <UserPlus className="w-4 h-4 text-[#1B4965] dark:text-[#97CDE9]" />
                    <span>{lang === 'ar' ? 'ملف مريض جديد' : 'New Patient'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisitModalOpen(true)}
                    className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'تسجيل زيارة + فاتورة' : 'New Visit & Invoice'}</span>
                  </button>
                </>
              )}
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'ملفات المرضى المسجلة' : 'Registered Patients'}
            value={patients.length}
            icon={Users}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'إجمالي الزيارات الموثقة' : 'Documented Visits'}
            value={visits.length}
            icon={ClipboardCheck}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'الملاحظات الطبية EMR' : 'Clinical EMR Notes'}
            value={canViewEmr ? medicalNotes.length : '—'}
            subtitle={
              canViewEmr
                ? lang === 'ar'
                  ? 'صلاحية سريرية مفعلة'
                  : 'Clinical clearance active'
                : lang === 'ar'
                ? 'محجوب وفق RBAC'
                : 'Restricted by RBAC'
            }
            icon={Stethoscope}
            domain={canViewEmr ? 'pharmacy' : 'neutral'}
          />
        </div>

        <DataTable
          data={patients}
          columns={patientCols}
          rowKey={(p) => p.id}
          onRowClick={(p) => setSelectedPatient(p)}
          exportFilename="nodisc-patients"
          searchPlaceholderAr="ابحث بالاسم أو رقم الملف MR أو الهاتف..."
        />

        {/* Patient File + Protected EMR Drawer */}
        <DetailsDrawer
          open={!!selectedPatient}
          onClose={() => setSelectedPatient(null)}
          title={selectedPatient ? `${selectedPatient.fullName} (${selectedPatient.fileNumber})` : ''}
          subtitle={
            selectedPatient
              ? [selectedPatient.phone, selectedPatient.city, selectedPatient.governorate]
                  .filter(Boolean)
                  .join(' · ')
              : ''
          }
        >
          {selectedPatient && (
            <div className="space-y-5 text-xs">
              {/* Administrative Overview (Non-EMR) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#334155] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {lang === 'ar' ? 'البيانات الإدارية والزيارات' : 'Administrative Summary'}
                  </span>
                  <span className="tabular-nums font-bold text-[#1B4965] dark:text-[#97CDE9]">
                    {lang === 'ar'
                      ? `${selectedPatient.totalVisits} زيارات`
                      : `${selectedPatient.totalVisits} visits`}
                  </span>
                </div>
                {(selectedPatient.address || selectedPatient.secondaryPhone || selectedPatient.emergencyContact) && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                    {selectedPatient.address && (
                      <p>
                        {lang === 'ar' ? 'العنوان:' : 'Address:'} {selectedPatient.address}
                      </p>
                    )}
                    {selectedPatient.secondaryPhone && (
                      <p dir="ltr" className="text-start">
                        {lang === 'ar' ? 'هاتف إضافي:' : 'Alt phone:'} {selectedPatient.secondaryPhone}
                      </p>
                    )}
                    {selectedPatient.emergencyContact && (
                      <p>
                        {lang === 'ar' ? 'طوارئ:' : 'Emergency:'} {selectedPatient.emergencyContact}
                      </p>
                    )}
                  </div>
                )}
                {selectedPatient.adminNote && (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedPatient.adminNote}
                  </p>
                )}
              </div>

              {/* Visits History */}
              <div className="space-y-2">
                <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'سجل الزيارات والفواتير' : 'Visits & Billing'}
                </h4>
                {patientVisits.length === 0 ? (
                  <p className="text-slate-500">{lang === 'ar' ? 'لا توجد زيارات مسجلة.' : 'No visits yet.'}</p>
                ) : (
                  <div className="space-y-2">
                    {patientVisits.map((v) => (
                      <div
                        key={v.id}
                        className="p-3 rounded-xl border border-slate-200 dark:border-[#334155] space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white">{v.visitType}</span>
                          <span className="font-mono text-[11px] text-[#1B4965] dark:text-[#97CDE9]">
                            {v.visitDate}
                          </span>
                        </div>
                        {v.adminNote && (
                          <p className="text-slate-600 dark:text-slate-400">{v.adminNote}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Protected Clinical EMR Section */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#334155]">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3]" />
                    <span>{lang === 'ar' ? 'الملاحظات السريرية المحمية (EMR)' : 'Protected Clinical EMR'}</span>
                  </h4>
                  {canEditEmr && (
                    <button
                      type="button"
                      onClick={() => {
                        setEmrVisitId(patientVisits[0]?.id || '');
                        setEmrNoteModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#1B4965] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'إضافة تقييم سريري' : 'Add Clinical Note'}</span>
                    </button>
                  )}
                </div>

                {!canViewEmr ? (
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      {lang === 'ar'
                        ? 'بيانات الفحص السريري والتشخيص ومرفقات الأشعة معزولة ومحمية للأطباء والطاقم الطبي المصرح له فقط (view_emr).'
                        : 'Clinical findings, medical assessments, and imaging records are strictly isolated for authorized clinical staff (view_emr).'}
                    </p>
                  </div>
                ) : patientNotes.length === 0 ? (
                  <p className="text-slate-500">
                    {lang === 'ar' ? 'لا توجد ملاحظات سريرية مسجلة لهذا الملف.' : 'No clinical notes recorded.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedPatient.allergies && selectedPatient.allergies.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 font-semibold">
                        {lang === 'ar'
                          ? `حساسية مسجلة: ${selectedPatient.allergies.join('، ')}`
                          : `Allergies: ${selectedPatient.allergies.join(', ')}`}
                      </div>
                    )}
                    {patientNotes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3.5 rounded-xl bg-[#F0F7FB]/70 dark:bg-[#173C52]/40 border border-sky-200 dark:border-[#334155] space-y-2"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold">{note.id}</span>
                          <span>{note.createdAt}</span>
                        </div>
                        <p><strong className="text-slate-900 dark:text-white">{lang === 'ar' ? 'الشكوى:' : 'Chief Complaint:'}</strong> {note.chiefComplaint}</p>
                        <p><strong className="text-slate-900 dark:text-white">{lang === 'ar' ? 'الفحص:' : 'Findings:'}</strong> {note.clinicalFindings}</p>
                        <p><strong className="text-slate-900 dark:text-white">{lang === 'ar' ? 'التقييم:' : 'Assessment:'}</strong> {note.assessment}</p>
                        <p><strong className="text-slate-900 dark:text-white">{lang === 'ar' ? 'خطة الرعاية:' : 'Care Plan:'}</strong> {note.carePlan}</p>
                        {note.vitals?.painScore !== undefined && (
                          <p className="text-[11px] font-semibold text-[#1B4965] dark:text-[#97CDE9] tabular-nums">
                            {lang === 'ar' ? `مؤشر الألم: ${note.vitals.painScore}/10` : `Pain VAS: ${note.vitals.painScore}/10`}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Referrals & Follow-ups */}
              {(patientReferrals.length > 0 || patientFollowUps.length > 0) && (
                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-[#334155]">
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {lang === 'ar' ? 'التحويلات الداخلية والمتابعات' : 'Referrals & Follow-ups'}
                  </h4>
                  {patientReferrals.map((r) => (
                    <div key={r.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-[#334155]">
                      <p className="font-semibold text-[#1B4965] dark:text-[#97CDE9]">
                        {r.fromDepartmentId} → {r.toDepartmentId}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">{r.reason}</p>
                    </div>
                  ))}
                  {patientFollowUps.map((f) => (
                    <div key={f.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#334155]">
                      <p className="font-semibold">{f.dueDate} — {f.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DetailsDrawer>

        {/* Simplified New Patient Modal */}
        <Modal
          open={newPatientOpen}
          onClose={() => setNewPatientOpen(false)}
          title={lang === 'ar' ? 'إنشاء ملف مريض جديد' : 'Register New Patient'}
        >
          <form onSubmit={handleAddPatient} noValidate className="space-y-4">
            {/* Basic Details */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#1B4965] dark:text-[#97CDE9]">
                {lang === 'ar' ? 'البيانات الأساسية' : 'Basic Details'}
              </p>

              <TextInput
                id="pat-fullName"
                name="fullName"
                required
                size="sm"
                label={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                placeholder={lang === 'ar' ? 'الاسم الثلاثي أو الكامل' : 'Patient full name'}
                value={patientForm.values.fullName}
                onChange={(e) => patientForm.setFieldValue('fullName', e.target.value)}
                onBlur={() => patientForm.setFieldTouched('fullName')}
                error={patientForm.getFieldError('fullName')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PhoneInput
                  id="pat-phone"
                  name="phone"
                  required
                  size="sm"
                  label={lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
                  value={patientForm.values.phone}
                  onChange={(e) => patientForm.setFieldValue('phone', e.target.value)}
                  onBlur={() => patientForm.setFieldTouched('phone')}
                  error={patientForm.getFieldError('phone')}
                />
                <CitySelect
                  id="pat-city"
                  size="sm"
                  label={lang === 'ar' ? 'المدينة (اختياري)' : 'City (Optional)'}
                  value={patientForm.values.city}
                  onChange={(val) => patientForm.setFieldValue('city', val)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CustomSelect
                  id="pat-gender"
                  size="sm"
                  clearable
                  label={lang === 'ar' ? 'الجنس (اختياري)' : 'Gender (Optional)'}
                  placeholder={lang === 'ar' ? 'غير محدد' : 'Not specified'}
                  value={patientForm.values.gender}
                  onChange={(val) =>
                    patientForm.setFieldValue('gender', val as '' | 'male' | 'female')
                  }
                  options={[
                    { value: 'male', label: lang === 'ar' ? 'ذكر' : 'Male' },
                    { value: 'female', label: lang === 'ar' ? 'أنثى' : 'Female' },
                  ]}
                />
                <NumberInput
                  id="pat-birthYear"
                  name="birthYear"
                  size="sm"
                  min={1900}
                  max={new Date().getFullYear()}
                  placeholder={lang === 'ar' ? 'مثال: 1990 (اختياري)' : 'e.g. 1990 (optional)'}
                  label={lang === 'ar' ? 'سنة الميلاد (اختياري)' : 'Birth Year (Optional)'}
                  value={patientForm.values.birthYear}
                  onChange={(e) => patientForm.setFieldValue('birthYear', e.target.value)}
                  onBlur={() => patientForm.setFieldTouched('birthYear')}
                  error={patientForm.getFieldError('birthYear')}
                />
              </div>
            </div>

            {/* Collapsible Administrative Extra Details */}
            <div className="border-t border-slate-200 dark:border-[#334155] pt-3">
              <button
                type="button"
                aria-expanded={showExtraDetails}
                onClick={() => setShowExtraDetails((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1B4965] dark:hover:text-[#97CDE9] py-1"
              >
                <span>
                  {lang === 'ar'
                    ? 'البيانات الإضافية والإدارية (اختياري)'
                    : 'Additional Administrative Details (Optional)'}
                </span>
                {showExtraDetails ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {showExtraDetails && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <GovernorateSelect
                      id="pat-governorate"
                      size="sm"
                      label={lang === 'ar' ? 'المحافظة' : 'Governorate'}
                      value={patientForm.values.governorate}
                      onChange={(val) => patientForm.setFieldValue('governorate', val)}
                    />
                    <TextInput
                      id="pat-address"
                      name="address"
                      size="sm"
                      label={lang === 'ar' ? 'العنوان التفصيلي' : 'Address'}
                      value={patientForm.values.address}
                      onChange={(e) => patientForm.setFieldValue('address', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <PhoneInput
                      id="pat-secondaryPhone"
                      name="secondaryPhone"
                      size="sm"
                      label={lang === 'ar' ? 'هاتف إضافي' : 'Secondary Phone'}
                      value={patientForm.values.secondaryPhone}
                      onChange={(e) => patientForm.setFieldValue('secondaryPhone', e.target.value)}
                    />
                    <TextInput
                      id="pat-email"
                      name="email"
                      type="email"
                      dir="ltr"
                      size="sm"
                      label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                      value={patientForm.values.email}
                      onChange={(e) => patientForm.setFieldValue('email', e.target.value)}
                      onBlur={() => patientForm.setFieldTouched('email')}
                      error={patientForm.getFieldError('email')}
                    />
                  </div>

                  <TextInput
                    id="pat-emergencyContact"
                    name="emergencyContact"
                    size="sm"
                    label={lang === 'ar' ? 'جهة اتصال للطوارئ' : 'Emergency Contact'}
                    value={patientForm.values.emergencyContact}
                    onChange={(e) => patientForm.setFieldValue('emergencyContact', e.target.value)}
                  />

                  <Textarea
                    id="pat-adminNote"
                    name="adminNote"
                    size="sm"
                    rows={2}
                    label={lang === 'ar' ? 'ملاحظة إدارية (غير سريرية)' : 'Administrative Note'}
                    value={patientForm.values.adminNote}
                    onChange={(e) => patientForm.setFieldValue('adminNote', e.target.value)}
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold"
            >
              {lang === 'ar' ? 'حفظ ملف المريض' : 'Save Patient'}
            </button>
          </form>
        </Modal>

        {/* Register Visit + Clinic Invoice Modal */}
        <Modal
          open={visitModalOpen}
          onClose={() => setVisitModalOpen(false)}
          title={lang === 'ar' ? 'تسجيل زيارة عيادة وإصدار فاتورة' : 'Register Clinic Visit & Invoice'}
        >
          <form onSubmit={handleCreateVisit} className="space-y-3">
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'المريض' : 'Patient'}
              value={vPatientId}
              onChange={setVPatientId}
              options={patients.map((p) => ({
                value: p.id,
                label: p.fullName,
                subtitle: p.fileNumber,
                keywords: [p.fullName, p.fileNumber, p.phone],
              }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'الفرع' : 'Branch'}
                value={vBranchId}
                onChange={setVBranchId}
                options={toBranchOptions(branches, lang)}
              />
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'القسم' : 'Department'}
                value={vDeptId}
                onChange={(val) => setVDeptId(val as DepartmentId)}
                options={toDepartmentOptions(departments, lang)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SearchableSelect
                size="sm"
                clearable={false}
                label={lang === 'ar' ? 'الطبيب' : 'Doctor'}
                value={vDoctorId}
                onChange={setVDoctorId}
                options={toDoctorOptions(doctors, lang)}
              />
              <SearchableSelect
                size="sm"
                clearable={false}
                label={lang === 'ar' ? 'الخدمة' : 'Service'}
                value={vServiceId}
                onChange={setVServiceId}
                options={toServiceOptions(services, lang)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'رسوم الزيارة (ر.ي)' : 'Visit Fee (YER)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={vFee}
                  onChange={(e) => setVFee(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'المدفوع الآن (ر.ي)' : 'Paid Now (YER)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={vFee}
                  value={vPaid}
                  onChange={(e) => setVPaid(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {lang === 'ar' ? 'نوع الزيارة' : 'Visit Type'}
              </label>
              <input
                type="text"
                value={vVisitType}
                onChange={(e) => setVVisitType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'اعتماد الزيارة وترحيل الفاتورة ماليًا' : 'Post Visit & Financial Invoice'}
            </button>
          </form>
        </Modal>

        {/* Add Protected EMR Note Modal */}
        <Modal
          open={emrNoteModalOpen}
          onClose={() => setEmrNoteModalOpen(false)}
          title={lang === 'ar' ? 'إضافة تقييم وملاحظة سريرية (EMR)' : 'Add Clinical EMR Note'}
        >
          <form onSubmit={handleSaveEmrNote} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الشكوى الرئيسية' : 'Chief Complaint'}</label>
              <textarea rows={2} required value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'نتائج الفحص السريري' : 'Clinical Findings'}</label>
              <textarea rows={2} required value={clinicalFindings} onChange={(e) => setClinicalFindings(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'التقييم الطبي (بواسطة الطبيب)' : 'Physician Assessment'}</label>
              <textarea rows={2} required value={assessment} onChange={(e) => setAssessment(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'خطة الرعاية والمتابعة' : 'Care Plan'}</label>
              <textarea rows={2} required value={carePlan} onChange={(e) => setCarePlan(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'مؤشر الألم (0–10)' : 'Pain Score (0–10)'}</label>
              <input type="number" min={0} max={10} value={painScore} onChange={(e) => setPainScore(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ الملاحظة السريرية' : 'Save Clinical Note'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

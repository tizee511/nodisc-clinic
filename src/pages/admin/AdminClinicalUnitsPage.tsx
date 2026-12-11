import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, HeartPulse, Plus, Stethoscope } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  DataTable,
  DataTableColumn,
  Modal,
  PageHeader,
  PermissionGuard,
  StatCard,
  ToastBanner,
} from '../../components/admin/ui';
import { useAdminErp } from '../../context/AdminErpContext';
import { useLanguage } from '../../context/LanguageContext';
import { useClinic } from '../../context/ClinicContext';
import {
  PainProgramRecord,
  RehabSessionRecord,
  SurgicalCaseRecord,
} from '../../types/adminErp';
import { CustomSelect, SearchableSelect } from '../../components/ui/select';

export const AdminClinicalUnitsPage: React.FC = () => {
  const {
    patients,
    surgicalCases,
    setSurgicalCases,
    painPrograms,
    setPainPrograms,
    rehabSessions,
    setRehabSessions,
    branches,
  } = useAdminErp();
  const { lang } = useLanguage();
  const { formatPrice } = useClinic();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'surgical' | 'pain' | 'rehab'>(() => {
    const t = searchParams.get('tab');
    return t === 'pain' || t === 'rehab' ? t : 'surgical';
  });
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'surgical' || t === 'pain' || t === 'rehab') {
      setTab(t);
    }
  }, [searchParams]);
  const [toast, setToast] = useState<string | null>(null);
  const [caseModal, setCaseModal] = useState(false);

  const [cPatientId, setCPatientId] = useState(patients[0]?.id || 'PAT-2210');
  const [cProc, setCProc] = useState('');
  const [cDate, setCDate] = useState('2026-12-20');
  const [cFacility, setCFacility] = useState('المركز الجراحي التخصصي المتعاون — صنعاء');
  const [cCost, setCCost] = useState(400000);

  const patientName = (pid: string) =>
    patients.find((p) => p.id === pid)?.fullName || pid;

  const handleAddSurgicalCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cProc.trim()) return;
    const created: SurgicalCaseRecord = {
      id: `SRG-${Date.now().toString().slice(-4)}`,
      caseCode: `CASE-2026-${Math.floor(50 + Math.random() * 49)}`,
      patientId: cPatientId,
      branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
      surgeonId: 'dr-mohammed-aljurbani',
      procedureTitle: cProc.trim(),
      scheduledDate: cDate,
      hospitalFacility: cFacility,
      anesthesiaClearance: 'pending',
      stage: 'pre_op',
      estimatedCostYER: Number(cCost),
    };
    setSurgicalCases((prev) => [created, ...prev]);
    setCProc('');
    setCaseModal(false);
    setToast(lang === 'ar' ? `تم تسجيل ملف الحالة الجراحية ${created.caseCode}` : 'Surgical case added.');
  };

  const surgicalCols: DataTableColumn<SurgicalCaseRecord>[] = [
    {
      key: 'code',
      headerAr: 'رقم الحالة',
      headerEn: 'Case #',
      exportValue: (r) => r.caseCode,
      render: (r) => <span className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">{r.caseCode}</span>,
    },
    {
      key: 'patient',
      headerAr: 'المريض والإجراء',
      headerEn: 'Patient & Procedure',
      exportValue: (r) => `${patientName(r.patientId)} - ${r.procedureTitle}`,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{patientName(r.patientId)}</p>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{r.procedureTitle}</p>
        </div>
      ),
    },
    {
      key: 'date',
      headerAr: 'الموعد والمرفق',
      headerEn: 'Schedule & Facility',
      exportValue: (r) => r.scheduledDate,
      render: (r) => (
        <div>
          <p className="tabular-nums font-medium">{r.scheduledDate}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.hospitalFacility}</p>
        </div>
      ),
    },
    {
      key: 'cost',
      headerAr: 'التكلفة التقديرية',
      headerEn: 'Est. Cost',
      exportValue: (r) => r.estimatedCostYER,
      render: (r) => <span className="tabular-nums font-semibold">{formatPrice(r.estimatedCostYER)}</span>,
    },
    {
      key: 'stage',
      headerAr: 'المرحلة',
      headerEn: 'Stage',
      render: (r) => (
        <div className="min-w-[165px]">
          <CustomSelect
            ariaLabel={r.caseCode}
            size="sm"
            mobileBottomSheet={false}
            value={r.stage}
            onChange={(val) =>
              setSurgicalCases((prev) =>
                prev.map((x) =>
                  x.id === r.id ? { ...x, stage: val as SurgicalCaseRecord['stage'] } : x
                )
              )
            }
            options={[
              { value: 'pre_op', label: lang === 'ar' ? 'تجهيز قبل الجراحة' : 'Pre-Op' },
              { value: 'scheduled', label: lang === 'ar' ? 'مجدولة' : 'Scheduled' },
              { value: 'completed', label: lang === 'ar' ? 'منجزة' : 'Completed' },
              { value: 'post_op_rehab', label: lang === 'ar' ? 'تأهيل ما بعد الجراحة' : 'Post-Op Rehab' },
            ]}
          />
        </div>
      ),
    },
  ];

  const painCols: DataTableColumn<PainProgramRecord>[] = [
    {
      key: 'code',
      headerAr: 'رمز البرنامج',
      headerEn: 'Program #',
      exportValue: (r) => r.programCode,
      render: (r) => <span className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">{r.programCode}</span>,
    },
    {
      key: 'patient',
      headerAr: 'المريض والبروتوكول',
      headerEn: 'Patient & Protocol',
      exportValue: (r) => r.protocolName,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{patientName(r.patientId)}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.protocolName}</p>
        </div>
      ),
    },
    {
      key: 'vas',
      headerAr: 'تحسن مؤشر الألم VAS',
      headerEn: 'VAS Pain Improvement',
      exportValue: (r) => `${r.baselinePainScore} -> ${r.currentPainScore}`,
      render: (r) => (
        <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
          {r.baselinePainScore}/10 → {r.currentPainScore}/10
        </span>
      ),
    },
    {
      key: 'sessions',
      headerAr: 'الجلسات المنجزة',
      headerEn: 'Sessions',
      exportValue: (r) => `${r.sessionsCompleted}/${r.sessionsPlanned}`,
      render: (r) => (
        <span className="tabular-nums font-semibold">
          {r.sessionsCompleted} / {r.sessionsPlanned}
        </span>
      ),
    },
    {
      key: 'action',
      headerAr: 'تحديث الجلسة',
      headerEn: 'Log Session',
      render: (r) => (
        <button
          type="button"
          disabled={r.sessionsCompleted >= r.sessionsPlanned}
          onClick={() => {
            setPainPrograms((prev) =>
              prev.map((x) =>
                x.id === r.id
                  ? {
                      ...x,
                      sessionsCompleted: Math.min(x.sessionsPlanned, x.sessionsCompleted + 1),
                      currentPainScore: Math.max(1, x.currentPainScore - 1),
                      status:
                        x.sessionsCompleted + 1 >= x.sessionsPlanned ? 'completed' : 'active',
                    }
                  : x
              )
            );
            setToast(lang === 'ar' ? `تم تسجيل جلسة جديدة للبرنامج ${r.programCode}` : 'Pain session logged.');
          }}
          className="px-2.5 py-1 rounded-lg bg-[#1B4965] disabled:opacity-40 text-white text-xs font-semibold"
        >
          {lang === 'ar' ? '+ تسجيل جلسة' : '+ Log Session'}
        </button>
      ),
    },
  ];

  const rehabCols: DataTableColumn<RehabSessionRecord>[] = [
    {
      key: 'code',
      headerAr: 'رمز الجلسة',
      headerEn: 'Session #',
      exportValue: (r) => r.sessionCode,
      render: (r) => <span className="font-mono font-bold text-[#1B4965] dark:text-[#97CDE9]">{r.sessionCode}</span>,
    },
    {
      key: 'patient',
      headerAr: 'المريض والمنطقة المستهدفة',
      headerEn: 'Patient & Focus',
      exportValue: (r) => `${patientName(r.patientId)} - ${r.focusArea}`,
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{patientName(r.patientId)}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.focusArea} · {r.modality}</p>
        </div>
      ),
    },
    {
      key: 'therapist',
      headerAr: 'الأخصائي',
      headerEn: 'Therapist',
      exportValue: (r) => r.therapistName,
      render: (r) => <span>{r.therapistName}</span>,
    },
    {
      key: 'mobility',
      headerAr: 'درجة الحركة',
      headerEn: 'Mobility Score',
      exportValue: (r) => r.mobilityScore,
      render: (r) => <span className="tabular-nums font-bold text-[#006464] dark:text-[#6CBE45]">{r.mobilityScore}%</span>,
    },
    {
      key: 'status',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (r) => (
        <div className="min-w-[130px]">
          <CustomSelect
            ariaLabel={r.sessionCode}
            size="sm"
            mobileBottomSheet={false}
            value={r.status}
            onChange={(val) =>
              setRehabSessions((prev) =>
                prev.map((x) =>
                  x.id === r.id ? { ...x, status: val as RehabSessionRecord['status'] } : x
                )
              )
            }
            options={[
              { value: 'scheduled', label: lang === 'ar' ? 'مجدولة' : 'Scheduled' },
              { value: 'completed', label: lang === 'ar' ? 'مكتملة' : 'Completed' },
              { value: 'missed', label: lang === 'ar' ? 'متغيّب' : 'Missed' },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="الوحدات الطبية التخصصية" titleEn="Specialty Clinical Units">
      <PermissionGuard permission="manage_clinical_units">
        {toast && <ToastBanner message={toast} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="إدارة وحدات الجراحة والألم والتأهيل والشد الرقمي"
          titleEn="Neurosurgery Cases, Pain Management & Physiotherapy Units"
          subtitleAr="متابعة الحالات الجراحية، مؤشرات الألم VAS، وجلسات العلاج الطبيعي وإعادة التأهيل."
          subtitleEn="Track surgical cases, multimodal pain protocols, and digital traction rehab sessions."
          actions={
            <button
              type="button"
              onClick={() => setCaseModal(true)}
              className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة حالة جراحية' : 'New Surgical Case'}</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'حالات جراحة المخ والأعصاب' : 'Neurosurgery Cases'}
            value={surgicalCases.length}
            icon={Stethoscope}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'برامج علاج الألم النشطة' : 'Active Pain Programs'}
            value={painPrograms.length}
            icon={HeartPulse}
            domain="warning"
          />
          <StatCard
            title={lang === 'ar' ? 'جلسات التأهيل والشد الرقمي' : 'Rehab & Traction Sessions'}
            value={rehabSessions.length}
            icon={Activity}
            domain="pharmacy"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('surgical')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'surgical'
                ? 'bg-[#1B4965] text-white border-[#1B4965]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'وحدة الجراحة والعمود الفقري' : 'Neurosurgery Unit'}
          </button>
          <button
            type="button"
            onClick={() => setTab('pain')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'pain'
                ? 'bg-[#1B4965] text-white border-[#1B4965]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'وحدة علاج الألم (Mayo Standards)' : 'Pain Management Unit'}
          </button>
          <button
            type="button"
            onClick={() => setTab('rehab')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              tab === 'rehab'
                ? 'bg-[#1B4965] text-white border-[#1B4965]'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? 'التأهيل والشد الرقمي' : 'Physiotherapy & Traction'}
          </button>
        </div>

        {tab === 'surgical' && (
          <DataTable data={surgicalCases} columns={surgicalCols} rowKey={(r) => r.id} exportFilename="nodisc-surgical-cases" />
        )}
        {tab === 'pain' && (
          <DataTable data={painPrograms} columns={painCols} rowKey={(r) => r.id} exportFilename="nodisc-pain-programs" />
        )}
        {tab === 'rehab' && (
          <DataTable data={rehabSessions} columns={rehabCols} rowKey={(r) => r.id} exportFilename="nodisc-rehab-sessions" />
        )}

        <Modal
          open={caseModal}
          onClose={() => setCaseModal(false)}
          title={lang === 'ar' ? 'تسجيل ملف حالة جراحية' : 'Register Surgical Case'}
        >
          <form onSubmit={handleAddSurgicalCase} className="space-y-3">
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'المريض' : 'Patient'}
              value={cPatientId}
              onChange={setCPatientId}
              options={patients.map((p) => ({
                value: p.id,
                label: p.fullName,
                subtitle: p.fileNumber,
                keywords: [p.fullName, p.fileNumber, p.phone],
              }))}
            />
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الإجراء الجراحي' : 'Procedure'}</label>
              <input type="text" required value={cProc} onChange={(e) => setCProc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'التاريخ المخطط' : 'Scheduled Date'}</label>
                <input type="date" value={cDate} onChange={(e) => setCDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'التكلفة التقديرية (ر.ي)' : 'Estimated Cost'}</label>
                <input type="number" min={0} value={cCost} onChange={(e) => setCCost(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'المستشفى / المركز الجراحي' : 'Facility'}</label>
              <input type="text" value={cFacility} onChange={(e) => setCFacility(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ ملف الحالة' : 'Save Case'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

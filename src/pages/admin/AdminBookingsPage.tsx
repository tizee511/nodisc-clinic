import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MessageSquare,
  Plus,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Modal, ToastBanner } from '../../components/admin/ui';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { APPOINTMENT_STATUS_LABELS } from '../../utils/adminLabels';
import { matchesDepartment } from '../../utils/departmentRelations';
import { AppointmentStatus, AppointmentSubmission, DepartmentId } from '../../types/clinic';
import { PatientRecord } from '../../types/adminErp';
import {
  CustomSelect,
  SearchableSelect,
  toBranchOptions,
  toDepartmentOptions,
  toDoctorOptions,
  toServiceOptions,
} from '../../components/ui/select';
import { DatePicker, PhoneInput, TextInput, Textarea } from '../../components/ui/forms';
import { CitySelect } from '../../shared/components/forms';
import { useFormValidation } from '../../hooks/useFormValidation';

interface ReceptionBookingFormValues {
  newPatientName: string;
  newPatientPhone: string;
  newPatientCity: string;
  existingPatientId: string;
  departmentId: DepartmentId;
  branchId: string;
  doctorId: string;
  serviceId: string;
  preferredDay: string;
  preferredPeriod: string;
  internalNote: string;
}

export const AdminBookingsPage: React.FC = () => {
  const {
    appointments,
    addAppointment,
    updateAppointment,
    departments,
    doctors,
    services,
    scheduleSettings,
    hasPermission,
    recordAudit,
  } = useDataStore();
  const { patients, setPatients, branches } = useAdminErp();
  const { lang, localizedConfig } = useLanguage();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [viewMode, setViewMode] = useState<'table' | 'schedule'>('table');

  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [drawerDay, setDrawerDay] = useState('');
  const [drawerPeriod, setDrawerPeriod] = useState('');
  const [drawerTime, setDrawerTime] = useState('');
  const [drawerNote, setDrawerNote] = useState('');
  const [simulateSmsFail, setSimulateSmsFail] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pageToast, setPageToast] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Reception Quick Booking Modal
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('existing');

  const initialReceptionValues: ReceptionBookingFormValues = useMemo(
    () => ({
      newPatientName: '',
      newPatientPhone: '',
      newPatientCity: '',
      existingPatientId: patients[0]?.id || '',
      departmentId: departments[0]?.id || 'neurosurgery',
      branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
      doctorId: '',
      serviceId: '',
      preferredDay: new Date().toISOString().slice(0, 10),
      preferredPeriod: localizedConfig.bookingRules.periods[0],
      internalNote: '',
    }),
    [patients, departments, branches, localizedConfig]
  );

  const receptionValidators = useMemo(
    () => ({
      existingPatientId: (val: string) =>
        patientMode === 'existing' && !val
          ? lang === 'ar'
            ? 'يرجى اختيار المريض.'
            : 'Please select a patient.'
          : undefined,
      newPatientName: (val: string) =>
        patientMode === 'new' && val.trim().length < 3
          ? lang === 'ar'
            ? 'يرجى إدخال اسم المريض (3 أحرف على الأقل).'
            : 'Enter patient name (min 3 characters).'
          : undefined,
      newPatientPhone: (val: string) =>
        patientMode === 'new' && val.replace(/\D/g, '').length < 7
          ? lang === 'ar'
            ? 'يرجى إدخال رقم هاتف صحيح (7 أرقام على الأقل).'
            : 'Enter valid phone number (min 7 digits).'
          : undefined,
      preferredDay: (val: string) => {
        if (!val) return lang === 'ar' ? 'يرجى تحديد التاريخ.' : 'Select a date.';
        if (scheduleSettings.closedDates.includes(val)) {
          return lang === 'ar' ? 'التاريخ المحدد يوم إجازة.' : 'Selected date is closed.';
        }
        return undefined;
      },
    }),
    [patientMode, lang, scheduleSettings.closedDates]
  );

  const receptionForm = useFormValidation<ReceptionBookingFormValues>({
    initialValues: initialReceptionValues,
    validators: receptionValidators,
  });

  const canConfirm = hasPermission('confirm_bookings');
  const canManage = hasPermission('manage_bookings');

  const resolveDepartmentName = (deptId: DepartmentId) => {
    if (deptId === 'triage_unsure') {
      return lang === 'ar' ? 'غير محدد — فرز الاستقبال' : 'Unsure — Reception Triage';
    }
    const found = departments.find((d) => d.id === deptId);
    return found ? (lang === 'ar' ? found.nameAr : found.nameEn || found.nameAr) : deptId;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (deptFilter !== 'all' && a.departmentId !== deptFilter) return false;
      if (dateFilter && a.preferredDay !== dateFilter) return false;
      if (
        q &&
        !a.patientName.toLowerCase().includes(q) &&
        !a.phone.toLowerCase().includes(q) &&
        !a.referenceId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [appointments, query, statusFilter, deptFilter, dateFilter]);

  const selectedBooking = appointments.find((a) => a.referenceId === selectedRef) || null;

  const openDrawer = (app: AppointmentSubmission) => {
    setSelectedRef(app.referenceId);
    setDrawerDay(app.preferredDay);
    setDrawerPeriod(app.preferredPeriod);
    setDrawerTime(app.confirmedDateTime || `${app.preferredDay} · 10:30 صباحًا`);
    setDrawerNote(app.internalNote || '');
    setSimulateSmsFail(false);
    setFeedback(null);
  };

  const runAction = (
    nextStatus: AppointmentStatus,
    actionLabel: string,
    sendSms = false
  ) => {
    if (!selectedBooking) return;
    setFeedback(null);
    const res = updateAppointment(
      selectedBooking.referenceId,
      {
        status: nextStatus,
        preferredDay: drawerDay || selectedBooking.preferredDay,
        preferredPeriod: drawerPeriod || selectedBooking.preferredPeriod,
        confirmedDateTime: drawerTime || undefined,
        internalNote: drawerNote || undefined,
      },
      { sendSms, simulateSmsFail, actionLabel }
    );
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'تعذر تنفيذ الإجراء.' });
    } else {
      setFeedback({
        type: 'ok',
        text:
          sendSms && simulateSmsFail
            ? 'تم تأكيد الموعد بنجاح، ولكن تعذر إرسال SMS وتم وضع علامة متابعة اتصال.'
            : `${actionLabel} بنجاح.`,
      });
    }
  };

  const openReceptionModal = () => {
    setPatientMode(patients.length > 0 ? 'existing' : 'new');
    receptionForm.resetForm(initialReceptionValues);
    setReceptionOpen(true);
  };

  const handleReceptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fieldsToCheck: (keyof ReceptionBookingFormValues)[] =
      patientMode === 'existing'
        ? ['existingPatientId', 'preferredDay']
        : ['newPatientName', 'newPatientPhone', 'preferredDay'];

    const res = receptionForm.validateFields(fieldsToCheck);
    if (!res.valid) return;

    const vals = receptionForm.values;
    let patientName = '';
    let phone = '';
    let previousFileNumber: string | undefined;

    if (patientMode === 'existing') {
      const existing = patients.find((p) => p.id === vals.existingPatientId);
      if (!existing) return;
      patientName = existing.fullName;
      phone = existing.phone;
      previousFileNumber = existing.fileNumber;
    } else {
      const num = Math.floor(2400 + Math.random() * 599);
      const createdPatient: PatientRecord = {
        id: `PAT-${num}`,
        fileNumber: `MR-${num}`,
        fullName: vals.newPatientName.trim(),
        phone: vals.newPatientPhone.trim(),
        city: vals.newPatientCity.trim() || undefined,
        branchId: vals.branchId || branches[0]?.id || 'sanaa-ibn-sina-primary',
        createdAt: new Date().toISOString().slice(0, 10),
        totalVisits: 0,
        outstandingBalanceYER: 0,
      };
      setPatients((prev) => [createdPatient, ...prev]);
      patientName = createdPatient.fullName;
      phone = createdPatient.phone;
      previousFileNumber = createdPatient.fileNumber;
      recordAudit('المرضى', 'تسجيل مريض سريع من الاستقبال', createdPatient.fileNumber);
    }

    const refId = `ND-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const createdAppointment: AppointmentSubmission = {
      referenceId: refId,
      departmentId: vals.departmentId,
      branchId: vals.branchId || branches[0]?.id || undefined,
      serviceId: vals.serviceId || '',
      doctorId: vals.doctorId || '',
      visitType: localizedConfig.bookingRules.visitTypes[0],
      preferredDay: vals.preferredDay,
      preferredPeriod: vals.preferredPeriod,
      patientName,
      phone,
      previousFileNumber,
      internalNote: vals.internalNote.trim() || undefined,
      status: 'confirmed',
      confirmedDateTime: `${vals.preferredDay} · ${vals.preferredPeriod}`,
      createdAt: nowStamp,
      actionLog: [
        {
          time: nowStamp,
          actor: lang === 'ar' ? 'الاستقبال' : 'Reception Desk',
          action: lang === 'ar' ? 'حجز مباشر من مكتب الاستقبال' : 'Booked directly via Reception',
        },
      ],
    };

    addAppointment(createdAppointment);
    recordAudit('الحجوزات', 'حجز موعد من الاستقبال', `${refId} (${patientName})`);
    setReceptionOpen(false);
    setPageToast({
      type: 'success',
      text:
        lang === 'ar'
          ? `تم تسجيل الموعد ${refId} للمريض ${patientName} بنجاح.`
          : `Reception booking ${refId} created for ${patientName}.`,
    });
  };

  const receptionDoctors = useMemo(() => {
    const depId = receptionForm.values.departmentId;
    if (!depId || depId === 'triage_unsure') return doctors;
    return doctors.filter((d) => matchesDepartment(d, depId));
  }, [doctors, receptionForm.values.departmentId]);

  const receptionServices = useMemo(() => {
    const depId = receptionForm.values.departmentId;
    if (!depId || depId === 'triage_unsure') return services;
    return services.filter((s) => matchesDepartment(s, depId));
  }, [services, receptionForm.values.departmentId]);

  // Group by day for schedule view
  const groupedByDay = useMemo(() => {
    const map: Record<string, AppointmentSubmission[]> = {};
    filtered.forEach((a) => {
      map[a.preferredDay] = map[a.preferredDay] || [];
      map[a.preferredDay].push(a);
    });
    return Object.entries(map).sort(([d1], [d2]) => d1.localeCompare(d2));
  }, [filtered]);

  return (
    <AdminLayout titleAr="إدارة الحجوزات" titleEn="Bookings Management">
      {pageToast && (
        <ToastBanner
          type={pageToast.type}
          message={pageToast.text}
          onDismiss={() => setPageToast(null)}
        />
      )}

      {/* Filters & View Mode Toolbar */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="w-full lg:w-auto flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'ar' ? 'بحث بالاسم، الهاتف، أو المرجع...' : 'Search name, phone, ref...'
              }
              className="ps-9 pe-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] text-xs w-full"
            />
          </div>

          <CustomSelect
            ariaLabel={lang === 'ar' ? 'تصفية حسب القسم' : 'Filter by department'}
            size="sm"
            value={deptFilter}
            onChange={setDeptFilter}
            className="w-full sm:w-48"
            options={[
              { value: 'all', label: lang === 'ar' ? 'كل الأقسام' : 'All Departments' },
              {
                value: 'triage_unsure',
                label: lang === 'ar' ? 'فرز الاستقبال (غير محدد)' : 'Reception Triage',
              },
              ...toDepartmentOptions(departments, lang),
            ]}
          />

          <CustomSelect
            ariaLabel={lang === 'ar' ? 'تصفية حسب الحالة' : 'Filter by status'}
            size="sm"
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-44"
            options={[
              { value: 'all', label: lang === 'ar' ? 'كل الحالات' : 'All Statuses' },
              ...Object.entries(APPOINTMENT_STATUS_LABELS).map(([k, v]) => ({
                value: k,
                label: lang === 'ar' ? v.ar : v.en,
              })),
            ]}
          />

          <input
            type="date"
            aria-label={lang === 'ar' ? 'تصفية بالتاريخ' : 'Filter by date'}
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] text-xs tabular-nums"
          />

          {(query || statusFilter !== 'all' || deptFilter !== 'all' || dateFilter) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setDeptFilter('all');
                setDateFilter('');
              }}
              className="text-xs font-semibold text-[#0284C7] hover:underline px-2"
            >
              {lang === 'ar' ? 'إعادة ضبط' : 'Reset'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <button
              type="button"
              onClick={openReceptionModal}
              className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حجز موعد من الاستقبال' : 'Reception Booking'}</span>
            </button>
          )}

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-[#334155] p-0.5 bg-slate-50 dark:bg-[#0F172A]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F4C5C] dark:text-[#97CDE9] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'جدول' : 'Table'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('schedule')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'schedule'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F4C5C] dark:text-[#97CDE9] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'الجدول اليومي' : 'Schedule'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 dark:border-[#334155] text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">المرجع</th>
                  <th className="px-4 py-3 text-start font-semibold">المراجع</th>
                  <th className="px-4 py-3 text-start font-semibold">القسم والخدمة</th>
                  <th className="px-4 py-3 text-start font-semibold">الطبيب</th>
                  <th className="px-4 py-3 text-start font-semibold">التاريخ والفترة</th>
                  <th className="px-4 py-3 text-start font-semibold">الحالة</th>
                  <th className="px-4 py-3 text-end font-semibold">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                {filtered.map((app) => {
                  const srv = services.find((s) => s.id === app.serviceId);
                  const doc = doctors.find((d) => d.id === app.doctorId);
                  const st = APPOINTMENT_STATUS_LABELS[app.status];
                  return (
                    <tr key={app.referenceId} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#0F4C5C] dark:text-[#97CDE9] tabular-nums" dir="ltr">
                        {app.referenceId}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-900 dark:text-white block">{app.patientName}</span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums" dir="ltr">
                          {app.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800 dark:text-slate-200 block">
                          {resolveDepartmentName(app.departmentId)}
                        </span>
                        {srv?.title && (
                          <span className="text-[11px] text-slate-500">{srv.title}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {doc?.nameAr || (lang === 'ar' ? 'حسب القسم' : 'Assigned by dept')}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <span className="font-medium text-slate-800 dark:text-slate-200 block">{app.preferredDay}</span>
                        <span className="text-[11px] text-slate-500">{app.preferredPeriod}</span>
                      </td>
                      <td className="px-4 py-3 space-y-1">
                        <span className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium ${st.badgeClass}`}>
                          {lang === 'ar' ? st.ar : st.en}
                        </span>
                        {app.smsFollowUpRequired && (
                          <span className="block text-[10px] text-red-700 font-semibold">
                            يتطلب متابعة (تعذر SMS)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button
                          type="button"
                          onClick={() => openDrawer(app)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0F172A] hover:bg-[#0F4C5C] hover:text-white text-slate-800 dark:text-slate-200 font-semibold transition-colors"
                        >
                          {lang === 'ar' ? 'التفاصيل' : 'Manage'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      {lang === 'ar' ? 'لا توجد حجوزات مطابقة للمرشحات الحالية.' : 'No matching bookings.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Schedule Day View */
        <div className="space-y-4">
          {groupedByDay.map(([day, list]) => {
            const isClosed = scheduleSettings.closedDates.includes(day);
            return (
              <div key={day} className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#334155] pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#0F4C5C] dark:text-[#97CDE9]" />
                    <h2 className="font-display font-bold text-base text-slate-900 dark:text-white tabular-nums">
                      {day}
                    </h2>
                    {isClosed && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                        يوم مغلق في الإعدادات
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">{list.length} مواعيد</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((app) => {
                    const st = APPOINTMENT_STATUS_LABELS[app.status];
                    return (
                      <div
                        key={app.referenceId}
                        onClick={() => openDrawer(app)}
                        className="cursor-pointer p-3.5 rounded-lg border border-slate-200 dark:border-[#334155] hover:border-[#0F4C5C] bg-slate-50/50 dark:bg-[#0F172A]/60 space-y-2"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono font-bold text-[#0F4C5C] dark:text-[#97CDE9]" dir="ltr">
                            {app.referenceId}
                          </span>
                          <span className={`px-2 py-0.5 rounded border font-medium ${st.badgeClass}`}>
                            {lang === 'ar' ? st.ar : st.en}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">{app.patientName}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {resolveDepartmentName(app.departmentId)} · {app.preferredPeriod}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reception Quick Booking Modal */}
      <Modal
        open={receptionOpen}
        onClose={() => setReceptionOpen(false)}
        title={lang === 'ar' ? 'حجز موعد من الاستقبال' : 'Reception Quick Appointment Booking'}
      >
        <form onSubmit={handleReceptionSubmit} noValidate className="space-y-4">
          {/* Existing vs New Patient Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0F172A]">
            <button
              type="button"
              onClick={() => setPatientMode('existing')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                patientMode === 'existing'
                  ? 'bg-white dark:bg-[#1E293B] text-[#1B4965] dark:text-[#97CDE9] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang === 'ar' ? 'مريض مسجل' : 'Existing Patient'}
            </button>
            <button
              type="button"
              onClick={() => setPatientMode('new')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                patientMode === 'new'
                  ? 'bg-white dark:bg-[#1E293B] text-[#1B4965] dark:text-[#97CDE9] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang === 'ar' ? 'تسجيل مريض جديد' : 'Quick New Patient'}
            </button>
          </div>

          {patientMode === 'existing' ? (
            <SearchableSelect
              id="existingPatientId"
              size="sm"
              required
              clearable={false}
              label={lang === 'ar' ? 'اختر المريض من السجل' : 'Select Patient'}
              value={receptionForm.values.existingPatientId}
              onChange={(val) => receptionForm.setFieldValue('existingPatientId', val)}
              error={receptionForm.getFieldError('existingPatientId')}
              options={patients.map((p) => ({
                value: p.id,
                label: p.fullName,
                subtitle: `${p.fileNumber} · ${p.phone}`,
                keywords: [p.fullName, p.fileNumber, p.phone],
              }))}
            />
          ) : (
            <div className="space-y-3">
              <TextInput
                id="newPatientName"
                name="newPatientName"
                required
                size="sm"
                label={lang === 'ar' ? 'الاسم الكامل للمريض' : 'Patient Full Name'}
                value={receptionForm.values.newPatientName}
                onChange={(e) => receptionForm.setFieldValue('newPatientName', e.target.value)}
                onBlur={() => receptionForm.setFieldTouched('newPatientName')}
                error={receptionForm.getFieldError('newPatientName')}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PhoneInput
                  id="newPatientPhone"
                  name="newPatientPhone"
                  required
                  size="sm"
                  label={lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
                  value={receptionForm.values.newPatientPhone}
                  onChange={(e) => receptionForm.setFieldValue('newPatientPhone', e.target.value)}
                  onBlur={() => receptionForm.setFieldTouched('newPatientPhone')}
                  error={receptionForm.getFieldError('newPatientPhone')}
                />
                <CitySelect
                  id="rec-city"
                  size="sm"
                  label={lang === 'ar' ? 'المدينة (اختياري)' : 'City (Optional)'}
                  value={receptionForm.values.newPatientCity}
                  onChange={(val) => receptionForm.setFieldValue('newPatientCity', val)}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'القسم الطبي' : 'Department'}
              value={receptionForm.values.departmentId}
              onChange={(val) => {
                receptionForm.setFieldValue('departmentId', val as DepartmentId);
                receptionForm.setFieldValue('doctorId', '');
                receptionForm.setFieldValue('serviceId', '');
              }}
              options={[
                ...toDepartmentOptions(departments, lang),
                {
                  value: 'triage_unsure',
                  label: lang === 'ar' ? 'فرز وتحديد لاحقًا' : 'Triage / Unspecified',
                },
              ]}
            />
            {branches.length > 1 && (
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'الفرع' : 'Branch'}
                value={receptionForm.values.branchId}
                onChange={(val) => receptionForm.setFieldValue('branchId', val)}
                options={toBranchOptions(branches, lang)}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SearchableSelect
              size="sm"
              clearable
              label={lang === 'ar' ? 'الطبيب (اختياري)' : 'Doctor (Optional)'}
              placeholder={lang === 'ar' ? 'حسب المتاح بالقسم' : 'Any available'}
              value={receptionForm.values.doctorId}
              onChange={(val) => receptionForm.setFieldValue('doctorId', val)}
              options={toDoctorOptions(
                receptionDoctors,
                lang,
                lang === 'ar' ? 'حسب المتاح بالقسم' : 'Any available'
              )}
            />
            <SearchableSelect
              size="sm"
              clearable
              label={lang === 'ar' ? 'الخدمة (اختياري)' : 'Service (Optional)'}
              placeholder={lang === 'ar' ? 'تحديد عند الكشف' : 'Decide at visit'}
              value={receptionForm.values.serviceId}
              onChange={(val) => receptionForm.setFieldValue('serviceId', val)}
              options={toServiceOptions(
                receptionServices,
                lang,
                lang === 'ar' ? 'تحديد عند الكشف' : 'Decide at visit'
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DatePicker
              id="preferredDay"
              name="preferredDay"
              required
              size="sm"
              label={lang === 'ar' ? 'التاريخ' : 'Date'}
              value={receptionForm.values.preferredDay}
              onChange={(e) => receptionForm.setFieldValue('preferredDay', e.target.value)}
              onBlur={() => receptionForm.setFieldTouched('preferredDay')}
              error={receptionForm.getFieldError('preferredDay')}
            />
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الفترة' : 'Period'}
              value={receptionForm.values.preferredPeriod}
              onChange={(val) => receptionForm.setFieldValue('preferredPeriod', val)}
              options={localizedConfig.bookingRules.periods.map((p) => ({
                value: p,
                label: p,
              }))}
            />
          </div>

          <Textarea
            id="rec-internalNote"
            name="internalNote"
            size="sm"
            rows={2}
            label={lang === 'ar' ? 'ملاحظة الاستقبال (اختياري)' : 'Reception Note (Optional)'}
            value={receptionForm.values.internalNote}
            onChange={(e) => receptionForm.setFieldValue('internalNote', e.target.value)}
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold"
          >
            {lang === 'ar' ? 'تثبيت الحجز في الجدول' : 'Confirm Reception Booking'}
          </button>
        </form>
      </Modal>

      {/* Booking Detail Drawer */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end">
          <div className="bg-white dark:bg-[#1E293B] w-full max-w-lg h-full overflow-y-auto border-s border-slate-200 dark:border-[#334155] p-6 space-y-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-[#334155] pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#0284C7]" dir="ltr">
                  {selectedBooking.referenceId}
                </span>
                <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
                  {selectedBooking.patientName}
                </h2>
                <p className="font-mono text-xs text-slate-500 tabular-nums" dir="ltr">
                  {selectedBooking.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRef(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div
                className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Info Summary */}
            <div className="bg-slate-50 dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-[#334155] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">القسم:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {resolveDepartmentName(selectedBooking.departmentId)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">الخدمة:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {services.find((s) => s.id === selectedBooking.serviceId)?.title ||
                    (lang === 'ar' ? 'يُحدد عند الكشف' : 'Decided at visit')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">نوع الزيارة:</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedBooking.visitType}</span>
              </div>
              {selectedBooking.notes && (
                <div className="pt-2 border-t border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-300">
                  <span className="font-semibold block mb-0.5">ملاحظة المراجع:</span>
                  {selectedBooking.notes}
                </div>
              )}
            </div>

            {/* Schedule Controls */}
            {canManage && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  تحديد اليوم والفترة والموعد النهائي
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">اليوم</label>
                    <input
                      type="date"
                      value={drawerDay}
                      onChange={(e) => setDrawerDay(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">الساعة المعتمدة</label>
                    <input
                      type="text"
                      value={drawerTime}
                      onChange={(e) => setDrawerTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm"
                    />
                  </div>
                </div>
                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">الفترة</label>
                  <CustomSelect
                    ariaLabel="الفترة"
                    size="sm"
                    mobileBottomSheet={false}
                    value={drawerPeriod}
                    onChange={setDrawerPeriod}
                    options={[
                      {
                        value: 'الفترة الصباحية (09:00 – 01:30)',
                        label: 'الفترة الصباحية (09:00 – 01:30)',
                      },
                      {
                        value: 'الفترة المسائية (04:00 – 08:30)',
                        label: 'الفترة المسائية (04:00 – 08:30)',
                      },
                    ]}
                  />
                </div>
                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">ملاحظة داخلية للاستقبال</label>
                  <textarea
                    rows={2}
                    value={drawerNote}
                    onChange={(e) => setDrawerNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm"
                  />
                </div>

                {canConfirm && (
                  <label className="flex items-center gap-2 p-3 rounded-lg bg-red-50/70 border border-red-200 text-xs text-red-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateSmsFail}
                      onChange={(e) => setSimulateSmsFail(e.target.checked)}
                    />
                    <span>محاكاة تعذر إرسال SMS عند التأكيد (لا يمنع التأكيد ويسجل تنبيه متابعة)</span>
                  </label>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {canConfirm && (
                    <button
                      type="button"
                      onClick={() => runAction('confirmed', 'تأكيد الموعد وإصدار إشعار SMS', true)}
                      className="col-span-2 py-2.5 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#093542] text-white text-xs font-semibold"
                    >
                      تأكيد الموعد وإرسال SMS
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => runAction('needs_revision', 'اقتراح موعد بديل للمراجع')}
                    className="py-2 px-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold"
                  >
                    اقتراح وقت بديل
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction('attended', 'تسجيل حضور المراجع')}
                    className="py-2 px-3 rounded-lg border border-teal-300 bg-teal-50 text-teal-900 text-xs font-semibold"
                  >
                    حضر المراجع
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction('no_show', 'تسجيل عدم الحضور')}
                    className="py-2 px-3 rounded-lg border border-orange-300 bg-orange-50 text-orange-900 text-xs font-semibold"
                  >
                    لم يحضر
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction('cancelled', 'إلغاء الموعد')}
                    className="py-2 px-3 rounded-lg border border-red-300 bg-red-50 text-red-800 text-xs font-semibold"
                  >
                    إلغاء الموعد
                  </button>
                </div>
              </div>
            )}

            {/* Simulated SMS Preview */}
            {selectedBooking.simulatedSmsText && (
              <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F4C5C]">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>آخر رسالة SMS محاكاة</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{selectedBooking.simulatedSmsText}</p>
              </div>
            )}

            {/* Action Log */}
            <div className="space-y-2 border-t border-slate-200 dark:border-[#334155] pt-4">
              <h3 className="font-display font-bold text-xs text-slate-700 dark:text-slate-300">سجل الإجراءات على الطلب</h3>
              <ul className="space-y-2 text-xs">
                {(selectedBooking.actionLog || []).map((log, i) => (
                  <li key={i} className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-[#334155]">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{log.actor}</span>
                      <span className="tabular-nums">{log.time}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">{log.action}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

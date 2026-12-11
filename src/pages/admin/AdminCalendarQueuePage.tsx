import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock, Plus, UserCheck } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Modal,
  PageHeader,
  PermissionGuard,
  StatCard,
  ToastBanner,
} from '../../components/admin/ui';
import { useAdminErp } from '../../context/AdminErpContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { checkAppointmentConflict } from '../../services/erpEngines';
import { APPOINTMENT_STATUS_LABELS } from '../../utils/adminLabels';
import { WaitingQueueItem } from '../../types/adminErp';
import { DepartmentId } from '../../types/clinic';
import {
  CustomSelect,
  SearchableSelect,
  toDepartmentOptions,
  toDoctorOptions,
} from '../../components/ui/select';

export const AdminCalendarQueuePage: React.FC = () => {
  const { appointments, scheduleSettings, departments, doctors, updateAppointment } = useDataStore();
  const { waitingQueue, setWaitingQueue, branches } = useAdminErp();
  const { lang } = useLanguage();

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [selectedDate, setSelectedDate] = useState<string>(
    appointments[0]?.preferredDay || new Date().toISOString().slice(0, 10)
  );
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [queueModal, setQueueModal] = useState(false);

  const [qPatientName, setQPatientName] = useState('');
  const [qDeptId, setQDeptId] = useState<DepartmentId>('neurosurgery');
  const [qDoctorId, setQDoctorId] = useState(doctors[0]?.id || 'dr-mohammed-aljurbani');
  const [qPriority, setQPriority] = useState<'normal' | 'urgent'>('normal');

  const uniqueDays = useMemo(() => {
    const days = Array.from(new Set(appointments.map((a) => a.preferredDay))).sort();
    return days.length > 0 ? days : [selectedDate];
  }, [appointments, selectedDate]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (selectedDept !== 'all' && a.departmentId !== selectedDept) return false;
      if (viewMode === 'day') return a.preferredDay === selectedDate;
      return true;
    });
  }, [appointments, selectedDept, viewMode, selectedDate]);

  const handleQuickConfirm = (referenceId: string) => {
    const target = appointments.find((a) => a.referenceId === referenceId);
    if (!target) return;
    const conflict = checkAppointmentConflict(appointments, scheduleSettings, {
      referenceId: target.referenceId,
      departmentId: target.departmentId,
      doctorId: target.doctorId,
      preferredDay: target.preferredDay,
      preferredPeriod: target.preferredPeriod,
      confirmedDateTime: target.confirmedDateTime,
    });
    if (!conflict.ok) {
      setToast({ type: 'error', text: conflict.error || 'تعارض موعد' });
      return;
    }
    const res = updateAppointment(referenceId, { status: 'confirmed' }, { actionLabel: 'تأكيد من التقويم' });
    if (!res.ok) {
      setToast({ type: 'error', text: res.error || 'تعذر التأكيد' });
      return;
    }
    setToast({ type: 'success', text: lang === 'ar' ? `تم تأكيد الموعد ${referenceId}` : `Confirmed ${referenceId}` });
  };

  const handleCheckInToQueue = (patientName: string, deptId: DepartmentId, doctorId: string, appointmentRef?: string) => {
    const ticket = `${deptId.slice(0, 1).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const item: WaitingQueueItem = {
      id: `QUE-${Date.now().toString().slice(-4)}`,
      ticketNumber: ticket,
      appointmentRef,
      patientName,
      branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
      departmentId: deptId,
      doctorId,
      checkedInAt: new Date().toTimeString().slice(0, 5),
      priority: 'normal',
      status: 'waiting',
    };
    setWaitingQueue((prev) => [item, ...prev]);
    setToast({
      type: 'success',
      text: lang === 'ar' ? `تم إصدار تذكرة انتظار ${ticket} للمريض ${patientName}` : `Ticket ${ticket} issued.`,
    });
  };

  const handleAddWalkInQueue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qPatientName.trim()) return;
    const ticket = `${qDeptId.slice(0, 1).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    setWaitingQueue((prev) => [
      {
        id: `QUE-${Date.now().toString().slice(-4)}`,
        ticketNumber: ticket,
        patientName: qPatientName.trim(),
        branchId: branches[0]?.id || 'sanaa-ibn-sina-primary',
        departmentId: qDeptId,
        doctorId: qDoctorId,
        checkedInAt: new Date().toTimeString().slice(0, 5),
        priority: qPriority,
        status: 'waiting',
      },
      ...prev,
    ]);
    setQPatientName('');
    setQueueModal(false);
  };

  return (
    <AdminLayout titleAr="التقويم وقوائم الانتظار" titleEn="Calendar & Waiting Queue">
      <PermissionGuard permission="manage_bookings">
        {toast && <ToastBanner type={toast.type} message={toast.text} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="تقويم المواعيد التفاعلي ولوحة الانتظار الحية"
          titleEn="Interactive Schedule Calendar & Live Waiting Queue"
          subtitleAr="عرض يومي وأسبوعي وشهري مع فحص التعارض وإدارة تذاكر الحضور في العيادة."
          subtitleEn="Day/Week/Month calendar with doctor conflict checking and waiting room queue."
          actions={
            <button
              type="button"
              onClick={() => setQueueModal(true)}
              className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة لقائمة الانتظار' : 'Check-in Walk-in'}</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'مواعيد في العرض الحالي' : 'Displayed Appointments'}
            value={filteredAppointments.length}
            icon={CalendarDays}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'في الانتظار / النداء' : 'Waiting / Called'}
            value={waitingQueue.filter((q) => q.status === 'waiting' || q.status === 'called').length}
            icon={Clock}
            domain="warning"
          />
          <StatCard
            title={lang === 'ar' ? 'داخل غرف الكشف الآن' : 'In Consultation Room'}
            value={waitingQueue.filter((q) => q.status === 'in_room').length}
            icon={UserCheck}
            domain="pharmacy"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Calendar Panel */}
          <div className="xl:col-span-7 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#334155] pb-3">
              <div className="flex gap-1.5">
                {(['day', 'week', 'month'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setViewMode(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      viewMode === m
                        ? 'bg-[#1B4965] text-white border-[#1B4965]'
                        : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                    }`}
                  >
                    {m === 'day'
                      ? lang === 'ar'
                        ? 'يومي'
                        : 'Day'
                      : m === 'week'
                      ? lang === 'ar'
                        ? 'أسبوعي'
                        : 'Week'
                      : lang === 'ar'
                      ? 'شهري'
                      : 'Month'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {viewMode === 'day' && (
                  <div className="min-w-[140px]">
                    <CustomSelect
                      ariaLabel="Select date"
                      size="sm"
                      mobileBottomSheet={false}
                      value={selectedDate}
                      onChange={setSelectedDate}
                      options={uniqueDays.map((d) => ({ value: d, label: d }))}
                    />
                  </div>
                )}
                <div className="min-w-[175px]">
                  <CustomSelect
                    ariaLabel="Filter department"
                    size="sm"
                    mobileBottomSheet={false}
                    value={selectedDept === 'all' ? '' : selectedDept}
                    onChange={(val) => setSelectedDept(val || 'all')}
                    options={toDepartmentOptions(
                      departments,
                      lang,
                      lang === 'ar' ? 'جميع الأقسام' : 'All Departments'
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredAppointments.map((app) => {
                const st = APPOINTMENT_STATUS_LABELS[app.status];
                const dept = departments.find((d) => d.id === app.departmentId);
                return (
                  <div
                    key={app.referenceId}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-[#334155] flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#243449]"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#1B4965] dark:text-[#97CDE9]" dir="ltr">
                          {app.referenceId}
                        </span>
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${st.badgeClass}`}>
                          {lang === 'ar' ? st.ar : st.en}
                        </span>
                      </div>
                      <p className="font-bold text-xs text-slate-900 dark:text-white">{app.patientName}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {app.preferredDay} · {app.preferredPeriod} · {dept?.[lang === 'ar' ? 'nameAr' : 'nameEn']}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {app.status === 'pending_review' && (
                        <button
                          type="button"
                          onClick={() => handleQuickConfirm(app.referenceId)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1B4965] text-white text-[11px] font-semibold"
                        >
                          {lang === 'ar' ? 'تأكيد الموعد' : 'Confirm'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleCheckInToQueue(
                            app.patientName,
                            app.departmentId,
                            app.doctorId,
                            app.referenceId
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#173C52]"
                      >
                        {lang === 'ar' ? 'تسجيل حضور' : 'Check In'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Waiting Queue Panel */}
          <div className="xl:col-span-5 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-4 shadow-xs">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {lang === 'ar' ? 'طابور الانتظار وغرف الكشف اليومي' : 'Live Waiting Room Queue'}
            </h2>
            <div className="space-y-3">
              {waitingQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-[#334155] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#0B1F2B] text-[#D4A843] font-mono font-bold text-xs tabular-nums">
                        {item.ticketNumber}
                      </span>
                      <div>
                        <p className="font-bold text-xs text-slate-900 dark:text-white">
                          {item.patientName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {lang === 'ar' ? `وصول: ${item.checkedInAt}` : `Arrived: ${item.checkedInAt}`}
                        </p>
                      </div>
                    </div>
                    {item.priority === 'urgent' && (
                      <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-200 dark:border-rose-800 text-[10px] font-bold">
                        {lang === 'ar' ? 'أولوية عاجلة' : 'Urgent'}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'waiting', ar: 'بالانتظار', en: 'Waiting' },
                        { id: 'called', ar: 'تم النداء', en: 'Called' },
                        { id: 'in_room', ar: 'بالعيادة', en: 'In Room' },
                        { id: 'completed', ar: 'أتم الكشف', en: 'Completed' },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          setWaitingQueue((prev) =>
                            prev.map((q) => (q.id === item.id ? { ...q, status: st.id } : q))
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          item.status === st.id
                            ? 'bg-[#1B4965] text-white border-[#1B4965]'
                            : 'bg-slate-50 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                        }`}
                      >
                        {lang === 'ar' ? st.ar : st.en}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Modal
          open={queueModal}
          onClose={() => setQueueModal(false)}
          title={lang === 'ar' ? 'إضافة مراجع لقائمة الانتظار' : 'Add Patient to Waiting Queue'}
        >
          <form onSubmit={handleAddWalkInQueue} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'اسم المريض' : 'Patient Name'}</label>
              <input type="text" required value={qPatientName} onChange={(e) => setQPatientName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'القسم' : 'Department'}
                value={qDeptId}
                onChange={(val) => setQDeptId(val as DepartmentId)}
                options={toDepartmentOptions(departments, lang)}
              />
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'الأولوية' : 'Priority'}
                value={qPriority}
                onChange={(val) => setQPriority(val as 'normal' | 'urgent')}
                options={[
                  { value: 'normal', label: lang === 'ar' ? 'عادي' : 'Normal' },
                  { value: 'urgent', label: lang === 'ar' ? 'عاجل' : 'Urgent' },
                ]}
              />
            </div>
            <SearchableSelect
              size="sm"
              clearable={false}
              label={lang === 'ar' ? 'الطبيب' : 'Doctor'}
              value={qDoctorId}
              onChange={setQDoctorId}
              options={toDoctorOptions(doctors, lang)}
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'إصدار تذكرة انتظار' : 'Issue Queue Ticket'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

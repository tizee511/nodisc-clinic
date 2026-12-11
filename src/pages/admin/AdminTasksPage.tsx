import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ClipboardList, Plus } from 'lucide-react';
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
import { AdminTaskItem } from '../../types/adminErp';
import { CustomSelect } from '../../components/ui/select';

export const AdminTasksPage: React.FC = () => {
  const { tasks, setTasks, batches, followUps } = useAdminErp();
  const { lang } = useLanguage();

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'in_progress' | 'done'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [titleAr, setTitleAr] = useState('');
  const [moduleVal, setModuleVal] = useState<AdminTaskItem['module']>('clinic');
  const [priority, setPriority] = useState<AdminTaskItem['priority']>('medium');
  const [dueAt, setDueAt] = useState('اليوم');
  const [toast, setToast] = useState<string | null>(null);

  const filteredTasks = tasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  const expiryBatchesCount = batches.filter(
    (b) => b.quantity > 0 && (b.status === 'expired' || b.status === 'near_expiry')
  ).length;
  const openFollowUps = followUps.filter((f) => f.status !== 'closed').length;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    const newTask: AdminTaskItem = {
      id: `TSK-${Date.now().toString().slice(-4)}`,
      titleAr: titleAr.trim(),
      titleEn: titleAr.trim(),
      module: moduleVal,
      priority,
      dueAt,
      status: 'open',
      linkTo:
        moduleVal === 'pharmacy'
          ? '/admin/prescriptions'
          : moduleVal === 'inventory'
          ? '/admin/inventory'
          : moduleVal === 'finance'
          ? '/admin/finance'
          : moduleVal === 'store'
          ? '/admin/orders'
          : '/admin/bookings',
    };
    setTasks((prev) => [newTask, ...prev]);
    setTitleAr('');
    setModalOpen(false);
    setToast(lang === 'ar' ? 'تمت إضافة المهمة التشغيلية بنجاح.' : 'Task created.');
  };

  const columns: DataTableColumn<AdminTaskItem>[] = [
    {
      key: 'title',
      headerAr: 'المهمة / الإجراء المطلوب',
      headerEn: 'Task Description',
      sortable: true,
      sortValue: (r) => r.titleAr,
      exportValue: (r) => r.titleAr,
      render: (r) => (
        <Link
          to={r.linkTo}
          className={`font-semibold hover:underline ${
            r.status === 'done'
              ? 'line-through text-slate-400'
              : 'text-[#1B4965] dark:text-[#97CDE9]'
          }`}
        >
          {lang === 'ar' ? r.titleAr : r.titleEn}
        </Link>
      ),
    },
    {
      key: 'module',
      headerAr: 'الوحدة',
      headerEn: 'Module',
      exportValue: (r) => r.module,
      render: (r) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0F172A] text-[11px] font-medium">
          {r.module}
        </span>
      ),
    },
    {
      key: 'priority',
      headerAr: 'الأولوية',
      headerEn: 'Priority',
      sortable: true,
      sortValue: (r) => r.priority,
      exportValue: (r) => r.priority,
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
            r.priority === 'high'
              ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-200 dark:border-rose-800'
              : r.priority === 'medium'
              ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800'
              : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
          }`}
        >
          {r.priority === 'high'
            ? lang === 'ar'
              ? 'عاجل'
              : 'High'
            : r.priority === 'medium'
            ? lang === 'ar'
              ? 'متوسط'
              : 'Medium'
            : lang === 'ar'
            ? 'عادي'
            : 'Low'}
        </span>
      ),
    },
    {
      key: 'dueAt',
      headerAr: 'الاستحقاق',
      headerEn: 'Due',
      exportValue: (r) => r.dueAt,
      render: (r) => <span className="tabular-nums text-slate-600 dark:text-slate-300">{r.dueAt}</span>,
    },
    {
      key: 'status',
      headerAr: 'الحالة والإجراء',
      headerEn: 'Status',
      render: (r) => (
        <div className="min-w-[130px]">
          <CustomSelect
            ariaLabel={r.titleAr}
            size="sm"
            mobileBottomSheet={false}
            value={r.status}
            onChange={(val) =>
              setTasks((prev) =>
                prev.map((item) =>
                  item.id === r.id
                    ? { ...item, status: val as AdminTaskItem['status'] }
                    : item
                )
              )
            }
            options={[
              { value: 'open', label: lang === 'ar' ? 'مفتوحة' : 'Open' },
              { value: 'in_progress', label: lang === 'ar' ? 'قيد التنفيذ' : 'In Progress' },
              { value: 'done', label: lang === 'ar' ? 'مكتملة' : 'Done' },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="المهام والتنبيهات التشغيلية" titleEn="Tasks & Operational Alerts">
      <PermissionGuard permission="view_overview">
        {toast && <ToastBanner message={toast} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="مركز المهام والتنبيهات والمتابعة اليومية"
          titleEn="Central Tasks, Alerts & Daily Follow-ups"
          subtitleAr="تجميع فوري للمهام التشغيلية، تنبيهات الصلاحية، ومتابعات المرضى."
          subtitleEn="Live operational checklist, expiry quarantines, and clinic follow-ups."
          actions={
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة مهمة جديدة' : 'New Task'}</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'مهام مفتوحة وقيد التنفيذ' : 'Open Tasks'}
            value={tasks.filter((t) => t.status !== 'done').length}
            icon={ClipboardList}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'تنبيهات دفعات FEFO' : 'FEFO Expiry Alerts'}
            value={expiryBatchesCount}
            icon={AlertTriangle}
            domain="danger"
            to="/admin/inventory"
          />
          <StatCard
            title={lang === 'ar' ? 'متابعات مرضى معلقة' : 'Patient Follow-ups'}
            value={openFollowUps}
            icon={CheckCircle2}
            domain="pharmacy"
            to="/admin/patients"
          />
        </div>

        <DataTable
          data={filteredTasks}
          columns={columns}
          rowKey={(r) => r.id}
          exportFilename="nodisc-tasks"
          headerExtra={
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'open', 'in_progress', 'done'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    statusFilter === st
                      ? 'bg-[#1B4965] text-white border-[#1B4965]'
                      : 'bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                  }`}
                >
                  {st === 'all'
                    ? lang === 'ar'
                      ? 'الكل'
                      : 'All'
                    : st === 'open'
                    ? lang === 'ar'
                      ? 'مفتوحة'
                      : 'Open'
                    : st === 'in_progress'
                    ? lang === 'ar'
                      ? 'قيد التنفيذ'
                      : 'In Progress'
                    : lang === 'ar'
                    ? 'مكتملة'
                    : 'Done'}
                </button>
              ))}
            </div>
          }
        />

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={lang === 'ar' ? 'إضافة مهمة تشغيلية' : 'Create Operational Task'}
        >
          <form onSubmit={handleAddTask} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'ar' ? 'عنوان المهمة' : 'Task Title'}
              </label>
              <input
                type="text"
                required
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'الوحدة' : 'Module'}
                value={moduleVal}
                onChange={(val) => setModuleVal(val as AdminTaskItem['module'])}
                options={[
                  { value: 'clinic', label: lang === 'ar' ? 'العيادة' : 'Clinic' },
                  { value: 'pharmacy', label: lang === 'ar' ? 'الصيدلية' : 'Pharmacy' },
                  { value: 'store', label: lang === 'ar' ? 'المتجر' : 'Store' },
                  { value: 'inventory', label: lang === 'ar' ? 'المخزون' : 'Inventory' },
                  { value: 'finance', label: lang === 'ar' ? 'المالية' : 'Finance' },
                ]}
              />
              <CustomSelect
                size="sm"
                label={lang === 'ar' ? 'الأولوية' : 'Priority'}
                value={priority}
                onChange={(val) => setPriority(val as AdminTaskItem['priority'])}
                options={[
                  { value: 'high', label: lang === 'ar' ? 'عاجل' : 'High' },
                  { value: 'medium', label: lang === 'ar' ? 'متوسط' : 'Medium' },
                  { value: 'low', label: lang === 'ar' ? 'عادي' : 'Low' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
              </label>
              <input
                type="text"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold"
            >
              {lang === 'ar' ? 'حفظ المهمة' : 'Save Task'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

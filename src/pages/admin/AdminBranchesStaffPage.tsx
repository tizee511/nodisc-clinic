import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, GitBranch, Plus, Users } from 'lucide-react';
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
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { BranchRecord, StaffEmployee } from '../../types/adminErp';
import { CustomSelect } from '../../components/ui/select';
import { CitySelect } from '../../shared/components/forms';
import { findYemenCity } from '../../shared/data/yemen-cities';

export const AdminBranchesStaffPage: React.FC = () => {
  const { branches, setBranches, staff, setStaff } = useAdminErp();
  const { hasPermission, recordAudit } = useDataStore();
  const { lang } = useLanguage();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'branches' | 'staff'>(() =>
    searchParams.get('tab') === 'staff' ? 'staff' : 'branches'
  );
  useEffect(() => {
    const qTab = searchParams.get('tab');
    if (qTab === 'staff' || qTab === 'branches') {
      setTab(qTab);
    }
  }, [searchParams]);
  const [toast, setToast] = useState<string | null>(null);
  const [branchModal, setBranchModal] = useState(false);
  const [staffModal, setStaffModal] = useState(false);

  const [bNameAr, setBNameAr] = useState('');
  const [bCityAr, setBCityAr] = useState('');
  const [bAddressAr, setBAddressAr] = useState('');
  const [bPhone, setBPhone] = useState('');
  const [bCapacity, setBCapacity] = useState(20);

  const [sNameAr, setSNameAr] = useState('');
  const [sJobAr, setSJobAr] = useState('');
  const [sBranchId, setSBranchId] = useState(branches[0]?.id || 'sanaa-ibn-sina-primary');
  const [sPhone, setSPhone] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sShiftAr, setSShiftAr] = useState('صباحي (09:00 ص – 02:00 ظ)');

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bNameAr.trim()) return;
    const id = `branch-${Date.now().toString().slice(-4)}`;
    const matchedCity = findYemenCity(bCityAr);
    const resolvedCityAr = matchedCity?.nameAr || bCityAr.trim() || 'غير محدد';
    const resolvedCityEn = matchedCity?.nameEn || bCityAr.trim() || 'Unspecified';
    const created: BranchRecord = {
      id,
      slug: id,
      nameAr: bNameAr.trim(),
      nameEn: bNameAr.trim(),
      cityAr: resolvedCityAr,
      cityEn: resolvedCityEn,
      addressAr: bAddressAr.trim() || resolvedCityAr,
      addressEn: bAddressAr.trim() || resolvedCityEn,
      phone: bPhone.trim() || '+967 1 000 000',
      workingHoursAr: 'السبت – الخميس · 09:00 ص – 08:30 م',
      workingHoursEn: 'Sat–Thu · 09:00 AM – 08:30 PM',
      scheduleType: 'daily',
      isPrimary: false,
      active: true,
      departmentIds: ['neurosurgery', 'pain', 'rehabilitation'],
      roomsCount: 3,
      dailyCapacity: bCapacity,
    };
    setBranches((prev) => [created, ...prev]);
    recordAudit('الفروع', 'إضافة فرع جديد', created.nameAr);
    setBNameAr('');
    setBAddressAr('');
    setBPhone('');
    setBranchModal(false);
    setToast(lang === 'ar' ? 'تمت إضافة الفرع وتفعيل جدوله.' : 'Branch added.');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sNameAr.trim() || !sJobAr.trim()) return;
    const created: StaffEmployee = {
      id: `EMP-${Date.now().toString().slice(-4)}`,
      fullNameAr: sNameAr.trim(),
      fullNameEn: sNameAr.trim(),
      jobTitleAr: sJobAr.trim(),
      jobTitleEn: sJobAr.trim(),
      branchId: sBranchId,
      phone: sPhone.trim() || '+967 770 000 000',
      email: sEmail.trim() || 'staff@nodisc-demo.example',
      shiftLabelAr: sShiftAr.trim(),
      shiftLabelEn: sShiftAr.trim(),
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setStaff((prev) => [created, ...prev]);
    recordAudit('الموظفون', 'إضافة موظف/كادر طبي', created.fullNameAr);
    setSNameAr('');
    setSJobAr('');
    setSPhone('');
    setSEmail('');
    setStaffModal(false);
    setToast(lang === 'ar' ? 'تمت إضافة الموظف وتعيين الفرع والدوام.' : 'Staff member added.');
  };

  const branchCols: DataTableColumn<BranchRecord>[] = [
    {
      key: 'name',
      headerAr: 'اسم الفرع / المركز',
      headerEn: 'Branch Name',
      sortable: true,
      sortValue: (b) => b.nameAr,
      exportValue: (b) => b.nameAr,
      render: (b) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{lang === 'ar' ? b.nameAr : b.nameEn}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{lang === 'ar' ? b.addressAr : b.addressEn}</p>
        </div>
      ),
    },
    {
      key: 'city',
      headerAr: 'المدينة',
      headerEn: 'City',
      exportValue: (b) => b.cityAr,
      render: (b) => <span>{lang === 'ar' ? b.cityAr : b.cityEn}</span>,
    },
    {
      key: 'phone',
      headerAr: 'الهاتف والدوام',
      headerEn: 'Phone & Hours',
      exportValue: (b) => b.phone,
      render: (b) => (
        <div>
          <p className="font-mono text-[11px] tabular-nums" dir="ltr">{b.phone}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{lang === 'ar' ? b.workingHoursAr : b.workingHoursEn}</p>
        </div>
      ),
    },
    {
      key: 'capacity',
      headerAr: 'العيادات والسعة اليومية',
      headerEn: 'Rooms & Capacity',
      exportValue: (b) => b.dailyCapacity,
      render: (b) => (
        <span className="tabular-nums font-semibold text-[#1B4965] dark:text-[#97CDE9]">
          {b.roomsCount} {lang === 'ar' ? 'غرف' : 'rooms'} · {b.dailyCapacity} {lang === 'ar' ? 'موعد/يوم' : '/day'}
        </span>
      ),
    },
    {
      key: 'active',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (b) => (
        <button
          type="button"
          onClick={() =>
            setBranches((prev) =>
              prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x))
            )
          }
          className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${
            b.active
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
              : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
          }`}
        >
          {b.active ? (lang === 'ar' ? 'نشط' : 'Active') : lang === 'ar' ? 'موقوف' : 'Inactive'}
        </button>
      ),
    },
  ];

  const staffCols: DataTableColumn<StaffEmployee>[] = [
    {
      key: 'name',
      headerAr: 'الاسم والمسمى الوظيفي',
      headerEn: 'Name & Title',
      sortable: true,
      sortValue: (s) => s.fullNameAr,
      exportValue: (s) => s.fullNameAr,
      render: (s) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{lang === 'ar' ? s.fullNameAr : s.fullNameEn}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{lang === 'ar' ? s.jobTitleAr : s.jobTitleEn}</p>
        </div>
      ),
    },
    {
      key: 'branch',
      headerAr: 'الفرع',
      headerEn: 'Branch',
      exportValue: (s) => branches.find((b) => b.id === s.branchId)?.nameAr || s.branchId,
      render: (s) => (
        <span>
          {branches.find((b) => b.id === s.branchId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || s.branchId}
        </span>
      ),
    },
    {
      key: 'shift',
      headerAr: 'مناوبة الدوام',
      headerEn: 'Shift',
      exportValue: (s) => s.shiftLabelAr,
      render: (s) => <span className="text-xs">{lang === 'ar' ? s.shiftLabelAr : s.shiftLabelEn}</span>,
    },
    {
      key: 'contact',
      headerAr: 'التواصل',
      headerEn: 'Contact',
      exportValue: (s) => s.phone,
      render: (s) => (
        <div>
          <p className="font-mono text-[11px]" dir="ltr">{s.phone}</p>
          <p className="font-mono text-[11px] text-slate-500" dir="ltr">{s.email}</p>
        </div>
      ),
    },
    {
      key: 'status',
      headerAr: 'الحالة',
      headerEn: 'Status',
      render: (s) => (
        <div className="min-w-[140px]">
          <CustomSelect
            ariaLabel={s.fullNameAr}
            size="sm"
            mobileBottomSheet={false}
            value={s.status}
            onChange={(val) =>
              setStaff((prev) =>
                prev.map((x) =>
                  x.id === s.id
                    ? { ...x, status: val as StaffEmployee['status'] }
                    : x
                )
              )
            }
            options={[
              { value: 'active', label: lang === 'ar' ? 'على رأس العمل' : 'Active' },
              { value: 'on_leave', label: lang === 'ar' ? 'في إجازة' : 'On Leave' },
              { value: 'inactive', label: lang === 'ar' ? 'موقوف' : 'Inactive' },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <AdminLayout titleAr="الفروع والموظفون" titleEn="Branches & Staff Directory">
      <PermissionGuard permission="manage_branches">
        {toast && <ToastBanner message={toast} onDismiss={() => setToast(null)} />}

        <PageHeader
          titleAr="إدارة الفروع والمراكز والكادر الطبي والإداري"
          titleEn="Clinic Branches, Rooms & Staff Registry"
          subtitleAr="ضبط الفروع العاملة، ساعات الدوام، غرف الكشف، وتوزيع الموظفين."
          subtitleEn="Manage active branches, rooms, capacities, and staff shift assignments."
          actions={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBranchModal(true)}
                className="px-3.5 py-2 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة فرع' : 'Add Branch'}</span>
              </button>
              {hasPermission('manage_staff') && (
                <button
                  type="button"
                  onClick={() => setStaffModal(true)}
                  className="px-3.5 py-2 rounded-lg bg-[#006464] hover:bg-[#004e4e] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة موظف' : 'Add Staff'}</span>
                </button>
              )}
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title={lang === 'ar' ? 'الفروع النشطة' : 'Active Branches'}
            value={branches.filter((b) => b.active).length}
            icon={GitBranch}
            domain="medical"
          />
          <StatCard
            title={lang === 'ar' ? 'إجمالي الطاقة الاستيعابية اليومية' : 'Total Daily Capacity'}
            value={branches.reduce((s, b) => s + (b.active ? b.dailyCapacity : 0), 0)}
            icon={Building2}
            domain="finance"
          />
          <StatCard
            title={lang === 'ar' ? 'أعضاء الفريق النشطين' : 'Active Staff Members'}
            value={staff.filter((s) => s.status === 'active').length}
            icon={Users}
            domain="pharmacy"
          />
        </div>

        {/* Sub-Tabs */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-[#334155] pb-2">
          <button
            type="button"
            onClick={() => setTab('branches')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === 'branches'
                ? 'bg-[#1B4965] text-white'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? `الفروع والمراكز (${branches.length})` : `Branches (${branches.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('staff')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === 'staff'
                ? 'bg-[#1B4965] text-white'
                : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#334155]'
            }`}
          >
            {lang === 'ar' ? `الموظفون والدوام (${staff.length})` : `Staff & Shifts (${staff.length})`}
          </button>
        </div>

        {tab === 'branches' ? (
          <DataTable
            data={branches}
            columns={branchCols}
            rowKey={(b) => b.id}
            exportFilename="nodisc-branches"
          />
        ) : (
          <DataTable
            data={staff}
            columns={staffCols}
            rowKey={(s) => s.id}
            exportFilename="nodisc-staff"
          />
        )}

        {/* Add Branch Modal */}
        <Modal
          open={branchModal}
          onClose={() => setBranchModal(false)}
          title={lang === 'ar' ? 'إضافة فرع جديد' : 'Add New Branch'}
        >
          <form onSubmit={handleAddBranch} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'اسم الفرع' : 'Branch Name'}</label>
              <input type="text" required value={bNameAr} onChange={(e) => setBNameAr(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CitySelect
                size="sm"
                label={lang === 'ar' ? 'المدينة' : 'City'}
                value={bCityAr}
                onChange={setBCityAr}
              />
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'السعة اليومية' : 'Daily Capacity'}</label>
                <input type="number" min={1} value={bCapacity} onChange={(e) => setBCapacity(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'العنوان' : 'Address'}</label>
              <input type="text" value={bAddressAr} onChange={(e) => setBAddressAr(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الهاتف' : 'Phone'}</label>
              <input type="text" dir="ltr" value={bPhone} onChange={(e) => setBPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ الفرع' : 'Save Branch'}
            </button>
          </form>
        </Modal>

        {/* Add Staff Modal */}
        <Modal
          open={staffModal}
          onClose={() => setStaffModal(false)}
          title={lang === 'ar' ? 'إضافة موظف جديد' : 'Add Staff Member'}
        >
          <form onSubmit={handleAddStaff} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}</label>
              <input type="text" required value={sNameAr} onChange={(e) => setSNameAr(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'المسمى الوظيفي' : 'Job Title'}</label>
              <input type="text" required value={sJobAr} onChange={(e) => setSJobAr(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <CustomSelect
              size="sm"
              label={lang === 'ar' ? 'الفرع' : 'Branch'}
              value={sBranchId}
              onChange={setSBranchId}
              options={branches.map((b) => ({
                value: b.id,
                label: lang === 'ar' ? b.nameAr : b.nameEn,
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'الهاتف' : 'Phone'}</label>
                <input type="text" dir="ltr" value={sPhone} onChange={(e) => setSPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'البريد' : 'Email'}</label>
                <input type="email" dir="ltr" value={sEmail} onChange={(e) => setSEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'ar' ? 'جدول المناوبة' : 'Shift'}</label>
              <input type="text" value={sShiftAr} onChange={(e) => setSShiftAr(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#006464] text-white text-xs font-semibold">
              {lang === 'ar' ? 'حفظ الموظف' : 'Save Staff'}
            </button>
          </form>
        </Modal>
      </PermissionGuard>
    </AdminLayout>
  );
};

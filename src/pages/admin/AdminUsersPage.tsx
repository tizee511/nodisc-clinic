import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { ALL_ROLE_IDS, PERMISSION_LABELS, ROLE_META } from '../../utils/adminLabels';
import { PermissionKey, RoleId } from '../../types/clinic';
import { CustomSelect } from '../../components/ui/select';
import { TextInput } from '../../components/ui/forms';
import { useFormValidation } from '../../hooks/useFormValidation';
import { branchesSeed } from '../../data/adminErpSeed';

const PERM_KEYS = Object.keys(PERMISSION_LABELS) as PermissionKey[];

export const AdminUsersPage: React.FC = () => {
  const {
    hasPermission,
    users,
    setUsers,
    currentUser,
    loginAsRole,
    loginWithUser,
    permissionsMatrix,
    toggleRolePermission,
    recordAudit,
  } = useDataStore();
  const { lang } = useLanguage();

  const [newRole, setNewRole] = useState<RoleId>('receptionist');
  const [newBranchId, setNewBranchId] = useState<string>(branchesSeed[0]?.id || 'sanaa-ibn-sina-primary');
  const [roleDomainFilter, setRoleDomainFilter] = useState<
    'all' | 'executive' | 'medical' | 'pharmacy' | 'finance' | 'operations'
  >('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const staffValidators = useMemo(
    () => ({
      name: (val: string) =>
        val.trim().length < 3
          ? lang === 'ar'
            ? 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).'
            : 'Please enter the full name (min 3 characters).'
          : undefined,
      email: (val: string) =>
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? lang === 'ar'
            ? 'يرجى إدخال بريد إلكتروني صحيح.'
            : 'Please enter a valid email address.'
          : undefined,
    }),
    [lang]
  );

  const staffForm = useFormValidation({
    initialValues: { name: '', email: '' },
    validators: staffValidators,
  });

  const visibleRoleColumns = useMemo(
    () =>
      ALL_ROLE_IDS.filter(
        (rid) => roleDomainFilter === 'all' || ROLE_META[rid].domain === roleDomainFilter
      ),
    [roleDomainFilter]
  );

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const result = staffForm.validateAll();
    if (!result.valid) return;
    const cleanName = staffForm.values.name.trim();
    const cleanEmail = staffForm.values.email.trim();
    const meta = ROLE_META[newRole];
    const id = `USR-${Date.now().toString().slice(-4)}`;
    setUsers((prev) => [
      ...prev,
      {
        id,
        name: cleanName,
        email: cleanEmail,
        roleId: newRole,
        roleLabelAr: meta.ar,
        roleLabelEn: meta.en,
        active: true,
        branchIds: [newBranchId],
      },
    ]);
    recordAudit('المستخدمون', 'إضافة حساب فريق جديد', cleanName);
    staffForm.resetForm();
    setFeedback(
      lang === 'ar'
        ? 'تمت إضافة الحساب وتعيين الفرع والصلاحيات للجلسة.'
        : 'Staff account added with assigned role & branch.'
    );
  };

  if (!hasPermission('manage_users')) {
    return (
      <AdminLayout titleAr="المستخدمون والصلاحيات" titleEn="Users & Permissions Matrix">
        <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
          <p className="font-bold text-slate-900 dark:text-white">
            {lang === 'ar'
              ? 'إدارة المستخدمين ومصفوفة الصلاحيات متاحة لمدير عام النظام فقط'
              : 'User and RBAC management is restricted to Super Admin'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to="/admin/login"
              className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold"
            >
              {lang === 'ar' ? 'العودة لتبديل الدور' : 'Switch Role'}
            </Link>
            <Link
              to="/admin"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              {lang === 'ar' ? 'لوحة المؤشرات' : 'Overview'}
            </Link>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titleAr="المستخدمون والصلاحيات (RBAC)" titleEn="Users & Permissions Matrix">
      {feedback && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-xl px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* Demo Users List + Add User */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {lang === 'ar' ? 'حسابات الفريق والأدوار (13 دورًا)' : 'Staff Accounts & 13 Roles'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar'
                  ? 'يمكنك تعديل الدور أو الفرع أو تبديل الجلسة فورًا لمعاينة عزل البيانات.'
                  : 'Edit roles, assign branches, or switch active session to test RBAC isolation.'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الدور' : 'Role'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الفرع' : 'Branch'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                {users.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  const branchName =
                    branchesSeed.find((b) => u.branchIds?.includes(b.id))?.nameAr || 'كل الفروع';
                  return (
                    <tr
                      key={u.id}
                      className={
                        isCurrent
                          ? 'bg-sky-50/50 dark:bg-[#173C52]/40'
                          : 'hover:bg-slate-50 dark:hover:bg-[#243449]'
                      }
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <CustomSelect
                          ariaLabel={lang === 'ar' ? `دور ${u.name}` : `Role for ${u.name}`}
                          size="sm"
                          mobileBottomSheet={false}
                          value={u.roleId}
                          onChange={(val) => {
                            const nextRole = val as RoleId;
                            const meta = ROLE_META[nextRole];
                            setUsers((prev) =>
                              prev.map((x) =>
                                x.id === u.id
                                  ? {
                                      ...x,
                                      roleId: nextRole,
                                      roleLabelAr: meta.ar,
                                      roleLabelEn: meta.en,
                                    }
                                  : x
                              )
                            );
                            recordAudit('المستخدمون', `تعديل دور ${u.name}`, meta.ar);
                          }}
                          className="min-w-[175px]"
                          options={ALL_ROLE_IDS.map((rid) => ({
                            value: rid,
                            label: lang === 'ar' ? ROLE_META[rid].ar : ROLE_META[rid].en,
                          }))}
                        />
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {u.branchIds && u.branchIds.length > 1
                          ? lang === 'ar'
                            ? `${u.branchIds.length} فروع`
                            : `${u.branchIds.length} branches`
                          : branchName}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setUsers((prev) =>
                              prev.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x))
                            )
                          }
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                            u.active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                          }`}
                        >
                          {u.active
                            ? lang === 'ar'
                              ? 'نشط'
                              : 'Active'
                            : lang === 'ar'
                            ? 'موقوف'
                            : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4965] dark:text-[#97CDE9]">
                            <UserCheck className="w-3.5 h-3.5" />
                            {lang === 'ar' ? 'الجلسة الحالية' : 'Active'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!u.active}
                            onClick={() => loginWithUser(u.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#1B4965] text-white hover:bg-[#143344] disabled:opacity-40 text-xs font-semibold"
                          >
                            {lang === 'ar' ? 'تبديل' : 'Switch'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Staff Account Form */}
        <form
          onSubmit={handleAddUser}
          noValidate
          className="xl:col-span-4 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-5 space-y-3 h-fit"
        >
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0284C7]" />
            <span>{lang === 'ar' ? 'إضافة مستخدم جديد' : 'Add Staff Account'}</span>
          </h3>
          <TextInput
            id="staff-name"
            name="name"
            size="sm"
            required
            label={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
            placeholder={lang === 'ar' ? 'مثال: سارة علي (استقبال)' : 'e.g. Sara Ali'}
            value={staffForm.values.name}
            onChange={(e) => staffForm.setFieldValue('name', e.target.value)}
            onBlur={() => staffForm.setFieldTouched('name')}
            error={staffForm.getFieldError('name')}
          />
          <TextInput
            id="staff-email"
            name="email"
            type="email"
            dir="ltr"
            size="sm"
            required
            label={lang === 'ar' ? 'البريد الوظيفي' : 'Staff Email'}
            placeholder="staff@nodisc-demo.example"
            value={staffForm.values.email}
            onChange={(e) => staffForm.setFieldValue('email', e.target.value)}
            onBlur={() => staffForm.setFieldTouched('email')}
            error={staffForm.getFieldError('email')}
          />
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {lang === 'ar' ? 'الدور الوظيفي' : 'Role'}
            </label>
            <CustomSelect
              ariaLabel={lang === 'ar' ? 'الدور الوظيفي' : 'Role'}
              size="sm"
              mobileBottomSheet={false}
              value={newRole}
              onChange={(val) => setNewRole(val as RoleId)}
              options={ALL_ROLE_IDS.map((rid) => ({
                value: rid,
                label: lang === 'ar' ? ROLE_META[rid].ar : ROLE_META[rid].en,
              }))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {lang === 'ar' ? 'الفرع الأساسي' : 'Primary Branch'}
            </label>
            <CustomSelect
              ariaLabel={lang === 'ar' ? 'الفرع الأساسي' : 'Primary Branch'}
              size="sm"
              mobileBottomSheet={false}
              value={newBranchId}
              onChange={(val) => setNewBranchId(val)}
              options={branchesSeed.map((b) => ({
                value: b.id,
                label: lang === 'ar' ? b.nameAr : b.nameEn,
              }))}
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#1B4965] hover:bg-[#143344] text-white text-xs font-semibold"
          >
            {lang === 'ar' ? 'إضافة الحساب' : 'Add Account'}
          </button>
        </form>
      </div>

      {/* Interactive Permissions Matrix */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#334155] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
                <span>
                  {lang === 'ar'
                    ? 'مصفوفة الصلاحيات التفصيلية (27 صلاحية × 13 دورًا)'
                    : 'Granular RBAC Matrix (27 Permissions × 13 Roles)'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar'
                  ? 'صلاحيات الملف الطبي (view_emr / edit_emr) معزولة افتراضيًا عن الأدوار التجارية وخدمة العملاء والتوصيل.'
                  : 'Clinical EMR permissions are strictly isolated from store, delivery, and support roles by default.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', ar: 'الكل', en: 'All' },
                  { id: 'executive', ar: 'الإدارة', en: 'Exec' },
                  { id: 'medical', ar: 'الطبي', en: 'Medical' },
                  { id: 'pharmacy', ar: 'الصيدلية والمتجر', en: 'Pharmacy/Store' },
                  { id: 'finance', ar: 'المالية', en: 'Finance' },
                  { id: 'operations', ar: 'العمليات', en: 'Ops' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleDomainFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    roleDomainFilter === tab.id
                      ? 'bg-[#1B4965] text-white border-[#1B4965]'
                      : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155]'
                  }`}
                >
                  {lang === 'ar' ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {visibleRoleColumns.map((rid) => (
              <button
                key={rid}
                type="button"
                onClick={() => loginAsRole(rid)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                  currentUser?.roleId === rid
                    ? 'bg-[#1B4965] text-white border-[#1B4965]'
                    : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#334155] hover:bg-slate-100 dark:hover:bg-[#243449]'
                }`}
              >
                {lang === 'ar' ? ROLE_META[rid].ar : ROLE_META[rid].en}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-[#334155]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold min-w-[240px]">
                  {lang === 'ar' ? 'الصلاحية / الإجراء' : 'Permission'}
                </th>
                {visibleRoleColumns.map((rid) => (
                  <th key={rid} className="px-3 py-3 text-center font-semibold min-w-[115px]">
                    {lang === 'ar' ? ROLE_META[rid].ar : ROLE_META[rid].en}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
              {PERM_KEYS.map((perm) => (
                <tr key={perm} className="hover:bg-slate-50 dark:hover:bg-[#243449]">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                    {lang === 'ar' ? PERMISSION_LABELS[perm].ar : PERMISSION_LABELS[perm].en}
                  </td>
                  {visibleRoleColumns.map((rid) => {
                    const checked = !!permissionsMatrix[rid]?.[perm];
                    return (
                      <td key={rid} className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRolePermission(rid, perm)}
                          aria-label={`${ROLE_META[rid].en} - ${PERMISSION_LABELS[perm].en}`}
                          className="w-4 h-4 accent-[#1B4965] cursor-pointer"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

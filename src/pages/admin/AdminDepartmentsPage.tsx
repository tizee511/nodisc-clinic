import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminImageField } from '../../components/admin/AdminImageField';
import {
  CustomSelect,
  MultiSelect,
  SearchableSelect,
  toBranchOptions,
  toDepartmentOptions,
  toDoctorOptions,
} from '../../components/ui/select';
import { useDataStore } from '../../context/DataStoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { clinicLocationsData } from '../../data/locations';
import { resolveDepartmentAccent } from '../../theme/tokens';
import {
  getDefaultSectionSettings,
  matchesDepartment,
} from '../../utils/departmentRelations';
import {
  Department,
  DepartmentId,
  Doctor,
  MedicalService,
  PublishStatus,
} from '../../types/clinic';

type DeptEditorTab = 'basic' | 'themeHero' | 'sectionsContent' | 'seoBranches';

export const AdminDepartmentsPage: React.FC = () => {
  const {
    departments,
    draftDepartments,
    saveDepartmentDraft,
    publishDepartment,
    discardDepartmentDraft,
    setDepartments,
    doctors,
    setDoctors,
    services,
    setServices,
    hasPermission,
    recordAudit,
  } = useDataStore();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState<'departments' | 'doctors' | 'services'>('departments');
  const [deptEditorTab, setDeptEditorTab] = useState<DeptEditorTab>('basic');
  const [cmsNotice, setCmsNotice] = useState<string>('');

  // Edit Modals / Inline Editors
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);
  const [editingSrv, setEditingSrv] = useState<MedicalService | null>(null);

  // Archive Warning Modal
  const [archiveConfirm, setArchiveConfirm] = useState<{
    kind: 'department' | 'doctor' | 'service';
    id: string;
    title: string;
    impacts: string[];
  } | null>(null);

  const canArchive = hasPermission('archive_records');
  const canEdit = hasPermission('manage_content');
  const canPublish = hasPermission('publish_content') || canEdit;

  const notify = (msg: string) => {
    setCmsNotice(msg);
    window.setTimeout(() => setCmsNotice(''), 3500);
  };

  const requestArchiveDepartment = (dept: Department) => {
    const linkedDocs = doctors.filter(
      (d) => matchesDepartment(d, dept.id) && d.status !== 'archived'
    ).length;
    const linkedServices = services.filter(
      (s) => matchesDepartment(s, dept.id) && s.status !== 'archived'
    ).length;
    const impacts: string[] = [];
    if (linkedDocs > 0) impacts.push(`${linkedDocs} أطباء/فرق مرتبطين بهذا القسم`);
    if (linkedServices > 0) impacts.push(`${linkedServices} خدمات مرتبطة بهذا القسم`);
    setArchiveConfirm({
      kind: 'department',
      id: dept.id,
      title: dept.nameAr,
      impacts,
    });
  };

  const requestArchiveDoctor = (doc: Doctor) => {
    const linkedServices = services.filter(
      (s) => s.doctorId === doc.id && s.status !== 'archived'
    ).length;
    const impacts = linkedServices > 0 ? [`مرتبط بـ ${linkedServices} خدمات طبية حالية`] : [];
    setArchiveConfirm({
      kind: 'doctor',
      id: doc.id,
      title: doc.nameAr,
      impacts,
    });
  };

  const requestArchiveService = (srv: MedicalService) => {
    setArchiveConfirm({
      kind: 'service',
      id: srv.id,
      title: srv.title,
      impacts: [],
    });
  };

  const confirmArchive = () => {
    if (!archiveConfirm) return;
    if (archiveConfirm.kind === 'department') {
      setDepartments((prev) =>
        prev.map((d) => (d.id === archiveConfirm.id ? { ...d, status: 'archived' } : d))
      );
      const targetDraft = draftDepartments.find((d) => d.id === archiveConfirm.id);
      if (targetDraft) {
        saveDepartmentDraft({ ...targetDraft, status: 'archived' });
      }
      recordAudit('الأقسام', 'أرشفة قسم', archiveConfirm.title);
    } else if (archiveConfirm.kind === 'doctor') {
      setDoctors((prev) =>
        prev.map((d) => (d.id === archiveConfirm.id ? { ...d, status: 'archived' } : d))
      );
      recordAudit('الأطباء', 'أرشفة ملف طبيب', archiveConfirm.title);
    } else {
      setServices((prev) =>
        prev.map((s) => (s.id === archiveConfirm.id ? { ...s, status: 'archived' } : s))
      );
      recordAudit('الخدمات', 'أرشفة خدمة طبية', archiveConfirm.title);
    }
    setArchiveConfirm(null);
  };

  const restoreStatus = (kind: 'department' | 'doctor' | 'service', id: string) => {
    if (kind === 'department') {
      const found =
        draftDepartments.find((d) => d.id === id) || departments.find((d) => d.id === id);
      if (found) {
        publishDepartment({ ...found, status: 'published' });
      }
    } else if (kind === 'doctor') {
      setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'published' } : d)));
    } else {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'published' } : s)));
    }
  };

  const createNewDepartmentDraft = () => {
    const suffix = Date.now().toString().slice(-4);
    setDeptEditorTab('basic');
    setEditingDept({
      id: `dept-${suffix}`,
      slug: `department-${suffix}`,
      nameAr: '',
      nameEn: '',
      shortDesc: '',
      shortDescEn: '',
      fullOverview: '',
      fullOverviewEn: '',
      scopeItems: ['استشارات تخصصية أولية', 'خطة علاجية ومتابعة منظمة'],
      image: '/src/assets/images/dept_neurosurgery_suite_1795286629702.jpg',
      gallery: [],
      equipmentList: [],
      contactNote: 'للحجز والاستفسار: 784545908 / 772070207',
      workingHoursNote: 'السبت – الخميس | 09:00 صباحًا – 09:00 مساءً',
      ctaLabel: 'طلب موعد في القسم',
      ctaLabelEn: 'Book Department Consultation',
      isPharmacy: false,
      order: draftDepartments.length + 1,
      status: 'draft',
      theme: {
        primary: '#1B4965',
        accent: '#5FA8D3',
        gold: '#D4A843',
      },
      heroConfig: {
        badgeAr: 'قسم تخصصي جديد',
        badgeEn: 'Specialized Unit',
        subtitleAr: '',
        subtitleEn: '',
      },
      workAreas: [],
      patientJourneySteps: [],
      branchIds: ['sanaa-ibn-sina-primary'],
      sectionSettings: getDefaultSectionSettings(false),
      seo: {
        titleAr: '',
        titleEn: '',
        descriptionAr: '',
        descriptionEn: '',
      },
    });
  };

  const openDeptEditor = (dept: Department) => {
    setDeptEditorTab('basic');
    setEditingDept({
      ...dept,
      theme: dept.theme || {
        primary: resolveDepartmentAccent(dept.id).primary,
        accent: resolveDepartmentAccent(dept.id).accent,
        gold: '#D4A843',
      },
      heroConfig: dept.heroConfig || {},
      workAreas: dept.workAreas || [],
      equipmentList: dept.equipmentList || [],
      gallery: dept.gallery || [],
      branchIds: dept.branchIds || ['sanaa-ibn-sina-primary'],
      sectionSettings:
        dept.sectionSettings && dept.sectionSettings.length > 0
          ? dept.sectionSettings
          : getDefaultSectionSettings(dept.isPharmacy),
      seo: dept.seo || {},
    });
  };

  const handleSaveDeptDraft = () => {
    if (!editingDept) return;
    const normalizedSlug = (editingDept.slug || editingDept.id)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');
    const draftPayload: Department = {
      ...editingDept,
      slug: normalizedSlug || editingDept.id,
      status: editingDept.status === 'archived' ? 'archived' : 'draft',
    };
    saveDepartmentDraft(draftPayload);
    setEditingDept(null);
    notify(
      lang === 'ar'
        ? 'تم حفظ مسودة القسم. يمكنك المعاينة قبل النشر.'
        : 'Department saved as draft. Preview before publishing.'
    );
  };

  const handlePublishDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept) return;
    const normalizedSlug = (editingDept.slug || editingDept.id)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');
    publishDepartment({
      ...editingDept,
      slug: normalizedSlug || editingDept.id,
      status: editingDept.status === 'archived' ? 'archived' : 'published',
    });
    setEditingDept(null);
    notify(lang === 'ar' ? 'تم نشر تحديثات القسم في الموقع العام.' : 'Department published live.');
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    const normalizedDeptIds = Array.from(
      new Set([editingDoc.departmentId, ...(editingDoc.departmentIds || [])])
    );
    const payload = { ...editingDoc, departmentIds: normalizedDeptIds };
    const exists = doctors.some((d) => d.id === payload.id);
    if (exists) {
      setDoctors((prev) => prev.map((d) => (d.id === payload.id ? payload : d)));
      recordAudit('الأطباء', 'تحديث ملف طبيب', payload.nameAr);
    } else {
      setDoctors((prev) => [payload, ...prev]);
      recordAudit('الأطباء', 'إضافة طبيب جديد', payload.nameAr);
    }
    setEditingDoc(null);
  };

  const handleSaveSrv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSrv) return;
    const normalizedDeptIds = Array.from(
      new Set([editingSrv.departmentId, ...(editingSrv.departmentIds || [])])
    );
    const payload = { ...editingSrv, departmentIds: normalizedDeptIds };
    const exists = services.some((s) => s.id === payload.id);
    if (exists) {
      setServices((prev) => prev.map((s) => (s.id === payload.id ? payload : s)));
      recordAudit('الخدمات', 'تحديث خدمة طبية', payload.title);
    } else {
      setServices((prev) => [payload, ...prev]);
      recordAudit('الخدمات', 'إضافة خدمة طبية جديدة', payload.title);
    }
    setEditingSrv(null);
  };

  const moveSectionOrder = (idx: number, direction: -1 | 1) => {
    if (!editingDept?.sectionSettings) return;
    const sorted = [...editingDept.sectionSettings].sort((a, b) => a.order - b.order);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[idx];
    sorted[idx] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reordered = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    setEditingDept({ ...editingDept, sectionSettings: reordered });
  };

  return (
    <AdminLayout titleAr="الأقسام والأطباء والخدمات" titleEn="Departments, Doctors & Services">
      {cmsNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 dark:border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300"
        >
          {cmsNotice}
        </div>
      )}

      {/* Tabs + Primary Add Action */}
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                id: 'departments',
                ar: `الأقسام (${draftDepartments.length})`,
                en: `Departments (${draftDepartments.length})`,
              },
              { id: 'doctors', ar: `الأطباء (${doctors.length})`, en: `Doctors (${doctors.length})` },
              {
                id: 'services',
                ar: `الخدمات الطبية (${services.length})`,
                en: `Services (${services.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#1B4965] text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {lang === 'ar' ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        {canEdit && activeTab === 'departments' && (
          <button
            type="button"
            onClick={createNewDepartmentDraft}
            className="px-3.5 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة قسم جديد' : 'Add Department'}</span>
          </button>
        )}

        {canEdit && activeTab === 'doctors' && (
          <button
            type="button"
            onClick={() =>
              setEditingDoc({
                id: `doc-${Date.now()}`,
                slug: `specialist-${Date.now().toString().slice(-4)}`,
                nameAr: '',
                nameEn: '',
                roleTitle: '',
                departmentId: 'neurosurgery',
                departmentIds: ['neurosurgery'],
                imageUrl: null,
                imagePlaceholderNote: 'صورة تجريبية قابلة للاستبدال',
                bio: '',
                qualifications: ['مؤهل تخصصي قابل للتعديل'],
                experiences: ['خبرة سريرية قابلة للتعديل'],
                focusAreas: ['مجال تركيز تخصصي'],
                serviceIds: [],
                isFeatured: false,
                isProfileEditableNote: 'حقل قابل للاستبدال ببيانات الطبيب المعتمدة',
                status: 'published',
              })
            }
            className="px-3.5 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة طبيب' : 'Add Physician'}</span>
          </button>
        )}

        {canEdit && activeTab === 'services' && (
          <button
            type="button"
            onClick={() =>
              setEditingSrv({
                id: `srv-${Date.now()}`,
                slug: `service-${Date.now().toString().slice(-4)}`,
                title: '',
                departmentId: 'neurosurgery',
                departmentIds: ['neurosurgery'],
                doctorId: doctors[0]?.id || null,
                shortDesc: '',
                details: ['تفصيل إجرائي قابل للتعديل'],
                durationNote: '30 دقيقة',
                image: '/src/assets/images/dept_neurosurgery_suite_1795286629702.jpg',
                featuredOnHome: false,
                status: 'published',
              })
            }
            className="px-3.5 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إضافة خدمة طبية' : 'Add Service'}</span>
          </button>
        )}
      </div>

      {/* Tab 1: Departments */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {draftDepartments.map((draftDept) => {
            const publishedMatch = departments.find((p) => p.id === draftDept.id);
            const hasPendingDraft =
              draftDept.status === 'draft' ||
              !publishedMatch ||
              JSON.stringify(publishedMatch) !== JSON.stringify(draftDept);
            const isArchived = draftDept.status === 'archived';
            const accent = resolveDepartmentAccent(draftDept.id, draftDept.theme);

            return (
              <div
                key={draftDept.id}
                className={`bg-white dark:bg-[#1E293B] rounded-xl border overflow-hidden ${
                  isArchived
                    ? 'border-amber-200 bg-amber-50/30 opacity-75'
                    : 'border-slate-200 dark:border-[#334155]'
                }`}
              >
                <div
                  className="h-1.5 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${accent.primary}, ${accent.accent})`,
                  }}
                />
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs text-slate-500 font-mono" dir="ltr">
                        /{draftDept.slug} · {draftDept.nameEn}
                      </span>
                      <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                        {draftDept.nameAr}
                      </h2>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${
                        isArchived
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : hasPendingDraft
                          ? 'bg-sky-50 text-[#1B4965] border-sky-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isArchived
                        ? lang === 'ar'
                          ? 'مؤرشف'
                          : 'Archived'
                        : hasPendingDraft
                        ? lang === 'ar'
                          ? 'مسودة للمراجعة'
                          : 'Pending Draft'
                        : lang === 'ar'
                        ? 'منشور'
                        : 'Published'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {draftDept.shortDesc}
                  </p>
                  <div className="text-[11px] text-slate-500 flex flex-wrap gap-4 tabular-nums">
                    <span>{draftDept.workingHoursNote}</span>
                    <span>
                      {(draftDept.branchIds || []).length}{' '}
                      {lang === 'ar' ? 'فروع مرتبطة' : 'Branches'}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openDeptEditor(draftDept)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'تحرير القسم' : 'Edit'}</span>
                        </button>
                      )}

                      <Link
                        to={`/departments/${draftDept.slug}?preview=draft`}
                        target="_blank"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-[#1B4965] dark:text-[#93C5FD] hover:bg-slate-50 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'معاينة' : 'Preview'}</span>
                      </Link>

                      {hasPendingDraft && !isArchived && canPublish && (
                        <button
                          type="button"
                          onClick={() => {
                            publishDepartment(draftDept.id);
                            notify(lang === 'ar' ? 'تم نشر القسم بنجاح.' : 'Department published.');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'نشر الآن' : 'Publish'}</span>
                        </button>
                      )}

                      {hasPendingDraft && publishedMatch && canEdit && (
                        <button
                          type="button"
                          onClick={() => discardDepartmentDraft(draftDept.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600"
                        >
                          {lang === 'ar' ? 'تجاهل المسودة' : 'Discard Draft'}
                        </button>
                      )}
                    </div>

                    {canArchive &&
                      (isArchived ? (
                        <button
                          type="button"
                          onClick={() => restoreStatus('department', draftDept.id)}
                          className="px-3 py-1.5 rounded-lg border border-emerald-300 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'استعادة' : 'Restore'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => requestArchiveDepartment(draftDept)}
                          className="px-3 py-1.5 rounded-lg border border-amber-300 text-xs font-semibold text-amber-800 hover:bg-amber-50 inline-flex items-center gap-1"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'أرشفة' : 'Archive'}</span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Doctors */}
      {activeTab === 'doctors' && (
        <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'اسم الطبيب' : 'Physician Name'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الصفة' : 'Role'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الأقسام المرتبطة' : 'Departments'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الحالة' : 'Status'}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {lang === 'ar' ? 'إجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {doctors.map((doc) => {
                  const linkedIds = doc.departmentIds?.length
                    ? doc.departmentIds
                    : [doc.departmentId];
                  const deptNames = linkedIds
                    .map((id) => draftDepartments.find((d) => d.id === id)?.nameAr)
                    .filter(Boolean)
                    .join(' · ');
                  const isArchived = doc.status === 'archived';
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {doc.nameAr}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {doc.roleTitle}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{deptNames}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                            isArchived
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {isArchived
                            ? lang === 'ar'
                              ? 'مؤرشف'
                              : 'Archived'
                            : lang === 'ar'
                            ? 'منشور'
                            : 'Published'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end space-x-2 space-x-reverse whitespace-nowrap">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingDoc({
                                ...doc,
                                departmentIds: linkedIds,
                              })
                            }
                            className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 dark:text-slate-200 hover:bg-slate-100 font-medium"
                          >
                            {lang === 'ar' ? 'تعديل' : 'Edit'}
                          </button>
                        )}
                        {canArchive &&
                          (isArchived ? (
                            <button
                              type="button"
                              onClick={() => restoreStatus('doctor', doc.id)}
                              className="px-2.5 py-1 rounded border border-emerald-300 text-emerald-700 font-medium"
                            >
                              {lang === 'ar' ? 'استعادة' : 'Restore'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => requestArchiveDoctor(doc)}
                              className="px-2.5 py-1 rounded border border-amber-300 text-amber-800 font-medium"
                            >
                              {lang === 'ar' ? 'أرشفة' : 'Archive'}
                            </button>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Services */}
      {activeTab === 'services' && (
        <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الخدمة' : 'Service'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الأقسام المرتبطة' : 'Departments'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'المدة التقديرية' : 'Duration'}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {lang === 'ar' ? 'الحالة' : 'Status'}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {lang === 'ar' ? 'إجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {services.map((srv) => {
                  const linkedIds = srv.departmentIds?.length
                    ? srv.departmentIds
                    : [srv.departmentId];
                  const deptNames = linkedIds
                    .map((id) => draftDepartments.find((d) => d.id === id)?.nameAr)
                    .filter(Boolean)
                    .join(' · ');
                  const isArchived = srv.status === 'archived';
                  return (
                    <tr key={srv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {srv.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{deptNames}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {srv.durationNote}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                            isArchived
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {isArchived
                            ? lang === 'ar'
                              ? 'مؤرشف'
                              : 'Archived'
                            : lang === 'ar'
                            ? 'منشور'
                            : 'Published'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end space-x-2 space-x-reverse whitespace-nowrap">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingSrv({
                                ...srv,
                                departmentIds: linkedIds,
                              })
                            }
                            className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 dark:text-slate-200 hover:bg-slate-100 font-medium"
                          >
                            {lang === 'ar' ? 'تعديل' : 'Edit'}
                          </button>
                        )}
                        {canArchive &&
                          (isArchived ? (
                            <button
                              type="button"
                              onClick={() => restoreStatus('service', srv.id)}
                              className="px-2.5 py-1 rounded border border-emerald-300 text-emerald-700 font-medium"
                            >
                              {lang === 'ar' ? 'استعادة' : 'Restore'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => requestArchiveService(srv)}
                              className="px-2.5 py-1 rounded border border-amber-300 text-amber-800 font-medium"
                            >
                              {lang === 'ar' ? 'أرشفة' : 'Archive'}
                            </button>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rich Department Editor Modal */}
      {editingDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handlePublishDept}
            className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-[#334155] max-w-3xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {editingDept.nameAr
                  ? `${lang === 'ar' ? 'تحرير القسم:' : 'Edit Department:'} ${editingDept.nameAr}`
                  : lang === 'ar'
                  ? 'إنشاء قسم طبي جديد'
                  : 'Create New Department'}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'basic', ar: 'المعلومات الأساسية', en: 'Basic Info' },
                    { id: 'themeHero', ar: 'الهوية والواجهة', en: 'Theme & Hero' },
                    { id: 'sectionsContent', ar: 'المحتوى وترتيب الأقسام', en: 'Modules & Order' },
                    { id: 'seoBranches', ar: 'الفروع وSEO', en: 'Branches & SEO' },
                  ] as const
                ).map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setDeptEditorTab(tItem.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      deptEditorTab === tItem.id
                        ? 'bg-[#1B4965] text-white'
                        : 'bg-slate-100 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? tItem.ar : tItem.en}
                  </button>
                ))}
              </div>
            </div>

            {deptEditorTab === 'basic' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      الاسم العربي *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingDept.nameAr}
                      onChange={(e) => setEditingDept({ ...editingDept, nameAr: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      الاسم الإنجليزي *
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={editingDept.nameEn}
                      onChange={(e) => setEditingDept({ ...editingDept, nameEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      المعرف النصي (Slug)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={editingDept.slug}
                      onChange={(e) => setEditingDept({ ...editingDept, slug: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(editingDept.isPharmacy)}
                        onChange={(e) =>
                          setEditingDept({ ...editingDept, isPharmacy: e.target.checked })
                        }
                      />
                      <span>قسم صيدلية ومتجر طبي</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    الوصف المختصر
                  </label>
                  <textarea
                    rows={2}
                    value={editingDept.shortDesc}
                    onChange={(e) => setEditingDept({ ...editingDept, shortDesc: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    النبذة الكاملة للقسم
                  </label>
                  <textarea
                    rows={3}
                    value={editingDept.fullOverview}
                    onChange={(e) =>
                      setEditingDept({ ...editingDept, fullOverview: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    نقاط نطاق العمل (سطر لكل نقطة)
                  </label>
                  <textarea
                    rows={3}
                    value={editingDept.scopeItems.join('\n')}
                    onChange={(e) =>
                      setEditingDept({
                        ...editingDept,
                        scopeItems: e.target.value.split('\n').filter((x) => x.trim()),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      أوقات العمل
                    </label>
                    <input
                      type="text"
                      value={editingDept.workingHoursNote}
                      onChange={(e) =>
                        setEditingDept({ ...editingDept, workingHoursNote: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      ملاحظة التواصل
                    </label>
                    <input
                      type="text"
                      value={editingDept.contactNote}
                      onChange={(e) =>
                        setEditingDept({ ...editingDept, contactNote: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <AdminImageField
                  label="صورة القسم الرئيسية"
                  value={editingDept.image}
                  onChange={(url) => setEditingDept({ ...editingDept, image: url })}
                />
              </div>
            )}

            {deptEditorTab === 'themeHero' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block font-semibold mb-1">اللون الأساسي للقسم</label>
                    <input
                      type="color"
                      value={editingDept.theme?.primary || '#1B4965'}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          theme: {
                            primary: e.target.value,
                            accent: editingDept.theme?.accent || '#5FA8D3',
                            gold: editingDept.theme?.gold || '#D4A843',
                          },
                        })
                      }
                      className="h-10 w-full rounded border cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">اللون الثانوي (Accent)</label>
                    <input
                      type="color"
                      value={editingDept.theme?.accent || '#5FA8D3'}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          theme: {
                            primary: editingDept.theme?.primary || '#1B4965',
                            accent: e.target.value,
                            gold: editingDept.theme?.gold || '#D4A843',
                          },
                        })
                      }
                      className="h-10 w-full rounded border cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">الذهبي التكميلي (Gold)</label>
                    <input
                      type="color"
                      value={editingDept.theme?.gold || '#D4A843'}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          theme: {
                            primary: editingDept.theme?.primary || '#1B4965',
                            accent: editingDept.theme?.accent || '#5FA8D3',
                            gold: e.target.value,
                          },
                        })
                      }
                      className="h-10 w-full rounded border cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">عنوان الشارة في الـ Hero (عربي)</label>
                    <input
                      type="text"
                      value={editingDept.heroConfig?.badgeAr || ''}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          heroConfig: { ...editingDept.heroConfig, badgeAr: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Hero Badge (English)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={editingDept.heroConfig?.badgeEn || ''}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          heroConfig: { ...editingDept.heroConfig, badgeEn: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">النص التوضيحي للواجهة (عربي)</label>
                  <textarea
                    rows={2}
                    value={editingDept.heroConfig?.subtitleAr || ''}
                    onChange={(e) =>
                      setEditingDept({
                        ...editingDept,
                        heroConfig: { ...editingDept.heroConfig, subtitleAr: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">نص زر الحجز الرئيسي</label>
                  <input
                    type="text"
                    value={editingDept.ctaLabel}
                    onChange={(e) => setEditingDept({ ...editingDept, ctaLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}

            {deptEditorTab === 'sectionsContent' && (
              <div className="space-y-5 text-xs">
                {/* Section Order & Visibility */}
                <div className="space-y-2">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'إظهار وترتيب أقسام صفحة القسم'
                      : 'Section Visibility & Ordering'}
                  </p>
                  <div className="space-y-1.5 max-h-[240px] overflow-y-auto pe-1">
                    {[...(editingDept.sectionSettings || [])]
                      .sort((a, b) => a.order - b.order)
                      .map((sec, idx, arr) => (
                        <div
                          key={sec.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A]"
                        >
                          <label className="flex items-center gap-2 cursor-pointer font-medium">
                            <input
                              type="checkbox"
                              checked={sec.visible}
                              onChange={(e) => {
                                const next = arr.map((s) =>
                                  s.id === sec.id ? { ...s, visible: e.target.checked } : s
                                );
                                setEditingDept({ ...editingDept, sectionSettings: next });
                              }}
                            />
                            <span>{lang === 'ar' ? sec.labelAr : sec.labelEn}</span>
                          </label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSectionOrder(idx, -1)}
                              className="p-1 rounded border border-slate-300 disabled:opacity-40"
                              aria-label="تحريك لأعلى"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === arr.length - 1}
                              onClick={() => moveSectionOrder(idx, 1)}
                              className="p-1 rounded border border-slate-300 disabled:opacity-40"
                              aria-label="تحريك لأسفل"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Equipment Manager */}
                <div className="space-y-2 border-t border-slate-200 dark:border-slate-700 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">الأجهزة والتقنيات</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingDept({
                          ...editingDept,
                          equipmentList: [
                            ...(editingDept.equipmentList || []),
                            { name: 'جهاز طبي جديد', purpose: 'وصف الاستخدام العلاجي' },
                          ],
                        })
                      }
                      className="px-2.5 py-1 rounded bg-[#1B4965] text-white text-[11px] font-semibold"
                    >
                      + إضافة جهاز
                    </button>
                  </div>
                  {(editingDept.equipmentList || []).map((eq, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                      <input
                        type="text"
                        value={eq.name}
                        onChange={(e) => {
                          const list = [...(editingDept.equipmentList || [])];
                          list[i] = { ...list[i], name: e.target.value };
                          setEditingDept({ ...editingDept, equipmentList: list });
                        }}
                        className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300"
                      />
                      <input
                        type="text"
                        value={eq.purpose}
                        onChange={(e) => {
                          const list = [...(editingDept.equipmentList || [])];
                          list[i] = { ...list[i], purpose: e.target.value };
                          setEditingDept({ ...editingDept, equipmentList: list });
                        }}
                        className="sm:col-span-6 px-2.5 py-1.5 rounded border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const list = (editingDept.equipmentList || []).filter((_, idx) => idx !== i);
                          setEditingDept({ ...editingDept, equipmentList: list });
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        aria-label="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {deptEditorTab === 'seoBranches' && (
              <div className="space-y-4 text-xs">
                <MultiSelect
                  label={lang === 'ar' ? 'الفروع المرتبطة بهذا القسم' : 'Linked Clinic Branches'}
                  values={editingDept.branchIds || []}
                  onChange={(branchIds) => setEditingDept({ ...editingDept, branchIds })}
                  options={toBranchOptions(clinicLocationsData, lang)}
                  placeholder={lang === 'ar' ? 'اختر الفروع المتاح بها القسم...' : 'Select branches...'}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block font-semibold mb-1">عنوان SEO (عربي)</label>
                    <input
                      type="text"
                      value={editingDept.seo?.titleAr || ''}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          seo: { ...editingDept.seo, titleAr: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">SEO Title (English)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={editingDept.seo?.titleEn || ''}
                      onChange={(e) =>
                        setEditingDept({
                          ...editingDept,
                          seo: { ...editingDept.seo, titleEn: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">وصف SEO تعريفي (Meta Description)</label>
                  <textarea
                    rows={2}
                    value={editingDept.seo?.descriptionAr || ''}
                    onChange={(e) =>
                      setEditingDept({
                        ...editingDept,
                        seo: { ...editingDept.seo, descriptionAr: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setEditingDept(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                {lang === 'ar' ? 'إغلاق' : 'Cancel'}
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveDeptDraft}
                  className="px-4 py-2 rounded-lg border border-[#1B4965] text-[#1B4965] dark:text-[#93C5FD] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'حفظ كمسودة' : 'Save Draft'}</span>
                </button>
                {canPublish && (
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'نشر التعديلات' : 'Publish Changes'}</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Edit Doctor Modal */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDoc}
            className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {lang === 'ar' ? 'بيانات الطبيب' : 'Physician Details'}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  الاسم الكامل (عربي) *
                </label>
                <input
                  type="text"
                  required
                  value={editingDoc.nameAr}
                  onChange={(e) => setEditingDoc({ ...editingDoc, nameAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  المسمى الوظيفي *
                </label>
                <input
                  type="text"
                  required
                  value={editingDoc.roleTitle}
                  onChange={(e) => setEditingDoc({ ...editingDoc, roleTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <CustomSelect
                label="القسم الرئيسي"
                value={editingDoc.departmentId}
                onChange={(val) =>
                  setEditingDoc({
                    ...editingDoc,
                    departmentId: val as DepartmentId,
                    departmentIds: Array.from(new Set([val, ...(editingDoc.departmentIds || [])])),
                  })
                }
                options={toDepartmentOptions(draftDepartments, lang)}
              />

              <MultiSelect
                label="الأقسام المرتبطة الإضافية (اختياري)"
                values={editingDoc.departmentIds || [editingDoc.departmentId]}
                onChange={(vals) =>
                  setEditingDoc({
                    ...editingDoc,
                    departmentIds: vals.length > 0 ? vals : [editingDoc.departmentId],
                  })
                }
                options={toDepartmentOptions(draftDepartments, lang)}
              />

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  النبذة التعريفية
                </label>
                <textarea
                  rows={3}
                  value={editingDoc.bio}
                  onChange={(e) => setEditingDoc({ ...editingDoc, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <AdminImageField
                label="صورة الطبيب (اختياري)"
                value={editingDoc.imageUrl}
                onChange={(url) => setEditingDoc({ ...editingDoc, imageUrl: url })}
                onClear={() => setEditingDoc({ ...editingDoc, imageUrl: null })}
              />
              <CustomSelect
                label="حالة النشر"
                value={editingDoc.status || 'published'}
                onChange={(val) =>
                  setEditingDoc({ ...editingDoc, status: val as PublishStatus })
                }
                options={[
                  { value: 'published', label: 'منشور' },
                  { value: 'draft', label: 'مسودة' },
                  { value: 'archived', label: 'مؤرشف' },
                ]}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold"
              >
                {lang === 'ar' ? 'حفظ' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingSrv && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSrv}
            className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {lang === 'ar' ? 'بيانات الخدمة الطبية' : 'Service Details'}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  عنوان الخدمة *
                </label>
                <input
                  type="text"
                  required
                  value={editingSrv.title}
                  onChange={(e) => setEditingSrv({ ...editingSrv, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CustomSelect
                  label="القسم الرئيسي"
                  value={editingSrv.departmentId}
                  onChange={(val) =>
                    setEditingSrv({
                      ...editingSrv,
                      departmentId: val as DepartmentId,
                      departmentIds: Array.from(new Set([val, ...(editingSrv.departmentIds || [])])),
                    })
                  }
                  options={toDepartmentOptions(draftDepartments, lang)}
                />

                <SearchableSelect
                  label="الطبيب المسؤول"
                  value={editingSrv.doctorId || ''}
                  onChange={(val) => setEditingSrv({ ...editingSrv, doctorId: val || null })}
                  options={toDoctorOptions(
                    doctors,
                    lang,
                    lang === 'ar' ? 'بدون تحديد طبيب' : 'Unassigned'
                  )}
                />
              </div>

              <MultiSelect
                label="الأقسام المرتبطة بالخدمة"
                values={editingSrv.departmentIds || [editingSrv.departmentId]}
                onChange={(vals) =>
                  setEditingSrv({
                    ...editingSrv,
                    departmentIds: vals.length > 0 ? vals : [editingSrv.departmentId],
                  })
                }
                options={toDepartmentOptions(draftDepartments, lang)}
              />

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  الوصف المختصر *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingSrv.shortDesc}
                  onChange={(e) => setEditingSrv({ ...editingSrv, shortDesc: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  ملاحظة المدة
                </label>
                <input
                  type="text"
                  value={editingSrv.durationNote}
                  onChange={(e) => setEditingSrv({ ...editingSrv, durationNote: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <AdminImageField
                label="صورة الخدمة الطبية"
                value={editingSrv.image}
                onChange={(url) => setEditingSrv({ ...editingSrv, image: url })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSrv(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1B4965] text-white text-xs font-semibold"
              >
                {lang === 'ar' ? 'حفظ' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Relationship Impact Warning Modal before Archive */}
      {archiveConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'تأكيد الأرشفة والتنبيه بالارتباطات'
                    : 'Archive Impact Confirmation'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {lang === 'ar'
                    ? `أنت على وشك أرشفة "${archiveConfirm.title}" وإخفائه من الموقع العام.`
                    : `You are about to archive "${archiveConfirm.title}" from public view.`}
                </p>
              </div>
            </div>

            {archiveConfirm.impacts.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-semibold">
                  {lang === 'ar' ? 'تنبيه الارتباطات النشطة:' : 'Active linked records:'}
                </p>
                <ul className="list-disc list-inside">
                  {archiveConfirm.impacts.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setArchiveConfirm(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                {lang === 'ar' ? 'تراجع' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmArchive}
                className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold"
              >
                {lang === 'ar' ? 'تأكيد الأرشفة' : 'Confirm Archive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

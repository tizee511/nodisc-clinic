import {
  Department,
  DepartmentId,
  DepartmentSectionConfig,
  Doctor,
  MedicalService,
  PublishStatus,
} from '../types/clinic';
import { ClinicLocationItem } from '../data/locations';
import { Specialization } from '../data/specializations';

export const DEFAULT_CLINICAL_SECTIONS: DepartmentSectionConfig[] = [
  { id: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', visible: true, order: 1 },
  { id: 'specializations', labelAr: 'التخصصات الدقيقة', labelEn: 'Subspecialties', visible: true, order: 2 },
  { id: 'workAreas', labelAr: 'مجالات العمل', labelEn: 'Clinical Focus', visible: true, order: 3 },
  { id: 'services', labelAr: 'الخدمات الطبية', labelEn: 'Services', visible: true, order: 4 },
  { id: 'doctors', labelAr: 'الفريق الطبي', labelEn: 'Medical Team', visible: true, order: 5 },
  { id: 'patientJourney', labelAr: 'رحلة المريض', labelEn: 'Patient Journey', visible: true, order: 6 },
  { id: 'equipment', labelAr: 'الأجهزة والتقنيات', labelEn: 'Equipment', visible: true, order: 7 },
  { id: 'gallery', labelAr: 'معرض القسم', labelEn: 'Gallery', visible: true, order: 8 },
  { id: 'pharmacyShowcase', labelAr: 'أقسام الصيدلية', labelEn: 'Pharmacy Store', visible: false, order: 9 },
  { id: 'campaigns', labelAr: 'الحملات الطبية', labelEn: 'Campaigns', visible: true, order: 10 },
  { id: 'stories', labelAr: 'قصص التعافي', labelEn: 'Recovery Stories', visible: true, order: 11 },
  { id: 'reviews', labelAr: 'آراء المرضى', labelEn: 'Reviews', visible: true, order: 12 },
  { id: 'library', labelAr: 'المكتبة التوعوية', labelEn: 'Education', visible: true, order: 13 },
  { id: 'locations', labelAr: 'الفروع وساعات العمل', labelEn: 'Branches & Hours', visible: true, order: 14 },
  { id: 'faq', labelAr: 'الأسئلة الشائعة', labelEn: 'FAQ', visible: true, order: 15 },
  { id: 'cta', labelAr: 'احجز موعدك', labelEn: 'Book Appointment', visible: true, order: 16 },
];

export const DEFAULT_PHARMACY_SECTIONS: DepartmentSectionConfig[] = [
  { id: 'overview', labelAr: 'عن الصيدلية', labelEn: 'Overview', visible: true, order: 1 },
  { id: 'workAreas', labelAr: 'نطاق الصرف والخدمة', labelEn: 'Pharmacy Scope', visible: true, order: 2 },
  { id: 'pharmacyShowcase', labelAr: 'أقسام المتجر والوصفات', labelEn: 'Store Categories & Rx', visible: true, order: 3 },
  { id: 'services', labelAr: 'خدمات الصيدلية', labelEn: 'Pharmacy Services', visible: true, order: 4 },
  { id: 'patientJourney', labelAr: 'آلية الصرف والتوصيل', labelEn: 'Dispensing Journey', visible: true, order: 5 },
  { id: 'library', labelAr: 'مقالات التوعية الدوائية', labelEn: 'Medication Guides', visible: true, order: 6 },
  { id: 'locations', labelAr: 'الفروع وساعات العمل', labelEn: 'Branches & Hours', visible: true, order: 7 },
  { id: 'faq', labelAr: 'الأسئلة الشائعة', labelEn: 'FAQ', visible: true, order: 8 },
  { id: 'cta', labelAr: 'تصفح المتجر', labelEn: 'Open Store', visible: true, order: 9 },
  // Clinical surgical/rehab blocks disabled by default for Pharmacy
  { id: 'specializations', labelAr: 'التخصصات الدقيقة', labelEn: 'Subspecialties', visible: false, order: 10 },
  { id: 'doctors', labelAr: 'الفريق الطبي', labelEn: 'Medical Team', visible: false, order: 11 },
  { id: 'equipment', labelAr: 'الأجهزة والتقنيات', labelEn: 'Equipment', visible: false, order: 12 },
  { id: 'gallery', labelAr: 'معرض القسم', labelEn: 'Gallery', visible: false, order: 13 },
  { id: 'campaigns', labelAr: 'الحملات الطبية', labelEn: 'Campaigns', visible: false, order: 14 },
  { id: 'stories', labelAr: 'قصص التعافي', labelEn: 'Recovery Stories', visible: false, order: 15 },
  { id: 'reviews', labelAr: 'آراء المرضى', labelEn: 'Reviews', visible: false, order: 16 },
];

export function getDefaultSectionSettings(isPharmacy?: boolean): DepartmentSectionConfig[] {
  const base = isPharmacy ? DEFAULT_PHARMACY_SECTIONS : DEFAULT_CLINICAL_SECTIONS;
  return base.map((item) => ({ ...item }));
}

export function isNotArchived(record?: { status?: PublishStatus } | null): boolean {
  return Boolean(record && record.status !== 'archived');
}

export function isPubliclyPublished(record?: { status?: PublishStatus } | null): boolean {
  return Boolean(record && record.status !== 'archived' && record.status !== 'draft');
}

export function matchesDepartment(
  entity: { departmentId?: DepartmentId; departmentIds?: DepartmentId[] },
  departmentId: DepartmentId
): boolean {
  if (!departmentId) return true;
  if (entity.departmentId === departmentId) return true;
  if (Array.isArray(entity.departmentIds) && entity.departmentIds.includes(departmentId)) {
    return true;
  }
  return false;
}

export function matchesBranch(
  branch: ClinicLocationItem,
  department: Pick<Department, 'id' | 'branchIds'>
): boolean {
  if (Array.isArray(department.branchIds) && department.branchIds.length > 0) {
    return department.branchIds.includes(branch.id);
  }
  return Array.isArray(branch.departmentIds) && branch.departmentIds.includes(department.id);
}

export function matchesServiceBranch(
  service: Pick<MedicalService, 'branchIds' | 'departmentId' | 'departmentIds'>,
  branchId: string,
  allBranches: ClinicLocationItem[]
): boolean {
  if (!branchId) return true;
  if (Array.isArray(service.branchIds) && service.branchIds.length > 0) {
    return service.branchIds.includes(branchId);
  }
  const branch = allBranches.find((b) => b.id === branchId);
  if (!branch) return true;
  return branch.departmentIds.some((deptId) => matchesDepartment(service, deptId));
}

export function matchesDoctorBranch(
  doctor: Pick<Doctor, 'branchIds' | 'departmentId' | 'departmentIds'>,
  branchId: string,
  allBranches: ClinicLocationItem[]
): boolean {
  if (!branchId) return true;
  if (Array.isArray(doctor.branchIds) && doctor.branchIds.length > 0) {
    return doctor.branchIds.includes(branchId);
  }
  const branch = allBranches.find((b) => b.id === branchId);
  if (!branch) return true;
  return branch.departmentIds.some((deptId) => matchesDepartment(doctor, deptId));
}

export function matchesServiceSpecialization(
  service: Pick<MedicalService, 'specializationIds' | 'departmentId' | 'departmentIds'>,
  specializationId: string,
  allSpecializations: Array<Pick<Specialization, 'id' | 'slug' | 'departmentId'>>
): boolean {
  if (!specializationId) return true;
  if (Array.isArray(service.specializationIds) && service.specializationIds.length > 0) {
    return service.specializationIds.includes(specializationId);
  }
  const spec = allSpecializations.find((sp) => sp.id === specializationId || sp.slug === specializationId);
  if (!spec) return true;
  return matchesDepartment(service, spec.departmentId);
}

export function getBranchesForDepartment(
  branches: ClinicLocationItem[],
  department: Pick<Department, 'id' | 'branchIds'>
): ClinicLocationItem[] {
  return branches.filter((branch) => matchesBranch(branch, department));
}

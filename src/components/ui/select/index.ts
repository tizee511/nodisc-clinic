import { Department, Doctor, MedicalService } from '../../../types/clinic';
import { ClinicLocationItem } from '../../../data/locations';
import { resolveDepartmentAccent } from '../../../theme/tokens';
import { Language } from '../../../context/LanguageContext';
import { SelectOptionData } from './types';

export { CustomSelect } from './CustomSelect';
export type { CustomSelectProps } from './CustomSelect';
export { SearchableSelect } from './SearchableSelect';
export type { SearchableSelectProps } from './SearchableSelect';
export { MultiSelect } from './MultiSelect';
export type { MultiSelectProps } from './MultiSelect';
export { Combobox, DropdownMenu } from './Combobox';
export type { ComboboxProps, DropdownMenuItem } from './Combobox';
export { SelectOptionRenderer } from './SelectOptionRenderer';
export { SelectBottomSheet } from './SelectBottomSheet';
export type { SelectOptionData, SelectGroupData, SelectSize, BaseSelectProps } from './types';

export function toDepartmentOptions(
  departments: Department[],
  lang: Language,
  includeAllLabel?: string
): SelectOptionData[] {
  const list: SelectOptionData[] = departments.map((dept) => {
    const accent = resolveDepartmentAccent(dept.id, dept.theme);
    return {
      value: dept.id,
      label: lang === 'ar' ? dept.nameAr : dept.nameEn || dept.nameAr,
      subtitle: lang === 'ar' ? dept.nameEn : dept.nameAr,
      accentColor: accent.primary,
      keywords: [dept.nameAr, dept.nameEn, dept.slug],
    };
  });
  if (includeAllLabel) {
    return [{ value: '', label: includeAllLabel }, ...list];
  }
  return list;
}

export function toDoctorOptions(
  doctors: Doctor[],
  lang: Language,
  includeAllLabel?: string
): SelectOptionData[] {
  const list: SelectOptionData[] = doctors.map((doc) => ({
    value: doc.id,
    label: lang === 'ar' ? doc.nameAr : doc.nameEn || doc.nameAr,
    subtitle: doc.roleTitle,
    avatarUrl: doc.imageUrl,
    keywords: [doc.nameAr, doc.nameEn, doc.roleTitle],
  }));
  if (includeAllLabel) {
    return [{ value: '', label: includeAllLabel }, ...list];
  }
  return list;
}

export function toServiceOptions(
  services: MedicalService[],
  lang: Language,
  includeEmptyLabel?: string
): SelectOptionData[] {
  const list: SelectOptionData[] = services.map((srv) => ({
    value: srv.id,
    label: srv.title,
    subtitle: srv.durationNote,
    keywords: [srv.title, srv.shortDesc, srv.slug],
  }));
  if (includeEmptyLabel) {
    return [{ value: '', label: includeEmptyLabel }, ...list];
  }
  return list;
}

export function toBranchOptions(
  branches: ClinicLocationItem[],
  lang: Language,
  includeAllLabel?: string
): SelectOptionData[] {
  const list: SelectOptionData[] = branches.map((br) => ({
    value: br.id,
    label: lang === 'ar' ? br.nameAr : br.nameEn,
    subtitle: lang === 'ar' ? `${br.cityAr} · ${br.workingHoursAr}` : `${br.cityEn} · ${br.workingHoursEn}`,
    keywords: [br.nameAr, br.nameEn, br.cityAr, br.cityEn, br.districtAr],
  }));
  if (includeAllLabel) {
    return [{ value: '', label: includeAllLabel }, ...list];
  }
  return list;
}

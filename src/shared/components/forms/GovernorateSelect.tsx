import React, { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import { SearchableSelect, SelectOptionData } from '../../../components/ui/select';
import { useLanguage } from '../../../context/LanguageContext';
import { YEMEN_GOVERNORATES } from '../../data/yemen-governorates';

export interface GovernorateSelectProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  clearable?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'clinic' | 'store';
  valueMode?: 'name' | 'id';
  className?: string;
}

export const GovernorateSelect: React.FC<GovernorateSelectProps> = ({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  hint,
  clearable = true,
  disabled = false,
  size = 'md',
  variant = 'clinic',
  valueMode = 'name',
  className = '',
}) => {
  const { lang } = useLanguage();

  const options = useMemo<SelectOptionData[]>(
    () =>
      YEMEN_GOVERNORATES.map((gov) => ({
        value: valueMode === 'id' ? gov.id : gov.nameAr,
        label: lang === 'ar' ? gov.nameAr : gov.nameEn,
        subtitle: lang === 'ar' ? gov.nameEn : gov.nameAr,
        icon: <MapPin className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3]" />,
        keywords: [gov.nameAr, gov.nameEn, gov.id, ...gov.keywords],
      })),
    [lang, valueMode]
  );

  return (
    <SearchableSelect
      id={id || name}
      name={name}
      label={label ?? (lang === 'ar' ? 'المحافظة' : 'Governorate')}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder ?? (lang === 'ar' ? 'اختر المحافظة...' : 'Select governorate...')}
      searchPlaceholder={lang === 'ar' ? 'ابحث باسم المحافظة...' : 'Search governorate...'}
      emptyText={lang === 'ar' ? 'لا توجد محافظة مطابقة' : 'No matching governorate'}
      required={required}
      error={error}
      hint={hint}
      clearable={clearable}
      disabled={disabled}
      size={size}
      variant={variant}
      className={className}
    />
  );
};

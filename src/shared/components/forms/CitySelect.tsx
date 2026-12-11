import React, { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import { SearchableSelect, SelectOptionData } from '../../../components/ui/select';
import { useLanguage } from '../../../context/LanguageContext';
import { YEMEN_CITIES } from '../../data/yemen-cities';
import { findYemenGovernorate, YEMEN_GOVERNORATES } from '../../data/yemen-governorates';

export interface CitySelectProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  governorateFilter?: string;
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

export const CitySelect: React.FC<CitySelectProps> = ({
  id,
  name,
  label,
  value,
  onChange,
  governorateFilter,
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

  const resolvedGovId = useMemo(() => {
    if (!governorateFilter) return undefined;
    return findYemenGovernorate(governorateFilter)?.id;
  }, [governorateFilter]);

  const options = useMemo<SelectOptionData[]>(() => {
    const filtered = resolvedGovId
      ? YEMEN_CITIES.filter((c) => c.governorateId === resolvedGovId)
      : YEMEN_CITIES;

    return filtered.map((city) => {
      const gov = YEMEN_GOVERNORATES.find((g) => g.id === city.governorateId);
      const govLabel = gov ? (lang === 'ar' ? gov.nameAr : gov.nameEn) : '';
      return {
        value: valueMode === 'id' ? city.id : city.nameAr,
        label: lang === 'ar' ? city.nameAr : city.nameEn,
        subtitle: govLabel,
        icon: <MapPin className="w-3.5 h-3.5 text-[#1B4965] dark:text-[#5FA8D3]" />,
        keywords: [city.nameAr, city.nameEn, govLabel, ...city.keywords],
      };
    });
  }, [resolvedGovId, lang, valueMode]);

  return (
    <SearchableSelect
      id={id || name}
      name={name}
      label={label ?? (lang === 'ar' ? 'المدينة' : 'City')}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder ?? (lang === 'ar' ? 'اختر المدينة...' : 'Select city...')}
      searchPlaceholder={lang === 'ar' ? 'ابحث باسم المدينة...' : 'Search city...'}
      emptyText={lang === 'ar' ? 'لا توجد مدينة مطابقة' : 'No matching city'}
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

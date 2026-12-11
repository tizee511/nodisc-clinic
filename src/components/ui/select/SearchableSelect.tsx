import React, { useMemo, useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Loader2, Search, X } from 'lucide-react';
import { matchesNormalizedQuery } from '../../../utils/arabicText';
import { SelectOptionRenderer } from './SelectOptionRenderer';
import { SelectBottomSheet } from './SelectBottomSheet';
import {
  BaseSelectProps,
  SELECT_SIZE_CLASSES,
  SelectGroupData,
  SelectOptionData,
  useIsMobileViewport,
  useResolvedDir,
} from './types';

export interface SearchableSelectProps<T extends string = string> extends BaseSelectProps<T> {
  searchPlaceholder?: string;
}

export function SearchableSelect<T extends string = string>({
  id,
  label,
  hint,
  error,
  required,
  value,
  onChange,
  options = [],
  groups,
  placeholder,
  disabled = false,
  loading = false,
  clearable = true,
  clearLabel,
  searchPlaceholder,
  emptyText,
  loadingText,
  size = 'md',
  variant = 'clinic',
  dir: explicitDir,
  className = '',
  triggerClassName = '',
  ariaLabel,
  renderOption,
  renderValue,
  mobileBottomSheet = true,
  dataTestId,
}: SearchableSelectProps<T>) {
  const isStore = variant === 'store';
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const isMobile = useIsMobileViewport();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const flatOptions = useMemo<SelectOptionData<T>[]>(() => {
    if (groups && groups.length > 0) return groups.flatMap((g) => g.options);
    return options;
  }, [groups, options]);

  const selectedOption = useMemo(
    () => flatOptions.find((opt) => opt.value === value),
    [flatOptions, value]
  );

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return flatOptions;
    return flatOptions.filter((opt) => {
      const haystack = [opt.label, opt.description, opt.subtitle, ...(opt.keywords || [])]
        .filter(Boolean)
        .join(' ');
      return matchesNormalizedQuery(haystack, query);
    });
  }, [flatOptions, query]);

  const useSheet = mobileBottomSheet && isMobile;

  const triggerClasses = [
    'w-full inline-flex items-center justify-between gap-2 rounded-xl border transition-all duration-150 text-start outline-none',
    isStore
      ? 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#F8FAFC]'
      : 'bg-white dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#F8FAFC]',
    isStore
      ? 'focus-visible:ring-2 focus-visible:ring-[#6CBE45]/45 focus-visible:border-[#6CBE45]'
      : 'focus-visible:ring-2 focus-visible:ring-[#5FA8D3]/45 focus-visible:border-[#5FA8D3]',
    error
      ? 'border-rose-500 dark:border-rose-400'
      : isStore
      ? 'border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#6CBE45]'
      : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#5FA8D3]',
    disabled ? 'opacity-60 cursor-not-allowed bg-[#F1F5F9] dark:bg-[#1E293B]' : 'cursor-pointer',
    SELECT_SIZE_CLASSES[size],
    triggerClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery('');
      setActiveIndex(0);
    } else {
      setActiveIndex(0);
    }
  };

  const handleKeyDownOnList = (e: React.KeyboardEvent) => {
    if (filteredOptions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[activeIndex];
      if (target && !target.disabled) {
        onChange(target.value);
        handleOpenChange(false);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleOpenChange(false);
    }
  };

  const triggerButton = (
    <button
      id={id}
      type="button"
      disabled={disabled || loading}
      role="combobox"
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-label={ariaLabel || label}
      data-testid={dataTestId}
      onClick={() => useSheet && handleOpenChange(!open)}
      className={triggerClasses}
    >
      <span className="min-w-0 flex-1 flex items-center gap-2">
        {selectedOption ? (
          renderValue ? (
            renderValue(selectedOption)
          ) : (
            <>
              {selectedOption.avatarUrl && (
                <img
                  src={selectedOption.avatarUrl}
                  alt=""
                  className="w-5 h-5 rounded-full object-cover shrink-0"
                />
              )}
              {selectedOption.accentColor && !selectedOption.avatarUrl && (
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedOption.accentColor }}
                />
              )}
              <span className="truncate font-medium">{selectedOption.label}</span>
            </>
          )
        ) : (
          <span className="truncate text-[#64748B] dark:text-[#94A3B8]">
            {placeholder || (isRTL ? 'ابحث واختر...' : 'Search & select...')}
          </span>
        )}
      </span>

      <span className="flex items-center gap-1 shrink-0">
        {clearable && value !== '' && !disabled && (
          <span
            role="button"
            tabIndex={0}
            aria-label={clearLabel || (isRTL ? 'مسح الاختيار' : 'Clear selection')}
            onClick={(e) => {
              e.stopPropagation();
              onChange('' as T);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                e.preventDefault();
                onChange('' as T);
              }
            }}
            className="p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-[#64748B]"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
        {loading ? (
          <Loader2 className={`w-4 h-4 animate-spin ${isStore ? 'text-[#6CBE45]' : 'text-[#5FA8D3]'}`} />
        ) : (
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        )}
      </span>
    </button>
  );

  return (
    <div dir={dir} className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-[#E2E8F0]"
        >
          {label}
          {required && <span className="text-rose-600 ms-1">*</span>}
        </label>
      )}

      {useSheet ? (
        <>
          {triggerButton}
          <SelectBottomSheet
            open={open}
            onClose={() => handleOpenChange(false)}
            title={label || placeholder || ariaLabel}
            options={flatOptions}
            groups={groups as SelectGroupData<T>[] | undefined}
            selectedValues={[value]}
            searchable
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyText}
            clearable={clearable}
            clearLabel={clearLabel}
            onSelect={(nextVal) => onChange(nextVal)}
            onClear={() => onChange('' as T)}
            dir={dir}
            variant={variant}
            renderOption={renderOption}
          />
        </>
      ) : (
        <Popover.Root open={open} onOpenChange={handleOpenChange}>
          <Popover.Trigger asChild>{triggerButton}</Popover.Trigger>

          <Popover.Portal>
            <Popover.Content
              align={isRTL ? 'end' : 'start'}
              sideOffset={6}
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                searchInputRef.current?.focus();
              }}
              className="z-[85] w-[max(var(--radix-popover-trigger-width),260px)] max-w-[min(92vw,440px)] rounded-2xl border border-[#EAECF0] dark:border-[#2C3344] bg-white dark:bg-[#1B202C] text-[#1E293B] dark:text-[#F8FAFC] shadow-xl overflow-hidden animate-accordion-reveal"
            >
              <div className="p-2.5 border-b border-[#EAECF0] dark:border-[#2C3344]">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={handleKeyDownOnList}
                    placeholder={
                      searchPlaceholder || (isRTL ? 'ابحث في الخيارات...' : 'Search options...')
                    }
                    className={`w-full min-h-[38px] ps-9 pe-8 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#141720] text-xs sm:text-sm text-[#1E293B] dark:text-[#F8FAFC] outline-none ${
                      isStore ? 'focus:border-[#6CBE45]' : 'focus:border-[#5FA8D3]'
                    }`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={isRTL ? 'مسح البحث' : 'Clear search'}
                      className="absolute top-1/2 -translate-y-1/2 end-2 p-0.5 rounded text-[#64748B] hover:text-[#1E293B]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div role="listbox" className="max-h-[260px] overflow-y-auto p-1.5 space-y-0.5">
                {loading ? (
                  <div className="py-8 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {loadingText || (isRTL ? 'جاري التحميل...' : 'Loading...')}
                  </div>
                ) : filteredOptions.length === 0 ? (
                  <div className="py-8 px-4 text-center space-y-2">
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1]">
                      {emptyText || (isRTL ? 'لا توجد نتائج مطابقة' : 'No matching options')}
                    </p>
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className={`text-xs font-bold hover:underline ${
                          isStore ? 'text-[#006464] dark:text-[#6CBE45]' : 'text-[#1B4965] dark:text-[#5FA8D3]'
                        }`}
                      >
                        {isRTL ? 'مسح البحث' : 'Clear search'}
                      </button>
                    )}
                  </div>
                ) : (
                  filteredOptions.map((opt, idx) => {
                    const isSelected = opt.value === value;
                    const isHighlighted = idx === activeIndex;
                    return (
                      <button
                        key={opt.value || '__empty'}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          if (opt.disabled) return;
                          onChange(opt.value);
                          handleOpenChange(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center text-start transition-colors ${
                          isSelected
                            ? isStore
                              ? 'bg-[#E9F5E3] dark:bg-[#006464]/35'
                              : 'bg-[#E0F0F7] dark:bg-[#1B4965]/40'
                            : isHighlighted
                            ? isStore
                              ? 'bg-[#F9FAFB] dark:bg-[#222836]'
                              : 'bg-[#F0F7FB] dark:bg-[#243449]'
                            : isStore
                            ? 'hover:bg-[#F9FAFB] dark:hover:bg-[#222836]'
                            : 'hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                        } ${opt.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {renderOption ? (
                          renderOption(opt, { selected: isSelected, query })
                        ) : (
                          <SelectOptionRenderer
                            option={opt}
                            selected={isSelected}
                            query={query}
                            variant={variant}
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{hint}</p>}
    </div>
  );
}

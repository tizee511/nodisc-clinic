import React, { useMemo, useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { matchesNormalizedQuery } from '../../../utils/arabicText';
import { SelectOptionRenderer } from './SelectOptionRenderer';
import { SelectBottomSheet } from './SelectBottomSheet';
import {
  SELECT_SIZE_CLASSES,
  SelectOptionData,
  SelectSize,
  useIsMobileViewport,
  useResolvedDir,
} from './types';

export interface MultiSelectProps<T extends string = string> {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  values: T[];
  onChange: (values: T[]) => void;
  options: SelectOptionData<T>[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  maxSelections?: number;
  disabled?: boolean;
  searchable?: boolean;
  size?: SelectSize;
  dir?: 'rtl' | 'ltr' | 'auto';
  className?: string;
  ariaLabel?: string;
  mobileBottomSheet?: boolean;
}

export function MultiSelect<T extends string = string>({
  id,
  label,
  hint,
  error,
  required,
  values,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  maxSelections,
  disabled = false,
  searchable = true,
  size = 'md',
  dir: explicitDir,
  className = '',
  ariaLabel,
  mobileBottomSheet = true,
}: MultiSelectProps<T>) {
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const isMobile = useIsMobileViewport();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement | null>(null);

  const selectedOptions = useMemo(
    () => options.filter((opt) => values.includes(opt.value)),
    [options, values]
  );

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return options;
    return options.filter((opt) => {
      const hay = [opt.label, opt.description, opt.subtitle, ...(opt.keywords || [])]
        .filter(Boolean)
        .join(' ');
      return matchesNormalizedQuery(hay, query);
    });
  }, [options, query]);

  const toggleValue = (val: T) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      if (maxSelections && values.length >= maxSelections) return;
      onChange([...values, val]);
    }
  };

  const useSheet = mobileBottomSheet && isMobile;

  const triggerNode = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-label={ariaLabel || label}
      onClick={() => useSheet && setOpen((p) => !p)}
      className={[
        'w-full inline-flex items-center justify-between gap-2 rounded-xl border transition-all duration-150 text-start outline-none',
        'bg-white dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#F8FAFC]',
        'focus-visible:ring-2 focus-visible:ring-[#5FA8D3]/45 focus-visible:border-[#5FA8D3]',
        error
          ? 'border-rose-500 dark:border-rose-400'
          : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#5FA8D3]',
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
        SELECT_SIZE_CLASSES[size],
      ].join(' ')}
    >
      <span className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
        {selectedOptions.length === 0 ? (
          <span className="text-[#64748B] dark:text-[#94A3B8]">
            {placeholder || (isRTL ? 'اختر عنصراً أو أكثر...' : 'Select one or more...')}
          </span>
        ) : (
          <span className="text-xs sm:text-sm font-medium text-[#1B4965] dark:text-[#93C5FD] tabular-nums">
            {isRTL
              ? `تم اختيار ${selectedOptions.length}`
              : `${selectedOptions.length} selected`}
          </span>
        )}
      </span>
      <span className="flex items-center gap-1 shrink-0">
        {selectedOptions.length > 0 && !disabled && (
          <span
            role="button"
            tabIndex={0}
            aria-label={isRTL ? 'مسح الكل' : 'Clear all'}
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                e.preventDefault();
                onChange([]);
              }
            }}
            className="p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-[#64748B]"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
        <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
      </span>
    </button>
  );

  return (
    <div dir={dir} className={`space-y-2 ${className}`}>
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
          {triggerNode}
          <SelectBottomSheet
            open={open}
            onClose={() => setOpen(false)}
            title={label || placeholder}
            options={options}
            selectedValues={values}
            multiSelect
            searchable={searchable}
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyText}
            clearable
            onSelect={toggleValue}
            onClear={() => onChange([])}
            dir={dir}
          />
        </>
      ) : (
        <Popover.Root
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) setQuery('');
          }}
        >
          <Popover.Trigger asChild>{triggerNode}</Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align={isRTL ? 'end' : 'start'}
              sideOffset={6}
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                searchRef.current?.focus();
              }}
              className="z-[85] w-[max(var(--radix-popover-trigger-width),280px)] max-w-[min(92vw,440px)] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#1E293B] dark:text-[#F8FAFC] shadow-xl overflow-hidden animate-accordion-reveal"
            >
              {searchable && (
                <div className="p-2.5 border-b border-[#E2E8F0] dark:border-[#334155]">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                    <input
                      ref={searchRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={
                        searchPlaceholder || (isRTL ? 'بحث...' : 'Filter...')
                      }
                      className="w-full min-h-[36px] ps-9 pe-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] text-xs outline-none focus:border-[#5FA8D3]"
                    />
                  </div>
                </div>
              )}

              <div className="px-3 py-1.5 border-b border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    const selectable = options.filter((o) => !o.disabled).map((o) => o.value);
                    onChange(maxSelections ? selectable.slice(0, maxSelections) : selectable);
                  }}
                  className="font-bold text-[#1B4965] dark:text-[#93C5FD] hover:underline"
                >
                  {isRTL ? 'تحديد الكل' : 'Select all'}
                </button>
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="font-semibold text-[#64748B] hover:text-rose-600"
                >
                  {isRTL ? 'مسح الكل' : 'Clear all'}
                </button>
              </div>

              <div
                role="listbox"
                aria-multiselectable="true"
                className="max-h-[240px] overflow-y-auto p-1.5 space-y-0.5"
              >
                {filteredOptions.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">
                    {emptyText || (isRTL ? 'لا توجد نتائج' : 'No options')}
                  </p>
                ) : (
                  filteredOptions.map((opt) => {
                    const isSelected = values.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        onClick={() => toggleValue(opt.value)}
                        className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-start transition-colors ${
                          isSelected
                            ? 'bg-[#E0F0F7] dark:bg-[#1B4965]/40'
                            : 'hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded border inline-flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#1B4965] border-[#1B4965] text-white'
                              : 'border-[#CBD5E1] dark:border-[#475569]'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <SelectOptionRenderer
                            option={opt}
                            selected={false}
                            query={query}
                            compact
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}

      {/* Interactive selected chips with individual remove actions */}
      {selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {selectedOptions.map((opt) => (
            <span
              key={opt.value}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#BCE0EF] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#1E293B] text-xs font-medium text-[#1B4965] dark:text-[#93C5FD]"
            >
              {opt.accentColor && (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: opt.accentColor }}
                />
              )}
              <span>{opt.label}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => toggleValue(opt.value)}
                  aria-label={`${isRTL ? 'إزالة' : 'Remove'} ${opt.label}`}
                  className="hover:text-rose-600 focus-visible:outline-none"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{hint}</p>}
    </div>
  );
}

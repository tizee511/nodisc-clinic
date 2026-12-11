import React, { useMemo, useState } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown, Loader2, X } from 'lucide-react';
import {
  BaseSelectProps,
  EMPTY_SELECT_SENTINEL,
  SELECT_SIZE_CLASSES,
  SelectGroupData,
  SelectOptionData,
  useIsMobileViewport,
  useResolvedDir,
} from './types';
import { SelectOptionRenderer } from './SelectOptionRenderer';
import { SelectBottomSheet } from './SelectBottomSheet';

export interface CustomSelectProps<T extends string = string> extends BaseSelectProps<T> {
  onOpenChange?: (open: boolean) => void;
}

export function CustomSelect<T extends string = string>({
  id,
  name,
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
  clearable = false,
  clearLabel,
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
  onOpenChange,
}: CustomSelectProps<T>) {
  const isStore = variant === 'store';
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const isMobile = useIsMobileViewport();
  const [sheetOpen, setSheetOpen] = useState(false);

  const flatOptions = useMemo<SelectOptionData<T>[]>(() => {
    if (groups && groups.length > 0) {
      return groups.flatMap((g) => g.options);
    }
    return options;
  }, [groups, options]);

  const selectedOption = useMemo(
    () => flatOptions.find((opt) => opt.value === value),
    [flatOptions, value]
  );

  const shouldUseBottomSheet = mobileBottomSheet && isMobile && flatOptions.length >= 6;

  const toRadixValue = (val: T | string) => (val === '' ? EMPTY_SELECT_SENTINEL : val);
  const fromRadixValue = (raw: string): T =>
    (raw === EMPTY_SELECT_SENTINEL ? '' : raw) as T;

  const sizeClass = SELECT_SIZE_CLASSES[size];
  const triggerBaseClasses = [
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
    sizeClass,
    triggerClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const displayLabel = selectedOption ? (
    renderValue ? (
      renderValue(selectedOption)
    ) : (
      <span className="flex items-center gap-2 min-w-0">
        {selectedOption.accentColor && (
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: selectedOption.accentColor }}
          />
        )}
        <span className="truncate font-medium">{selectedOption.label}</span>
      </span>
    )
  ) : (
    <span className="truncate text-[#64748B] dark:text-[#94A3B8]">
      {placeholder || (isRTL ? 'اختر...' : 'Select...')}
    </span>
  );

  const renderRadixItems = (list: SelectOptionData<T>[]) =>
    list.map((opt) => {
      const radixVal = toRadixValue(opt.value);
      const isSelected = value === opt.value;
      return (
        <SelectPrimitive.Item
          key={radixVal}
          value={radixVal}
          disabled={opt.disabled}
          className={`relative flex w-full cursor-pointer select-none items-center rounded-xl px-3 py-2.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 transition-colors ${
            isStore
              ? 'data-[highlighted]:bg-[#F9FAFB] dark:data-[highlighted]:bg-[#222836] data-[highlighted]:text-[#6CBE45] data-[state=checked]:bg-[#E9F5E3] dark:data-[state=checked]:bg-[#006464]/35 data-[state=checked]:text-[#006464] dark:data-[state=checked]:text-[#ACEC98] data-[state=checked]:font-extrabold'
              : 'data-[highlighted]:bg-[#F0F7FB] dark:data-[highlighted]:bg-[#243449] data-[state=checked]:bg-[#E0F0F7] dark:data-[state=checked]:bg-[#1B4965]/40'
          }`}
        >
          <SelectPrimitive.ItemText>
            {opt.label}
          </SelectPrimitive.ItemText>
          <span className="sr-only">{opt.subtitle || opt.description || ''}</span>
          <div aria-hidden="true" className="w-full pointer-events-none hidden" />
          {opt.subtitle || opt.description || opt.avatarUrl !== undefined || opt.accentColor || isSelected ? (
            <span className="ms-auto ps-2 inline-flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8] shrink-0">
              {opt.accentColor && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: opt.accentColor }}
                />
              )}
              {(opt.subtitle || opt.badge) && (
                <span className="max-w-[140px] truncate">{opt.badge || opt.subtitle}</span>
              )}
            </span>
          ) : null}
          <SelectPrimitive.ItemIndicator
            className={`ms-2 inline-flex items-center ${
              isStore ? 'text-[#6CBE45]' : 'text-[#1B4965] dark:text-[#5FA8D3]'
            }`}
          >
            ✓
          </SelectPrimitive.ItemIndicator>
        </SelectPrimitive.Item>
      );
    });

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

      <div className="relative flex items-center">
        {shouldUseBottomSheet ? (
          <>
            <button
              id={id}
              type="button"
              disabled={disabled || loading}
              aria-label={ariaLabel || label}
              aria-expanded={sheetOpen}
              aria-haspopup="listbox"
              data-testid={dataTestId}
              onClick={() => {
                setSheetOpen(true);
                onOpenChange?.(true);
              }}
              className={triggerBaseClasses}
            >
              <span className="min-w-0 flex-1 flex items-center">{displayLabel}</span>
              <span className="flex items-center gap-1 shrink-0">
                {loading ? (
                  <Loader2 className={`w-4 h-4 animate-spin ${isStore ? 'text-[#6CBE45]' : 'text-[#5FA8D3]'}`} />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                )}
              </span>
            </button>

            <SelectBottomSheet
              open={sheetOpen}
              onClose={() => {
                setSheetOpen(false);
                onOpenChange?.(false);
              }}
              title={label || placeholder || ariaLabel}
              options={flatOptions}
              groups={groups as SelectGroupData<T>[] | undefined}
              selectedValues={[value]}
              searchable={flatOptions.length >= 8}
              clearable={clearable}
              clearLabel={clearLabel}
              emptyText={emptyText}
              onSelect={(nextVal) => onChange(nextVal)}
              onClear={() => onChange('' as T)}
              dir={dir}
              variant={variant}
              renderOption={renderOption}
            />
          </>
        ) : (
          <SelectPrimitive.Root
            dir={dir}
            name={name}
            disabled={disabled || loading}
            value={toRadixValue(value)}
            onValueChange={(raw) => onChange(fromRadixValue(raw))}
            onOpenChange={onOpenChange}
          >
            <SelectPrimitive.Trigger
              id={id}
              aria-label={ariaLabel || label}
              data-testid={dataTestId}
              className={triggerBaseClasses}
            >
              <span className="min-w-0 flex-1 flex items-center truncate">
                {renderValue && selectedOption ? (
                  renderValue(selectedOption)
                ) : selectedOption ? (
                  <span className="flex items-center gap-2 min-w-0">
                    {selectedOption.accentColor && (
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: selectedOption.accentColor }}
                      />
                    )}
                    <SelectPrimitive.Value placeholder={placeholder} />
                  </span>
                ) : (
                  <SelectPrimitive.Value
                    placeholder={placeholder || (isRTL ? 'اختر...' : 'Select...')}
                  />
                )}
              </span>

              <span className="flex items-center gap-1 shrink-0">
                {clearable && value !== '' && !disabled && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={clearLabel || (isRTL ? 'مسح الاختيار' : 'Clear selection')}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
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
                <SelectPrimitive.Icon asChild>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#5FA8D3]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-150" />
                  )}
                </SelectPrimitive.Icon>
              </span>
            </SelectPrimitive.Trigger>

            <SelectPrimitive.Portal>
              <SelectPrimitive.Content
                position="popper"
                sideOffset={6}
                className="z-[85] min-w-[var(--radix-select-trigger-width)] max-w-[min(92vw,420px)] max-h-[300px] overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#1E293B] dark:text-[#F8FAFC] shadow-xl animate-accordion-reveal"
              >
                <SelectPrimitive.Viewport className="p-1.5 max-h-[290px] overflow-y-auto">
                  {loading ? (
                    <div className="py-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {loadingText || (isRTL ? 'جاري التحميل...' : 'Loading...')}
                    </div>
                  ) : flatOptions.length === 0 ? (
                    <div className="py-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {emptyText || (isRTL ? 'لا توجد خيارات متاحة' : 'No options available')}
                    </div>
                  ) : groups && groups.length > 0 ? (
                    groups.map((grp) => (
                      <SelectPrimitive.Group key={grp.label} className="pb-1">
                        <SelectPrimitive.Label className="px-3 py-1.5 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                          {grp.label}
                        </SelectPrimitive.Label>
                        {renderRadixItems(grp.options)}
                      </SelectPrimitive.Group>
                    ))
                  ) : renderOption ? (
                    flatOptions.map((opt) => {
                      const radixVal = toRadixValue(opt.value);
                      const isSelected = value === opt.value;
                      return (
                        <SelectPrimitive.Item
                          key={radixVal}
                          value={radixVal}
                          disabled={opt.disabled}
                          className="relative flex w-full cursor-pointer select-none items-center rounded-xl px-3 py-2.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-[#F0F7FB] dark:data-[highlighted]:bg-[#243449] data-[state=checked]:bg-[#E0F0F7] dark:data-[state=checked]:bg-[#1B4965]/40"
                        >
                          <SelectPrimitive.ItemText>
                            {renderOption(opt, { selected: isSelected })}
                          </SelectPrimitive.ItemText>
                        </SelectPrimitive.Item>
                      );
                    })
                  ) : (
                    renderRadixItems(flatOptions)
                  )}
                </SelectPrimitive.Viewport>
              </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
        )}
      </div>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{hint}</p>}
    </div>
  );
}

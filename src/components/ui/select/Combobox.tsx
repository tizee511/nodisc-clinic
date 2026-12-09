import React, { useMemo, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { ChevronDown, X } from 'lucide-react';
import { matchesNormalizedQuery } from '../../../utils/arabicText';
import { SelectOptionRenderer } from './SelectOptionRenderer';
import { SelectOptionData, useResolvedDir } from './types';

export interface ComboboxProps<T extends string = string> {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOptionData<T>[];
  placeholder?: string;
  allowCustomValue?: boolean;
  emptyText?: string;
  disabled?: boolean;
  dir?: 'rtl' | 'ltr' | 'auto';
  className?: string;
}

export function Combobox<T extends string = string>({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  allowCustomValue = true,
  emptyText,
  disabled = false,
  dir: explicitDir,
  className = '',
}: ComboboxProps<T>) {
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!value.trim()) return options;
    return options.filter((opt) => {
      const hay = [opt.label, opt.description, opt.subtitle, ...(opt.keywords || [])]
        .filter(Boolean)
        .join(' ');
      return matchesNormalizedQuery(hay, value);
    });
  }, [options, value]);

  return (
    <div dir={dir} className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-[#E2E8F0]"
        >
          {label}
        </label>
      )}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Anchor asChild>
          <div className="relative">
            <input
              id={id}
              type="text"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              value={value}
              placeholder={placeholder || (isRTL ? 'اكتب أو اختر...' : 'Type or select...')}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                onChange(e.target.value);
                setOpen(true);
              }}
              className="w-full min-h-[44px] ps-3.5 pe-14 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1F2B] text-sm text-[#1E293B] dark:text-[#F8FAFC] outline-none focus:border-[#5FA8D3] focus:ring-2 focus:ring-[#5FA8D3]/35"
            />
            <div className="absolute top-1/2 -translate-y-1/2 end-2 flex items-center gap-1">
              {value && !disabled && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  aria-label={isRTL ? 'مسح' : 'Clear'}
                  className="p-1 text-[#64748B] hover:text-[#1E293B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((p) => !p)}
                aria-label={isRTL ? 'فتح الخيارات' : 'Toggle options'}
                className="p-1 text-[#64748B] hover:text-[#1E293B]"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          <Popover.Content
            sideOffset={6}
            onOpenAutoFocus={(e) => e.preventDefault()}
            className="z-[85] w-[max(var(--radix-popover-trigger-width),240px)] max-h-[240px] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] shadow-xl p-1.5"
          >
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#64748B]">
                {allowCustomValue && value.trim()
                  ? isRTL
                    ? `استخدام القيمة: "${value}"`
                    : `Use custom value: "${value}"`
                  : emptyText || (isRTL ? 'لا توجد اقتراحات' : 'No suggestions')}
              </p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.label);
                    setOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-[#F0F7FB] dark:hover:bg-[#243449] text-start"
                >
                  <SelectOptionRenderer
                    option={opt}
                    selected={value === opt.label || value === opt.value}
                    query={value}
                    compact
                  />
                </button>
              ))
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  dir?: 'rtl' | 'ltr' | 'auto';
  align?: 'start' | 'end' | 'center';
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  dir: explicitDir,
  align = 'end',
}) => {
  const dir = useResolvedDir(explicitDir);

  return (
    <DropdownMenuPrimitive.Root dir={dir}>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          sideOffset={6}
          className="z-[90] min-w-[190px] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] p-1.5 shadow-xl animate-accordion-reveal"
        >
          {items.map((item) => (
            <DropdownMenuPrimitive.Item
              key={item.id}
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium outline-none cursor-pointer transition-colors data-[disabled]:opacity-50 ${
                item.danger
                  ? 'text-rose-600 dark:text-rose-400 data-[highlighted]:bg-rose-50 dark:data-[highlighted]:bg-rose-950/30'
                  : 'text-[#1E293B] dark:text-[#F8FAFC] data-[highlighted]:bg-[#F0F7FB] dark:data-[highlighted]:bg-[#243449]'
              }`}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
};

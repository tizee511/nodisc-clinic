import React from 'react';
import { Check } from 'lucide-react';
import { HighlightText } from '../../HighlightText';
import { SelectOptionData, SelectVariant } from './types';

interface SelectOptionRendererProps<T extends string = string> {
  option: SelectOptionData<T>;
  selected: boolean;
  query?: string;
  compact?: boolean;
  variant?: SelectVariant;
}

export function SelectOptionRenderer<T extends string = string>({
  option,
  selected,
  query = '',
  compact = false,
  variant = 'clinic',
}: SelectOptionRendererProps<T>) {
  const isStore = variant === 'store';

  return (
    <div className="flex items-center justify-between gap-3 w-full min-w-0 text-start">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isStore && option.avatarUrl === undefined && !option.accentColor && !option.icon && (
          <span
            aria-hidden="true"
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
              selected
                ? 'bg-[#6CBE45] text-white'
                : 'border border-[#D0D5DD] dark:border-[#3A4257] bg-white dark:bg-[#141720]'
            }`}
          >
            {selected && <Check className="w-2.5 h-2.5" />}
          </span>
        )}

        {option.avatarUrl !== undefined && (
          <span className="w-8 h-8 rounded-full overflow-hidden border border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#0B1F2B] flex items-center justify-center shrink-0">
            {option.avatarUrl ? (
              <img
                src={option.avatarUrl}
                alt={option.label}
                className="w-full h-full object-cover"
              />
            ) : (
              <span
                className={`text-[11px] font-bold ${
                  isStore
                    ? 'text-[#006464] dark:text-[#ACEC98]'
                    : 'text-[#1B4965] dark:text-[#97CDE9]'
                }`}
              >
                {option.label.slice(0, 2)}
              </span>
            )}
          </span>
        )}

        {option.accentColor && option.avatarUrl === undefined && (
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white dark:ring-[#1E293B]"
            style={{ backgroundColor: option.accentColor }}
          />
        )}

        {option.icon && option.avatarUrl === undefined && !option.accentColor && (
          <span
            className={`shrink-0 ${
              isStore ? 'text-[#006464] dark:text-[#ACEC98]' : 'text-[#1B4965] dark:text-[#97CDE9]'
            }`}
          >
            {option.icon}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`truncate ${
                compact ? 'text-xs' : 'text-sm'
              } ${
                selected
                  ? isStore
                    ? 'font-extrabold text-[#006464] dark:text-[#ACEC98]'
                    : 'font-bold text-[#1B4965] dark:text-[#93C5FD]'
                  : 'font-medium text-[#1E293B] dark:text-[#F8FAFC]'
              }`}
            >
              {query ? <HighlightText text={option.label} query={query} /> : option.label}
            </span>
            {option.badge && (
              <span
                className={`text-[10px] font-bold shrink-0 tabular-nums ${
                  isStore
                    ? selected
                      ? 'rounded-md px-1.5 py-0.5 bg-white dark:bg-[#141720] text-[#006464] dark:text-[#ACEC98]'
                      : 'rounded-md px-1.5 py-0.5 bg-[#F2F4F7] dark:bg-[#222836] text-[#667085] dark:text-[#CBD5E1]'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                {isStore ? option.badge : `· ${option.badge}`}
              </span>
            )}
          </div>
          {(option.subtitle || option.description) && (
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
              {query ? (
                <HighlightText text={option.subtitle || option.description || ''} query={query} />
              ) : (
                option.subtitle || option.description
              )}
            </p>
          )}
        </div>
      </div>

      {selected && (!isStore || option.avatarUrl !== undefined || !!option.accentColor || !!option.icon) && (
        <Check
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 ${
            isStore ? 'text-[#6CBE45]' : 'text-[#1B4965] dark:text-[#5FA8D3]'
          }`}
        />
      )}
    </div>
  );
}

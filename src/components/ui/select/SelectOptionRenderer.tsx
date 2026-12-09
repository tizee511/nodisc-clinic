import React from 'react';
import { Check } from 'lucide-react';
import { HighlightText } from '../../HighlightText';
import { SelectOptionData } from './types';

interface SelectOptionRendererProps<T extends string = string> {
  option: SelectOptionData<T>;
  selected: boolean;
  query?: string;
  compact?: boolean;
}

export function SelectOptionRenderer<T extends string = string>({
  option,
  selected,
  query = '',
  compact = false,
}: SelectOptionRendererProps<T>) {
  return (
    <div className="flex items-center justify-between gap-3 w-full min-w-0 text-start">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {option.avatarUrl !== undefined && (
          <span className="w-8 h-8 rounded-full overflow-hidden border border-[#E2E8F0] dark:border-[#334155] bg-[#F0F7FB] dark:bg-[#0B1F2B] flex items-center justify-center shrink-0">
            {option.avatarUrl ? (
              <img
                src={option.avatarUrl}
                alt={option.label}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-[11px] font-bold text-[#1B4965] dark:text-[#97CDE9]">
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
          <span className="text-[#1B4965] dark:text-[#97CDE9] shrink-0">{option.icon}</span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`truncate ${
                compact ? 'text-xs' : 'text-sm'
              } ${
                selected
                  ? 'font-bold text-[#1B4965] dark:text-[#93C5FD]'
                  : 'font-medium text-[#1E293B] dark:text-[#F8FAFC]'
              }`}
            >
              {query ? <HighlightText text={option.label} query={query} /> : option.label}
            </span>
            {option.badge && (
              <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8] shrink-0 tabular-nums">
                · {option.badge}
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

      {selected && (
        <Check
          aria-hidden="true"
          className="w-4 h-4 text-[#1B4965] dark:text-[#5FA8D3] shrink-0"
        />
      )}
    </div>
  );
}

import React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { useResolvedDir } from './types';

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  trigger?: React.ReactNode;
  triggerLabel?: string;
  align?: 'start' | 'end' | 'center';
  dir?: 'rtl' | 'ltr' | 'auto';
  variant?: 'clinic' | 'store';
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  items,
  trigger,
  triggerLabel,
  align = 'end',
  dir: explicitDir,
  variant = 'clinic',
}) => {
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const isStore = variant === 'store';

  const visibleItems = items.filter(Boolean);
  if (visibleItems.length === 0) return null;

  return (
    <DropdownMenuPrimitive.Root dir={dir}>
      <DropdownMenuPrimitive.Trigger asChild>
        {trigger || (
          <button
            type="button"
            aria-label={triggerLabel || (isRTL ? 'قائمة الإجراءات' : 'Actions menu')}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1F2B] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#243449] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FA8D3]"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        )}
      </DropdownMenuPrimitive.Trigger>

      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          sideOffset={6}
          className="z-[95] min-w-[200px] max-w-[90vw] rounded-2xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#1E293B] p-1.5 shadow-xl animate-accordion-reveal"
        >
          {visibleItems.map((item) => (
            <React.Fragment key={item.id}>
              {item.separatorBefore && (
                <DropdownMenuPrimitive.Separator className="my-1 h-px bg-slate-100 dark:bg-[#334155]" />
              )}
              <DropdownMenuPrimitive.Item
                disabled={item.disabled}
                onSelect={item.onSelect}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium outline-none cursor-pointer transition-colors data-[disabled]:opacity-50 data-[disabled]:pointer-events-none ${
                  item.danger
                    ? 'text-rose-600 dark:text-rose-400 data-[highlighted]:bg-rose-50 dark:data-[highlighted]:bg-rose-950/35'
                    : isStore
                    ? 'text-[#292933] dark:text-[#F8FAFC] data-[highlighted]:bg-[#ECF8F1] dark:data-[highlighted]:bg-[#006464]/35'
                    : 'text-[#1E293B] dark:text-[#F8FAFC] data-[highlighted]:bg-[#F0F7FB] dark:data-[highlighted]:bg-[#243449]'
                }`}
              >
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                <span className="truncate">{item.label}</span>
              </DropdownMenuPrimitive.Item>
            </React.Fragment>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
};

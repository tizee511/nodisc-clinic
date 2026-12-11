import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export type StatDomain = 'medical' | 'pharmacy' | 'finance' | 'warning' | 'danger' | 'neutral';

const DOMAIN_ICON_STYLES: Record<StatDomain, string> = {
  medical: 'bg-[#F0F7FB] text-[#1B4965] dark:bg-[#173C52] dark:text-[#5FA8D3]',
  pharmacy: 'bg-[#ECF8F1] text-[#006464] dark:bg-[#0F2922] dark:text-[#6CBE45]',
  finance: 'bg-[#FBF8EE] text-[#9B7125] dark:bg-[#D4A843]/15 dark:text-[#D4A843]',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  danger: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  domain?: StatDomain;
  to?: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  domain = 'medical',
  to,
  trend,
  onClick,
}) => {
  const iconWrapClass = DOMAIN_ICON_STYLES[domain];

  const content = (
    <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 shadow-xs hover:border-[#1B4965]/40 dark:hover:border-[#5FA8D3]/50 transition-all h-full flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <p className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tabular-nums truncate">
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconWrapClass}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-[#334155]/70">
          <span className="truncate tabular-nums">{subtitle}</span>
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold tabular-nums shrink-0 ${
                trend.positive === false
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {trend.positive === false ? (
                <ArrowDownRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5" />
              )}
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full focus-visible:outline-none">
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full text-start h-full">
        {content}
      </button>
    );
  }

  return content;
};

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, BarChart2 } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

export interface ChartSeries {
  dataKey: string;
  name: string;
  color: string;
}

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  type: 'area' | 'bar' | 'line' | 'pie';
  data: Record<string, any>[];
  xKey?: string;
  series?: ChartSeries[];
  pieNameKey?: string;
  pieValueKey?: string;
  pieColors?: string[];
  height?: number;
  loading?: boolean;
  error?: string | null;
  emptyText?: string;
  actions?: React.ReactNode;
  valueFormatter?: (value: number) => string;
}

const DEFAULT_PIE_COLORS = ['#1B4965', '#6CBE45', '#D4A843', '#006464', '#5FA8D3', '#0284C7'];

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  type,
  data,
  xKey = 'name',
  series = [],
  pieNameKey = 'name',
  pieValueKey = 'value',
  pieColors = DEFAULT_PIE_COLORS,
  height = 260,
  loading = false,
  error = null,
  emptyText,
  actions,
  valueFormatter,
}) => {
  const { isDark } = useTheme();
  const { lang } = useLanguage();

  const gridStroke = isDark ? '#334155' : '#E2E8F0';
  const tickFill = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle: React.CSSProperties = {
    backgroundColor: isDark ? '#0B1F2B' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '10px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
    boxShadow: '0 8px 24px rgba(11, 31, 43, 0.14)',
  };

  return (
    <section className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {loading ? (
        <div
          className="w-full rounded-lg bg-slate-100 dark:bg-[#0F172A] animate-pulse"
          style={{ height }}
        />
      ) : error ? (
        <div
          className="w-full rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-900/20 flex flex-col items-center justify-center gap-2 p-4 text-center"
          style={{ height }}
        >
          <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400" />
          <p className="text-xs font-medium text-rose-800 dark:text-rose-200">{error}</p>
        </div>
      ) : data.length === 0 ? (
        <div
          className="w-full rounded-lg border border-dashed border-slate-200 dark:border-[#334155] flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-500 dark:text-slate-400"
          style={{ height }}
        >
          <BarChart2 className="w-6 h-6 opacity-60" />
          <p className="text-xs">
            {emptyText || (lang === 'ar' ? 'لا توجد بيانات متاحة للرسم البياني' : 'No chart data available')}
          </p>
        </div>
      ) : (
        <div className="w-full min-w-0" style={{ height }} dir="ltr">
          <ResponsiveContainer width="100%" height="100%" minWidth={220}>
            {type === 'area' ? (
              <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                <defs>
                  {series.map((s) => (
                    <linearGradient key={s.dataKey} id={`grad-${s.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={s.color} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey={xKey} tick={{ fill: tickFill, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: tickFill, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (valueFormatter ? valueFormatter(Number(v)) : `${v}`)}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any) => (valueFormatter ? valueFormatter(Number(val)) : val)}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                {series.map((s) => (
                  <Area
                    key={s.dataKey}
                    type="monotone"
                    dataKey={s.dataKey}
                    name={s.name}
                    stroke={s.color}
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill={`url(#grad-${s.dataKey})`}
                  />
                ))}
              </AreaChart>
            ) : type === 'bar' ? (
              <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey={xKey} tick={{ fill: tickFill, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: tickFill, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (valueFormatter ? valueFormatter(Number(v)) : `${v}`)}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any) => (valueFormatter ? valueFormatter(Number(val)) : val)}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                {series.map((s) => (
                  <Bar
                    key={s.dataKey}
                    dataKey={s.dataKey}
                    name={s.name}
                    fill={s.color}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                ))}
              </BarChart>
            ) : type === 'line' ? (
              <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey={xKey} tick={{ fill: tickFill, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: tickFill, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (valueFormatter ? valueFormatter(Number(v)) : `${v}`)}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any) => (valueFormatter ? valueFormatter(Number(val)) : val)}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                {series.map((s) => (
                  <Line
                    key={s.dataKey}
                    type="monotone"
                    dataKey={s.dataKey}
                    name={s.name}
                    stroke={s.color}
                    strokeWidth={2.4}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            ) : (
              <PieChart>
                <Pie
                  data={data}
                  dataKey={pieValueKey}
                  nameKey={pieNameKey}
                  cx="50%"
                  cy="48%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={2}
                >
                  {data.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={pieColors[idx % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any) => (valueFormatter ? valueFormatter(Number(val)) : val)}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

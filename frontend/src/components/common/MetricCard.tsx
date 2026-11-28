import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  badge?: string;
  color?: 'cyan' | 'emerald' | 'blue' | 'amber' | 'purple';
  featured?: boolean;
}

const iconColors = {
  cyan: 'text-brand-cyan bg-brand-cyan/10',
  emerald: 'text-brand-emerald bg-brand-emerald/10',
  blue: 'text-brand-blue bg-brand-blue/10',
  amber: 'text-brand-amber bg-brand-amber/10',
  purple: 'text-brand-purple bg-brand-purple/10',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title, value, subtitle, change, changeLabel = 'vs prev month', icon: Icon, badge, color = 'cyan', featured,
}) => {
  const ChangeIcon = (change ?? 0) >= 0 ? TrendingUp : TrendingDown;
  const detailTone = featured ? 'text-[#E4E8FF]' : 'text-muted';

  return (
    <section className={`workspace-panel flex min-h-[142px] flex-col p-3.5 sm:min-h-[153px] sm:p-[18px] ${
      featured ? 'border-brand-cyan bg-brand-cyan bg-gradient-to-br from-[#4356EF] to-[#303FC5] text-white' : ''
    }`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={`text-sm font-semibold ${detailTone}`}>{title}</h2>
        <span className={`grid h-7 w-7 shrink-0 place-items-center sm:h-8 sm:w-8 rounded-lg ${featured ? 'bg-white/15 text-white' : iconColors[color]}`}>
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <p className={`min-w-0 break-words text-[23px] font-bold sm:text-[28px] leading-tight tracking-[-0.035em] tabular-nums ${featured ? 'text-white' : 'text-ink'}`}>
          {value}
        </p>
        {badge && <span className="rounded bg-surface-hover px-1.5 py-0.5 text-xs font-medium text-copy">{badge}</span>}
      </div>

      <div className={`mt-2 space-y-1 text-xs leading-snug ${detailTone}`}>
        {change !== undefined && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold tabular-nums ${
              featured ? 'bg-white/15 text-white' : change >= 0 ? 'bg-brand-emerald/10 text-brand-emerald' : 'bg-brand-rose/10 text-brand-rose'
            }`}>
              <ChangeIcon className="h-3 w-3" />
              {change >= 0 ? '+' : ''}{change.toFixed(1)}%
            </span>
            <span>{changeLabel}</span>
          </div>
        )}
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
};

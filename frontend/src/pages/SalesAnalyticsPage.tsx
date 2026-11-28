import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Calendar,
  Layers,
  HelpCircle,
  BarChart2,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';

import { api } from '../services/api';
import { DetailedSalesAnalytics } from '../types/api';
import { FilterBar } from '../components/common/FilterBar';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

export const SalesAnalyticsPage: React.FC<{
  selectedStore: number | undefined;
  selectedItem: number | undefined;
  onStoreChange: (st: number | undefined) => void;
  onItemChange: (it: number | undefined) => void;
}> = ({ selectedStore, selectedItem, onStoreChange, onItemChange }) => {
  const [data, setData] = useState<DetailedSalesAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.getDetailedSalesAnalytics({ store: selectedStore, item: selectedItem });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch sales analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedStore, selectedItem]);

  if (isLoading && !data) {
    return <LoadingSkeleton rows={4} height="h-32" />;
  }

  const stats = data?.summary_stats;

  return (
    <div className="space-y-6">
      {/* Global Filter Bar */}
      <FilterBar
        selectedStore={selectedStore}
        selectedItem={selectedItem}
        onStoreChange={onStoreChange}
        onItemChange={onItemChange}
        onRefresh={fetchAnalytics}
        isLoading={isLoading}
      />

      {/* Statistical Summary Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">Mean Daily</span>
            <p className="text-xl font-bold tabular-nums text-brand-cyan mt-1">{stats.mean_sales}</p>
            <span className="text-xs text-muted">Arithmetic average</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">Median Daily</span>
            <p className="text-xl font-bold tabular-nums text-brand-emerald mt-1">{stats.median_sales}</p>
            <span className="text-xs text-muted">50th percentile (robust)</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">Std Deviation</span>
            <p className="text-xl font-bold tabular-nums text-brand-blue mt-1">{stats.std_deviation}</p>
            <span className="text-xs text-muted">Demand dispersion</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">Coeff. Variation</span>
            <p className="text-xl font-bold tabular-nums text-brand-purple mt-1">{stats.coefficient_of_variation}</p>
            <span className="text-xs text-muted">Std / Mean ratio</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">IQR Range (25-75)</span>
            <p className="text-xl font-bold tabular-nums text-brand-amber mt-1">{stats.p25} – {stats.p75}</p>
            <span className="text-xs text-muted">Core 50% density</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
            <span className="text-xs font-semibold text-muted uppercase">Max Observed</span>
            <p className="text-xl font-bold tabular-nums text-ink mt-1">{stats.max_sales}</p>
            <span className="text-xs text-muted">Peak single-day spike</span>
          </div>
        </div>
      )}

      {/* Seasonality Curves Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Day of Week Weekly Pattern */}
        <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Weekly Day-of-Week Seasonality</h3>
              <p className="text-sm text-muted">Average sales volume across days of the week</p>
            </div>
            <Calendar className="w-4 h-4 text-brand-cyan" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.weekly_pattern ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#72809B', fontSize: 12 }} stroke="#D9E2EF" />
                <YAxis tick={{ fill: '#5C6C88', fontSize: 12 }} stroke="#D9E2EF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toFixed(1)} units/day`, 'Avg Daily Sales']}
                />
                <Bar dataKey="avg_sales" fill="#394BE8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 p-3 rounded-lg bg-canvas border border-surface-border/70 text-sm text-muted">
            <span className="font-semibold text-copy">Weekend Uplift:</span> Friday, Saturday, and Sunday consistently show the highest retail customer footfall and transactional basket size.
          </div>
        </div>

        {/* Monthly Seasonality Pattern */}
        <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Annual Monthly Seasonality Cycle</h3>
              <p className="text-sm text-muted">Historical demand curve by calendar month (Jan - Dec)</p>
            </div>
            <TrendingUp className="w-4 h-4 text-brand-emerald" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.monthly_pattern ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#72809B', fontSize: 12 }}
                  stroke="#D9E2EF"
                  tickFormatter={(val) => val.slice(0, 3)}
                />
                <YAxis tick={{ fill: '#5C6C88', fontSize: 12 }} stroke="#D9E2EF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toFixed(1)} units`, 'Monthly Avg Demand']}
                />
                <Line
                  type="monotone"
                  dataKey="avg_sales"
                  stroke="#078578"
                  strokeWidth={2.5}
                  dot={{ fill: '#078578', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 p-3 rounded-lg bg-canvas border border-surface-border/70 text-sm text-muted">
            <span className="font-semibold text-copy">Summer Surge:</span> Retail volume peaks across June, July, and August, experiencing seasonal troughs during January and February.
          </div>
        </div>
      </div>

      {/* Sales Volume Distribution & Yearly Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Distribution Histogram */}
        <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Sales Distribution (Histogram Bins)</h3>
              <p className="text-sm text-muted">Frequency of daily transaction volumes</p>
            </div>
            <BarChart2 className="w-4 h-4 text-brand-blue" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.sales_distribution ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis dataKey="bin_range" tick={{ fill: '#72809B', fontSize: 12 }} stroke="#D9E2EF" />
                <YAxis tick={{ fill: '#5C6C88', fontSize: 12 }} stroke="#D9E2EF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number, name: string) => [
                    name === 'count' ? `${val.toLocaleString()} days` : `${val}%`,
                    name === 'count' ? 'Day Count' : 'Percentage',
                  ]}
                />
                <Bar dataKey="count" fill="#1681D8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 vs Bottom 5 Performers */}
        <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-ink mb-1">Product Dispersion Analysis</h3>
            <p className="text-sm text-muted mb-4">Contrast between top-performing volume drivers and low-demand SKUs</p>

            <div className="space-y-4">
              <div>
                <span className="text-sm font-semibold text-brand-emerald uppercase tracking-wider flex items-center mb-2">
                  <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> Top 5 Volume Leaders
                </span>
                <div className="space-y-1.5">
                  {data?.top_performers.map((item: any) => (
                    <div
                      key={item.item_id}
                      className="flex items-center justify-between p-2 rounded-lg bg-canvas border border-surface-border text-sm"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-copy">{item.item}</span>
                        {item.category && (
                          <div className="flex items-center space-x-2 mt-0.5 text-xs">
                            <span className="text-brand-cyan tabular-nums">{item.sku}</span>
                            <span className="text-muted">•</span>
                            <span className="text-muted">{item.category}</span>
                          </div>
                        )}
                      </div>
                      <div className="space-x-3 tabular-nums text-right">
                        <span className="text-muted">{item.avg_sales} units/day</span>
                        <span className="text-brand-emerald font-semibold">
                          {item.total_sales.toLocaleString()} units
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-sm font-semibold text-brand-rose uppercase tracking-wider flex items-center mb-2">
                  <ArrowDownRight className="w-3.5 h-3.5 mr-1" /> Bottom 5 Volume Items
                </span>
                <div className="space-y-1.5">
                  {data?.bottom_performers.map((item: any) => (
                    <div
                      key={item.item_id}
                      className="flex items-center justify-between p-2 rounded-lg bg-canvas border border-surface-border text-sm"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-copy">{item.item}</span>
                        {item.category && (
                          <div className="flex items-center space-x-2 mt-0.5 text-xs">
                            <span className="text-brand-cyan tabular-nums">{item.sku}</span>
                            <span className="text-muted">•</span>
                            <span className="text-muted">{item.category}</span>
                          </div>
                        )}
                      </div>
                      <div className="space-x-3 tabular-nums text-right">
                        <span className="text-muted">{item.avg_sales} units/day</span>
                        <span className="text-copy font-semibold">
                          {item.total_sales.toLocaleString()} units
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

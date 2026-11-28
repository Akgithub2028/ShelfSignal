import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Store,
  Package,
  Calendar,
  Award,
  TrendingUp,
  DollarSign,
  Layers,
  AlertTriangle,
  Activity,
  ShieldAlert,
  Flame,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';

import { api } from '../services/api';
import {
  ExecutiveOverview,
  ProductCatalogItem,
  StoreProfile,
  ProductIntelligenceItem,
  RiskEngineResponse,
  AnomalyDetectionResponse,
} from '../types/api';
import { MetricCard } from '../components/common/MetricCard';
import { FilterBar } from '../components/common/FilterBar';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { formatINR, formatIndianNumber } from '../utils/formatters';

export const OverviewPage: React.FC<{
  selectedStore: number | undefined;
  selectedItem: number | undefined;
  onStoreChange: (st: number | undefined) => void;
  onItemChange: (it: number | undefined) => void;
}> = ({ selectedStore, selectedItem, onStoreChange, onItemChange }) => {
  const [data, setData] = useState<ExecutiveOverview | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<ProductCatalogItem[]>([]);
  const [stores, setStores] = useState<StoreProfile[]>([]);
  const [productScores, setProductScores] = useState<ProductIntelligenceItem[]>([]);
  const [risksData, setRisksData] = useState<RiskEngineResponse | null>(null);
  const [anomaliesData, setAnomaliesData] = useState<AnomalyDetectionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load product catalog and stores metadata once
    api.getCatalogProducts().then((res) => setCatalog(res.products)).catch(console.error);
    api.getCatalogStores().then((res) => setStores(res.stores)).catch(console.error);
  }, []);

  const fetchOverview = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [overviewRes, catRes, scoresRes, risksRes, anomaliesRes] = await Promise.all([
        api.getOverview({ store: selectedStore, item: selectedItem }),
        api.getCategories(selectedStore),
        api.getProductScores({ store: selectedStore }).catch(() => null),
        api.getRisks({ store: selectedStore }).catch(() => null),
        api.getAnomalies({ store: selectedStore, item: selectedItem }).catch(() => null),
      ]);
      setData(overviewRes);
      setCategories(catRes.categories || []);
      if (scoresRes?.products) setProductScores(scoresRes.products);
      if (risksRes) setRisksData(risksRes);
      if (anomaliesRes) setAnomaliesData(anomaliesRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load executive overview.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [selectedStore, selectedItem]);

  if (isLoading && !data) {
    return <LoadingSkeleton rows={4} height="h-32" />;
  }

  if (error) {
    return (
      <div className="p-6 rounded-xl bg-rose-500/10 border border-rose-500/20 text-brand-rose text-sm">
        <p className="font-semibold mb-1">Failed to load overview data</p>
        <p>{error}</p>
        <button
          onClick={fetchOverview}
          className="mt-3 px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <FilterBar
        selectedStore={selectedStore}
        selectedItem={selectedItem}
        onStoreChange={onStoreChange}
        onItemChange={onItemChange}
        onRefresh={fetchOverview}
        isLoading={isLoading}
        productCatalog={catalog}
        storeRegistry={stores}
      />

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Sales Units"
          value={formatIndianNumber(data?.total_units_sold)}
          subtitle={`Verified historical units across ${data?.number_of_stores ?? 10} stores`}
          change={data?.sales_growth_pct}
          changeLabel="Annual Growth"
          icon={ShoppingBag}
          featured
        />
        <MetricCard
          title="Estimated Revenue"
          value={formatINR(data?.estimated_gross_revenue, { compact: true })}
          subtitle="Estimated based on configured demo prices"
          icon={DollarSign}
          color="emerald"
        />
        <MetricCard
          title="Top Performing Location"
          value={data?.top_store_details?.city ?? (data?.best_performing_store ? `Store #${data.best_performing_store}` : 'Chain')}
          subtitle={data?.top_store_details ? `${data.top_store_details.name} • ${data.top_store_details.tier}` : 'Store 2 — Bengaluru (13.7%)'}
          icon={Store}
          color="blue"
        />
        <MetricCard
          title="Top Product SKU"
          value={data?.top_product_details ? `${data.top_product_details.product_id || `P0${data.top_product_details.item_id}`} • ${data.top_product_details.name}` : 'P015 • Sugar'}
          subtitle={data?.top_product_details ? `Configured Unit Price: ${formatINR(data.top_product_details.configured_price_inr ?? data.top_product_details.unit_price)}` : 'Item #15'}
          icon={Package}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Monthly Sales Trend */}
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">Monthly Sales Trajectory</h3>
              <p className="text-sm text-muted">Units sold by month</p>
            </div>
            <span className="text-xs tabular-nums px-2 py-0.5 rounded bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20">
              Monthly
            </span>
          </div>

          <div className="h-[238px] w-full min-w-0 sm:h-[255px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthly_trend ?? []}>
                <defs>
                  <linearGradient id="monthlyCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#394BE8" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#394BE8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  tickFormatter={(val) => val.slice(0, 7)}
                  stroke="#D9E2EF"
                />
                <YAxis
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  stroke="#D9E2EF"
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toLocaleString()} units`, 'Sales Volume']}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#394BE8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#monthlyCyan)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Sales Trend (Recent Window) */}
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">Daily Demand Velocity</h3>
              <p className="text-sm text-muted">Units sold by day</p>
            </div>
            <span className="text-xs tabular-nums px-2 py-0.5 rounded bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
              Daily
            </span>
          </div>

          <div className="h-[238px] w-full min-w-0 sm:h-[255px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.daily_trend ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  tickFormatter={(val) => val.slice(5)}
                  stroke="#D9E2EF"
                />
                <YAxis
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  stroke="#D9E2EF"
                  tickFormatter={(val) => val.toLocaleString()}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toLocaleString()} units`, 'Daily Sales']}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#078578"
                  strokeWidth={1.8}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <section className="workspace-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5">
            <h2 className="text-base font-semibold text-ink">Sales Distribution by Department Category</h2>
            <span className="text-sm text-muted">{categories.length} departments</span>
          </div>
          <div className="grid grid-cols-1 gap-px border-t border-surface-border bg-surface-border sm:grid-cols-2 xl:grid-cols-5">
            {categories.map((category) => (
              <div key={category.category} className="min-w-0 bg-surface-card px-4 py-3.5">
                <p className="text-sm font-medium text-muted">{category.category}</p>
                <p className="mt-0.5 text-lg font-bold tracking-tight text-ink tabular-nums">{formatIndianNumber(category.total_units)} <span className="text-xs font-medium text-muted">units</span></p>
                <div className="my-2 h-1.5 overflow-hidden rounded-full bg-surface-hover" aria-hidden="true">
                  <div className="h-full rounded-full bg-brand-cyan" style={{ width: `${category.volume_share_pct}%` }} />
                </div>
                <div className="flex flex-wrap justify-between gap-1 text-xs tabular-nums">
                  <span className="font-semibold text-brand-cyan">{category.volume_share_pct}% of volume</span>
                  <span className="font-medium text-brand-emerald">{formatINR(category.estimated_revenue, { compact: true })}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-cyan/15 bg-brand-cyan/5 px-4 py-3 text-sm leading-relaxed text-copy">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
        <p>Historical sales come from a public benchmark dataset. Indian product and store names are illustrative, and revenue estimates use configured demo prices.</p>
      </div>

      {/* Secondary Benchmark Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Products */}
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">Top 10 Products by Volume</h3>
              <p className="text-sm text-muted">Highest-grossing SKUs across analyzed stores</p>
            </div>
            <Layers className="w-4 h-4 text-brand-cyan" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={data?.top_products ?? []}
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  stroke="#D9E2EF"
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="item"
                  tick={{ fill: '#72809B', fontSize: 11 }}
                  stroke="#D9E2EF"
                  width={65}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toLocaleString()} units`, 'Total Sold']}
                />
                <Bar dataKey="sales" fill="#1681D8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Store Performance Comparison */}
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">Store Benchmark Comparison</h3>
              <p className="text-sm text-muted">Total unit distribution across all 10 locations</p>
            </div>
            <Store className="w-4 h-4 text-brand-purple" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.store_comparison ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                <XAxis
                  dataKey="store"
                  tick={{ fill: '#72809B', fontSize: 12 }}
                  stroke="#D9E2EF"
                />
                <YAxis
                  tick={{ fill: '#5C6C88', fontSize: 12 }}
                  stroke="#D9E2EF"
                  tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5EAF3',
                    borderRadius: '0.75rem',
                    color: '#142144',
                    fontSize: '13px',
                  }}
                  formatter={(val: number) => [`${val.toLocaleString()} units`, 'Store Sales']}
                />
                <Bar dataKey="sales" fill="#7755CE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ADVANCED INTELLIGENCE SECTION: Product Intelligence + Risk Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Intelligence Top Opportunities */}
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-brand-cyan" />
                <h3 className="text-base font-semibold text-ink">
                  Product Intelligence Score Leaderboard
                </h3>
              </div>
              <p className="text-sm text-muted mt-0.5">
                Composite 0–100 score: Growth, Consistency, Velocity, Stability & Margin
              </p>
            </div>
            <span className="text-xs tabular-nums bg-brand-cyan/15 text-brand-cyan px-2 py-0.5 rounded border border-brand-cyan/30">
              Top Performers
            </span>
          </div>

          <div className="space-y-3">
            {productScores.slice(0, 4).map((p) => (
              <div
                key={p.item_id}
                className="p-3 rounded-lg bg-canvas border border-surface-border hover:border-surface-border transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm tabular-nums font-bold text-brand-cyan">{p.product_id}</span>
                    <span className="text-sm font-semibold text-ink truncate max-w-[200px]" title={p.product_name}>
                      {p.product_name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        p.tier === 'High Opportunity'
                          ? 'bg-emerald-500/15 text-brand-emerald border border-emerald-500/30'
                          : 'bg-cyan-500/15 text-brand-cyan border border-cyan-500/30'
                      }`}
                    >
                      {p.tier}
                    </span>
                    <span className="text-base font-bold tabular-nums text-ink">{p.overall_score}</span>
                  </div>
                </div>

                {/* Score bar */}
                <div className="w-full bg-surface-hover h-1.5 rounded-full overflow-hidden mb-2">
                  <div
                    className="bg-gradient-to-r from-brand-cyan to-brand-emerald h-full rounded-full"
                    style={{ width: `${p.overall_score}%` }}
                  />
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs text-muted tabular-nums">
                  <div>Growth: <strong className="text-copy">{p.components.sales_growth.score}</strong></div>
                  <div>Consistency: <strong className="text-copy">{p.components.demand_consistency.score}</strong></div>
                  <div>Stability: <strong className="text-copy">{p.components.stability.score}</strong></div>
                  <div>Daily: <strong className="text-brand-emerald">{p.avg_daily_demand.toFixed(1)} u/d</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Demand & Inventory Risk Engine Radar */}
        <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel flex flex-col justify-between">
          <div>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-brand-amber" />
                  <h3 className="text-base font-semibold text-ink">
                    Demand & Inventory Risk Engine
                  </h3>
                </div>
                <p className="text-sm text-muted mt-0.5">
                  Multi-factor vulnerability: Stockout days, demand volatility & sales momentum
                </p>
              </div>
              <span className="text-xs tabular-nums bg-amber-500/15 text-brand-amber px-2 py-0.5 rounded border border-amber-500/30">
                Active Radar
              </span>
            </div>

            {/* Risk Counts Strip */}
            {risksData && (
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-2.5 rounded-lg bg-brand-rose/10 border border-rose-500/30 text-center">
                  <div className="text-lg font-bold tabular-nums text-brand-rose">{risksData.summary.high_risk_count}</div>
                  <div className="text-xs text-brand-rose uppercase tracking-wider">High Risk SKUs</div>
                </div>
                <div className="p-2.5 rounded-lg bg-brand-amber/10 border border-amber-500/30 text-center">
                  <div className="text-lg font-bold tabular-nums text-brand-amber">{risksData.summary.medium_risk_count}</div>
                  <div className="text-xs text-brand-amber uppercase tracking-wider">Medium Risk</div>
                </div>
                <div className="p-2.5 rounded-lg bg-brand-emerald/10 border border-emerald-500/30 text-center">
                  <div className="text-lg font-bold tabular-nums text-brand-emerald">{risksData.summary.low_risk_count}</div>
                  <div className="text-xs text-brand-emerald uppercase tracking-wider">Low Risk</div>
                </div>
              </div>
            )}

            {/* Top Critical Risk Items */}
            <div className="space-y-2.5">
              {risksData?.items.slice(0, 3).map((r) => (
                <div
                  key={r.item_id}
                  className="p-2.5 rounded-lg bg-canvas border border-surface-border text-sm flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="tabular-nums text-brand-amber font-bold">{r.product_id}</span>
                      <span className="text-ink font-medium truncate max-w-[170px]">{r.product_name}</span>
                    </div>
                    <div className="text-xs text-muted mt-0.5">
                      Days left: <strong className="text-brand-rose tabular-nums">{r.days_remaining.toFixed(1)}d</strong> • Revenue at risk:{' '}
                      <strong className="text-copy">{formatINR(r.revenue_at_risk_inr)}</strong>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/15 text-brand-rose border border-rose-500/30 uppercase">
                    {r.risk_level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-surface-border text-xs text-muted flex items-center justify-between">
            <span>Potential stockout risk based on configured inventory assumptions.</span>
            <span className="text-brand-amber font-bold tabular-nums">
              Total Risk: {formatINR(risksData?.summary.total_revenue_at_risk_inr)}
            </span>
          </div>
        </div>
      </div>

      {/* STATISTICAL ANOMALY DETECTION STREAM */}
      {anomaliesData && anomaliesData.anomalies.length > 0 && (
        <div className="workspace-panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-brand-rose" />
                <h3 className="text-base font-semibold text-ink">
                  Statistical Anomaly Detection Stream
                </h3>
              </div>
              <p className="text-sm text-muted mt-0.5">
                Rolling 14-day Z-score analysis flagging demand spikes and drops exceeding 2.5 standard deviations
              </p>
            </div>
            <span className="text-xs tabular-nums px-2 py-0.5 rounded bg-rose-500/15 text-brand-rose border border-rose-500/30">
              {anomaliesData.summary.total_anomalies_detected} Anomalies Flagged
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {anomaliesData.anomalies.slice(0, 4).map((a, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-canvas border border-surface-border text-sm space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="tabular-nums text-muted text-xs">{a.date}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                      a.direction === 'positive'
                        ? 'bg-amber-500/15 text-brand-amber border border-amber-500/30'
                        : 'bg-rose-500/15 text-brand-rose border border-rose-500/30'
                    }`}
                  >
                    {a.severity}
                  </span>
                </div>
                <div className="font-semibold text-ink truncate" title={a.product_name}>
                  {a.product_name}
                </div>
                <div className="text-xs text-muted flex justify-between tabular-nums">
                  <span>Actual: <strong className="text-ink">{a.actual_sales}</strong></span>
                  <span>Expected: <strong className="text-copy">{a.expected_mean.toFixed(0)}</strong></span>
                  <span className="text-brand-cyan">Z: {a.z_score.toFixed(1)}</span>
                </div>
                <p className="text-xs text-muted line-clamp-2 pt-1 border-t border-surface-border/50">
                  {a.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

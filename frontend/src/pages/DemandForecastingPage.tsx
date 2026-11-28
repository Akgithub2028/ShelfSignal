import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Calendar,
  Layers,
  Clock,
  Sparkles,
  Info,
  Sliders,
  CheckCircle2,
  TrendingUp,
  Package,
  AlertTriangle,
  Flame,
  BarChart2,
  CalendarDays,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { api } from '../services/api';
import { ForecastResponse, ForecastModelInfo, ProductCatalogItem, StoreProfile } from '../types/api';
import { EmptyState } from '../components/common/EmptyState';
import { MetricCard } from '../components/common/MetricCard';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { formatINR, formatIndianNumber } from '../utils/formatters';

export const DemandForecastingPage: React.FC<{
  selectedStore: number | undefined;
  selectedItem: number | undefined;
  onStoreChange: (st: number | undefined) => void;
  onItemChange: (it: number | undefined) => void;
}> = ({ selectedStore, selectedItem, onStoreChange, onItemChange }) => {
  const [store, setStore] = useState<number>(selectedStore || 1);
  const [item, setItem] = useState<number>(selectedItem || 1);
  const [modelId, setModelId] = useState<string>('xgboost');
  const [horizon, setHorizon] = useState<number>(30);
  const [viewMode, setViewMode] = useState<'chart' | 'calendar'>('chart');

  const [availableModels, setAvailableModels] = useState<ForecastModelInfo[]>([]);
  const [catalog, setCatalog] = useState<ProductCatalogItem[]>([]);
  const [stores, setStores] = useState<StoreProfile[]>([]);
  const [forecastData, setForecastData] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync with global store/item if changed from outside
  useEffect(() => {
    if (selectedStore && selectedStore !== store) setStore(selectedStore);
    if (selectedItem && selectedItem !== item) setItem(selectedItem);
  }, [selectedStore, selectedItem]);

  // Load model definitions and catalog metadata
  useEffect(() => {
    api.getForecastModels().then((res) => setAvailableModels(res.models)).catch(console.error);
    api.getCatalogProducts().then((res) => setCatalog(res.products)).catch(console.error);
    api.getCatalogStores().then((res) => setStores(res.stores)).catch(console.error);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    api.getForecast({ store, item, model_id: modelId, horizon }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setForecastData(result);
        onStoreChange(store);
        onItemChange(item);
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [store, item, modelId, horizon, onStoreChange, onItemChange]);

  const calendarData = forecastData?.calendar;

  // Merge history and forecast for seamless fan chart display
  const chartPoints = forecastData
    ? [
        ...forecastData.history.map((h) => ({
          date: h.date,
          historical: h.sales,
          predicted: null as number | null,
          lower: null as number | null,
          upper: null as number | null,
        })),
        ...forecastData.forecast.map((f) => ({
          date: f.date,
          historical: null as number | null,
          predicted: f.predicted_sales,
          lower: f.lower_bound,
          upper: f.upper_bound,
        })),
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Control Panel: Store, Item, Model, Horizon */}
      <div className="p-4 bg-surface-card border border-surface-border rounded-xl shadow-panel space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center space-x-2 text-sm font-bold text-ink uppercase tracking-wider">
            <Cpu className="w-4 h-4 text-brand-cyan" />
            <span>Forecast settings</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Store Selector */}
          <div>
            <label className="text-sm font-semibold text-copy block mb-1.5">Location</label>
            <select
              value={store}
              onChange={(e) => setStore(Number(e.target.value))}
              className="workspace-control w-full"
            >
              {stores.length > 0
                ? stores.map((s) => (
                    <option key={s.store_id} value={s.store_id}>
                      Store {s.store_id} — {s.city} ({s.state})
                    </option>
                  ))
                : Array.from({ length: 10 }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>
                      Store {s}
                    </option>
                  ))}
            </select>
          </div>

          {/* Product Selector */}
          <div>
            <label className="text-sm font-semibold text-copy block mb-1.5">Product</label>
            <select
              value={item}
              onChange={(e) => setItem(Number(e.target.value))}
              className="workspace-control w-full truncate"
            >
              {catalog.length > 0
                ? catalog.filter((it) => it.item_id !== null).map((it) => (
                    <option key={it.item_id} value={it.item_id!}>
                      {it.product_id || `P0${it.item_id}`} • {it.name} ({formatINR(it.configured_price_inr ?? it.unit_price)})
                    </option>
                  ))
                : Array.from({ length: 50 }, (_, i) => i + 1).map((it) => (
                    <option key={it} value={it}>
                      Item #{it}
                    </option>
                  ))}
            </select>
          </div>

          {/* Model Selector */}
          <div>
            <label className="text-sm font-semibold text-copy block mb-1.5">Model</label>
            <select
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="workspace-control w-full"
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.recommended ? '★ Recommended' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Forecast Horizon */}
          <div>
            <label className="text-sm font-semibold text-copy block mb-1.5">Forecast Horizon</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[7, 30, 90].map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={`py-2 text-sm font-semibold rounded-lg border transition-all ${
                    horizon === h
                      ? 'bg-brand-cyan text-on-accent border-brand-cyan font-bold shadow-panel'
                      : 'bg-surface-inset text-copy border-surface-border hover:border-surface-border'
                  }`}
                >
                  {h} Days
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} height="h-36" />
      ) : error ? (
        <EmptyState title="Forecast unavailable" description={error} icon={<AlertTriangle className="w-8 h-8" />} />
      ) : (
        <>
          {/* Selected Product Commercial Profile Banner */}
          {forecastData?.product_name && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-brand-cyan/15 via-surface-card to-brand-blue/15 border border-brand-cyan/30 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-lg bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/40">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-ink text-sm">{forecastData.product_name}</span>
                    <span className="text-xs tabular-nums bg-canvas text-brand-cyan px-2 py-0.5 rounded border border-surface-border">
                      SKU: {forecastData.sku || `SKU-${forecastData.item}`}
                    </span>
                    <span className="text-xs font-semibold bg-surface-hover text-copy px-2 py-0.5 rounded border border-surface-border">
                      {forecastData.category || 'General'}
                    </span>
                  </div>
                  <p className="text-muted text-xs mt-0.5">
                    Location: <strong className="text-copy">{forecastData.store_name || `Store #${forecastData.store}`}</strong> • Brand: <strong className="text-copy">{forecastData.brand || 'RetailBrand'}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4 tabular-nums text-right">
                <div>
                  <span className="text-muted text-xs">Configured Unit Price</span>
                  <p className="text-sm font-bold text-brand-emerald">{formatINR(forecastData.unit_price, { showDecimals: true })}</p>
                </div>
                <div>
                  <span className="text-muted text-xs">Estimated Profit</span>
                  <p className="text-sm font-bold text-brand-cyan">{formatINR(forecastData?.summary.predicted_gross_profit)}</p>
                </div>
                <a
                  href={api.getForecastCsvUrl({ store, item, horizon, model_id: modelId })}
                  download
                  className="px-3 py-1.5 rounded-lg bg-surface-card hover:bg-surface-hover text-copy border border-surface-border text-sm font-semibold flex items-center space-x-1.5 transition-colors shadow-panel font-sans"
                  title="Download time-series forecast schedule CSV"
                >
                  <Download className="w-3.5 h-3.5 text-brand-cyan" />
                  <span>Export CSV</span>
                </a>
              </div>
            </div>
          )}

          {/* Forecast Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Forecasted Sales Units"
              value={formatIndianNumber(forecastData?.summary.total_predicted_units)}
              subtitle={`Total forecast volume over next ${horizon} days`}
              icon={Layers}
              color="cyan"
            />
            <MetricCard
              title="Forecasted Revenue"
              value={formatINR(forecastData?.summary.predicted_revenue)}
              subtitle="Estimated based on configured demo prices"
              icon={TrendingUp}
              color="emerald"
            />
            <MetricCard
              title="Avg Daily Demand Pace"
              value={`${forecastData?.summary.avg_daily_forecast.toFixed(1) ?? '0.0'} /d`}
              subtitle={`Peak Spike: ${forecastData?.summary.peak_daily_forecast.toFixed(1) ?? '0.0'} units`}
              icon={Calendar}
              color="purple"
            />
            <MetricCard
              title="Holdout WAPE Accuracy"
              value={`${forecastData?.metrics.wape ?? 0}%`}
              subtitle={`MAE: ${forecastData?.metrics.mae} units • ${forecastData?.model_name}`}
              icon={CheckCircle2}
              badge="Holdout Score"
              color="blue"
            />
          </div>

          {/* View Mode Toggle: Forecast Fan Chart vs Day-by-Day Calendar */}
          <div className="workspace-panel flex flex-wrap items-center justify-between gap-2 p-2">
            <div className="flex flex-wrap items-center gap-1">
              <button
                onClick={() => setViewMode('chart')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  viewMode === 'chart'
                    ? 'bg-brand-cyan text-on-accent shadow-panel shadow-brand-cyan/20'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Probabilistic Forecast Chart</span>
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  viewMode === 'calendar'
                    ? 'bg-brand-cyan text-on-accent shadow-panel shadow-brand-cyan/20'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>{horizon}-Day Forward Demand Calendar</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center space-x-2 text-sm text-muted tabular-nums">
              <Clock className="w-3.5 h-3.5 text-brand-cyan" />
              <span>{horizon}-day horizon</span>
            </div>
          </div>

          {viewMode === 'calendar' && calendarData ? (
            /* Day-by-Day Forecast Calendar View */
            <div className="space-y-6">
              {/* Stockout Exhaustion Alert Banner */}
              {calendarData.stockout_depletion_date ? (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start space-x-3 text-sm text-brand-amber">
                  <AlertTriangle className="w-5 h-5 text-brand-amber shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-brand-amber text-sm">
                      Potential Stockout Exhaustion Checkpoint Detected
                    </div>
                    <p className="mt-0.5 text-copy">
                      Based on configured baseline inventory of <strong>{calendarData.starting_stock} units</strong>,
                      cumulative forecasted demand is projected to exhaust available on-hand stock on{' '}
                      <strong className="text-brand-amber">{calendarData.stockout_depletion_date}</strong> (in ~{calendarData.stockout_days_from_today} days).
                    </p>
                    <p className="text-xs text-muted mt-1 italic">
                      Potential stockout risk based on configured inventory assumptions.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center space-x-3 text-sm text-brand-emerald">
                  <CheckCircle2 className="w-5 h-5 text-brand-emerald shrink-0" />
                  <span>
                    Current stock level ({calendarData.starting_stock} units) comfortably supports forecasted demand across the full {horizon}-day horizon.
                  </span>
                </div>
              )}

              {/* Day-by-Day Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
                {calendarData.calendar_days.map((day) => {
                  const isDepleted = day.is_stockout_risk;
                  return (
                    <div
                      key={day.date}
                      className={`p-3 rounded-xl border transition-all ${
                        isDepleted
                          ? 'bg-brand-rose/10 border-rose-500/40 text-copy'
                          : day.intensity === 'Peak Spike'
                          ? 'bg-brand-amber/10 border-amber-500/40 text-copy'
                          : 'bg-surface-card border-surface-border text-copy'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="tabular-nums text-muted">{day.short_date}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-xs font-semibold ${
                            day.is_weekend
                              ? 'bg-purple-500/20 text-brand-purple'
                              : 'bg-surface-hover text-muted'
                          }`}
                        >
                          {day.day_name.slice(0, 3)}
                        </span>
                      </div>

                      <div className="my-2">
                        <div className="text-xl font-bold tabular-nums text-ink">
                          {day.predicted_units} <span className="text-xs font-normal text-muted">units</span>
                        </div>
                        <div className="text-xs text-muted tabular-nums">
                          95%: {day.lower_bound}–{day.upper_bound}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-surface-border/50 text-xs space-y-0.5 tabular-nums">
                        <div className="flex justify-between text-muted">
                          <span>Cumulative:</span>
                          <span className="text-copy font-bold">{day.cumulative_demand}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Proj. Stock:</span>
                          <span
                            className={
                              day.projected_remaining_stock <= 0
                                ? 'text-brand-rose font-bold'
                                : 'text-brand-emerald'
                            }
                          >
                            {day.projected_remaining_stock}
                          </span>
                        </div>
                      </div>

                      {day.intensity === 'Peak Spike' && (
                        <div className="mt-2 flex items-center space-x-1 text-xs font-bold text-brand-amber">
                          <Flame className="w-3 h-3 text-brand-amber" />
                          <span>Peak Spike</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Primary Forecast Chart with Confidence Bounds */
            <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-base font-semibold text-ink flex items-center space-x-2">
                    <span>Probabilistic Demand Forecast Curve</span>
                    <span className="text-sm tabular-nums px-2 py-0.5 rounded bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30">
                      {forecastData?.model_name}
                    </span>
                  </h3>
                  <p className="text-sm text-muted">
                    Historical actual demand (last 90 days) aligned with future {horizon}-day projections & 95% confidence bounds
                  </p>
                </div>

                <div className="flex items-center space-x-4 text-sm tabular-nums">
                  <span className="flex items-center text-muted">
                    <span className="w-3 h-0.5 bg-slate-400 mr-1.5" /> Historical
                  </span>
                  <span className="flex items-center text-brand-cyan">
                    <span className="w-3 h-1 bg-brand-cyan mr-1.5" /> Forecast
                  </span>
                  <span className="flex items-center text-brand-cyan/60">
                    <span className="w-3 h-2 bg-cyan-500/20 mr-1.5 rounded" /> 95% Interval
                  </span>
                </div>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartPoints}>
                    <defs>
                      <linearGradient id="forecastBand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#394BE8" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#394BE8" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#5C6C88', fontSize: 12 }}
                      stroke="#D9E2EF"
                      tickFormatter={(val) => val.slice(5)}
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
                      formatter={(val: any, name: string) => {
                        if (val === null || val === undefined) return ['', ''];
                        if (name === 'historical') return [`${val} units`, 'Historical Sales'];
                        if (name === 'predicted') return [`${val} units`, 'Predicted Forecast'];
                        if (name === 'upper') return [`${val} units`, 'Upper 95% Bound'];
                        if (name === 'lower') return [`${val} units`, 'Lower 95% Bound'];
                        return [val, name];
                      }}
                    />
                    {/* Historical line */}
                    <Line
                      type="monotone"
                      dataKey="historical"
                      stroke="#72809B"
                      strokeWidth={1.8}
                      dot={false}
                      connectNulls={false}
                    />
                    {/* Confidence Interval Band */}
                    <Area
                      type="monotone"
                      dataKey="upper"
                      stroke="transparent"
                      fill="url(#forecastBand)"
                    />
                    <Area
                      type="monotone"
                      dataKey="lower"
                      stroke="transparent"
                      fill="#FFFFFF"
                    />
                    {/* Predicted Forecast line */}
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="#394BE8"
                      strokeWidth={2.5}
                      dot={{ fill: '#394BE8', r: 2.5 }}
                      connectNulls={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Disclaimer */}
              <div className="mt-3 p-3 rounded-lg bg-canvas border border-surface-border text-sm text-muted flex items-start space-x-2">
                <Info className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold text-copy">Probabilistic Accuracy Notice: </span>
                  {forecastData?.disclaimer}
                </p>
              </div>
            </div>
          )}

          {/* Model Accuracy Metrics & Forecast Breakdown Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Accuracy Card */}
            <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
              <h3 className="text-sm font-bold text-ink mb-3 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                <span>Validation Accuracy Profile</span>
              </h3>
              <p className="text-sm text-muted mb-4">
                Calculated strictly on chronological out-of-sample holdout data without future leakage.
              </p>

              <div className="space-y-3 tabular-nums text-sm">
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">WAPE (Weighted APE):</span>
                  <span className="text-brand-cyan font-bold">{forecastData?.metrics.wape}%</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">MAE (Mean Absolute Error):</span>
                  <span className="text-ink font-bold">{forecastData?.metrics.mae} units</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">RMSE (Root Mean Squared):</span>
                  <span className="text-ink font-bold">{forecastData?.metrics.rmse} units</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">MAPE (Percentage Error):</span>
                  <span className="text-ink font-bold">{forecastData?.metrics.mape}%</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">R² Coefficient:</span>
                  <span className="text-brand-emerald font-bold">{forecastData?.metrics.r2}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-canvas border border-surface-border">
                  <span className="text-muted">Training Time:</span>
                  <span className="text-copy font-bold">{forecastData?.training_time_seconds}s</span>
                </div>
              </div>
            </div>

            {/* Daily Forecast Table Preview */}
            <div className="lg:col-span-2 p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-semibold text-ink">
                    Future Daily Forecast Table
                  </h3>
                  <span className="text-sm text-muted tabular-nums">
                    First 10 days of {horizon}-day projection
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-surface-border text-muted font-semibold uppercase tracking-wider">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Day</th>
                        <th className="py-2.5 px-3 text-right">Predicted Demand</th>
                        <th className="py-2.5 px-3 text-right">95% Interval (Low - High)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border tabular-nums">
                      {forecastData?.forecast.slice(0, 10).map((row) => {
                        const dayName = new Date(row.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                        });
                        return (
                          <tr key={row.date} className="hover:bg-canvas transition-colors">
                            <td className="py-2.5 px-3 text-copy">{row.date}</td>
                            <td className="py-2.5 px-3 text-muted font-sans">{dayName}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-brand-cyan">
                              {row.predicted_sales}
                            </td>
                            <td className="py-2.5 px-3 text-right text-muted">
                              {row.lower_bound} – {row.upper_bound}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between text-sm text-muted">
                <span>Displaying 10 of {forecastData?.forecast.length} projected days</span>
                <span className="text-brand-emerald font-semibold">Store {store} • Item {item}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

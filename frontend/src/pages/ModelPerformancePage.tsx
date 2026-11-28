import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Sliders,
  TrendingUp,
  BarChart2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { api } from '../services/api';
import { ModelPerformanceResult } from '../types/api';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

export const ModelPerformancePage: React.FC<{
  selectedStore: number | undefined;
  selectedItem: number | undefined;
}> = ({ selectedStore, selectedItem }) => {
  const [store, setStore] = useState<number>(selectedStore || 1);
  const [item, setItem] = useState<number>(selectedItem || 1);
  const [horizon, setHorizon] = useState<number>(30);

  const [data, setData] = useState<ModelPerformanceResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPerformance = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.getModelPerformance({
        store,
        item,
        horizon,
      });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to evaluate model performance.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, [store, item, horizon]);

  return (
    <div className="space-y-6">
      {/* Target Selector */}
      <div className="p-4 bg-surface-card border border-surface-border rounded-xl shadow-panel flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-sm font-bold text-ink uppercase tracking-wider">
          <Award className="w-4 h-4 text-brand-cyan" />
          <span>Walk-Forward Benchmark Evaluation Configuration</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted">Store:</span>
            <select
              value={store}
              onChange={(e) => setStore(Number(e.target.value))}
              className="bg-surface-inset text-copy border border-surface-border rounded-lg px-2.5 py-1 text-sm focus:border-brand-cyan"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((s) => (
                <option key={s} value={s}>
                  Store {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted">Item SKU:</span>
            <select
              value={item}
              onChange={(e) => setItem(Number(e.target.value))}
              className="bg-surface-inset text-copy border border-surface-border rounded-lg px-2.5 py-1 text-sm focus:border-brand-cyan"
            >
              {Array.from({ length: 50 }, (_, i) => i + 1).map((it) => (
                <option key={it} value={it}>
                  Item #{it}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted">Holdout Window:</span>
            <select
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className="bg-surface-inset text-copy border border-surface-border rounded-lg px-2.5 py-1 text-sm focus:border-brand-cyan"
            >
              <option value={14}>14 Days Holdout</option>
              <option value={30}>30 Days Holdout (Standard)</option>
              <option value={60}>60 Days Holdout</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading && !data ? (
        <LoadingSkeleton rows={4} height="h-36" />
      ) : (
        <>
          {/* Best Model Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-brand-cyan/15 via-surface-card to-brand-blue/15 border border-brand-cyan/30 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 text-brand-cyan">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold tracking-wider text-brand-cyan uppercase">
                  Top Performing Forecaster
                </span>
                <h3 className="text-xl font-bold text-ink">{data?.best_model}</h3>
                <p className="text-sm text-muted">
                  Evaluated on chronological holdout window ({data?.evaluation_window.start} to{' '}
                  {data?.evaluation_window.end})
                </p>
              </div>
            </div>

            <div className="text-right text-sm tabular-nums">
              <span className="text-muted">Lowest Holdout WAPE:</span>
              <p className="text-2xl font-bold text-brand-emerald">
                {data?.leaderboard[0]?.wape}%
              </p>
            </div>
          </div>

          {/* Model Leaderboard Table */}
          <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
            <h3 className="text-sm font-bold text-ink mb-1">
              Cross-Model Evaluation Leaderboard
            </h3>
            <p className="text-sm text-muted mb-4">
              All models evaluated on identical holdout timestamps. Ranked strictly by lowest forecast error.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-surface-border text-muted font-semibold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-3">Forecasting Model</th>
                    <th className="py-2.5 px-3 text-right">WAPE (%)</th>
                    <th className="py-2.5 px-3 text-right">MAE (Units)</th>
                    <th className="py-2.5 px-3 text-right">RMSE (Units)</th>
                    <th className="py-2.5 px-3 text-right">MAPE (%)</th>
                    <th className="py-2.5 px-3 text-right">R²</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border tabular-nums">
                  {data?.leaderboard.map((m, idx) => (
                    <tr
                      key={m.model}
                      className={`hover:bg-canvas transition-colors ${
                        idx === 0 ? 'bg-brand-cyan/5 font-semibold text-ink' : 'text-copy'
                      }`}
                    >
                      <td className="py-2.5 px-3 text-muted">#{idx + 1}</td>
                      <td className="py-2.5 px-3 font-sans font-medium text-ink flex items-center space-x-1.5">
                        {idx === 0 && <span className="text-brand-cyan">★</span>}
                        <span>{m.model}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-brand-cyan">{m.wape}%</td>
                      <td className="py-2.5 px-3 text-right">{m.mae}</td>
                      <td className="py-2.5 px-3 text-right">{m.rmse}</td>
                      <td className="py-2.5 px-3 text-right">{m.mape}%</td>
                      <td className="py-2.5 px-3 text-right text-brand-emerald">{m.r2}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Model Comparison Chart & Actual vs Predicted */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* WAPE & MAE Comparison Bar Chart */}
            <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-ink">Error Metric Comparison</h3>
                  <p className="text-sm text-muted">WAPE (%) and MAE across all candidate architectures</p>
                </div>
                <BarChart2 className="w-4 h-4 text-brand-cyan" />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.leaderboard ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                    <XAxis
                      dataKey="model"
                      tick={{ fill: '#72809B', fontSize: 9 }}
                      stroke="#D9E2EF"
                      tickFormatter={(name) => name.split(' ')[0]}
                    />
                    <YAxis tick={{ fill: '#5C6C88', fontSize: 12 }} stroke="#D9E2EF" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5EAF3', fontSize: '13px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar dataKey="wape" name="WAPE Error (%)" fill="#394BE8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="mae" name="MAE Error (Units)" fill="#1681D8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Actual vs Predicted on Holdout Window */}
            <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-ink">
                    Holdout Actual vs. Predicted Curve
                  </h3>
                  <p className="text-sm text-muted">Visualizing forecast alignment over test days</p>
                </div>
                <TrendingUp className="w-4 h-4 text-brand-emerald" />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.comparison_points ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#5C6C88', fontSize: 12 }}
                      stroke="#D9E2EF"
                      tickFormatter={(val) => val.slice(5)}
                    />
                    <YAxis tick={{ fill: '#5C6C88', fontSize: 12 }} stroke="#D9E2EF" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5EAF3', fontSize: '13px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Line type="monotone" dataKey="actual" name="Actual Sales" stroke="#142144" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="XGBoost" name="XGBoost" stroke="#394BE8" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="ARIMA" name="ARIMA" stroke="#7755CE" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="Naive" name="Naive" stroke="#5C6C88" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Validation Philosophy Footer */}
          <div className="p-4 rounded-xl bg-canvas border border-surface-border text-sm text-muted flex items-start space-x-3">
            <ShieldCheck className="w-5 h-5 text-brand-emerald shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-copy">Strict Chronological Validation Standard</h4>
              <p className="mt-1">
                Retail time-series data possesses strict temporal ordering and autocorrelation. Random train/test splits (e.g. standard K-Fold cross-validation) cause catastrophic data leakage by training on future observations to predict the past. ShelfSignal enforces chronological walk-forward holdout splits, ensuring models are tested under real operational deployment conditions.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

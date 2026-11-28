import React, { useEffect, useState } from 'react';
import {
  Database,
  Cpu,
  Layers,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Award,
  HelpCircle,
  Clock,
  Sparkles,
  BarChart3,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { DataScienceLabResponse } from '../types/api';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

const DataScienceLabPage: React.FC = () => {
  const [store, setStore] = useState<number>(1);
  const [item, setItem] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [labData, setLabData] = useState<DataScienceLabResponse | null>(null);

  useEffect(() => {
    fetchLabData();
  }, [store, item]);

  const fetchLabData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDataScienceLab({ store, item });
      setLabData(data);
    } catch (err: any) {
      console.error('Failed to load Data Science Lab data:', err);
      setError('Failed to load technical audit from machine learning pipeline.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="workspace-panel flex flex-wrap items-center justify-between gap-3 p-3 sm:px-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Cpu className="h-4 w-4 text-brand-cyan" /> Inspection target
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <select
            aria-label="Inspection store"
            value={store}
            onChange={(e) => setStore(Number(e.target.value))}
            className="workspace-control"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
              <option key={s} value={s}>
                Store {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Inspection product"
            value={item}
            onChange={(e) => setItem(Number(e.target.value))}
            className="workspace-control"
          >
            {Array.from({ length: 50 }, (_, i) => i + 1).map((it) => (
              <option key={it} value={it}>
                Item {it} (P{String(it).padStart(3, '0')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && !labData && (
        <LoadingSkeleton rows={4} height="h-32" />
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-brand-rose text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {labData && (
        <>
          {/* SECTION 1: DATA QUALITY & INTEGRITY AUDIT */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-brand-emerald" />
                <h2 className="text-lg font-semibold text-ink">Data Quality & Leakage Audit</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold bg-emerald-500/10 text-brand-emerald border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                {labData.data_quality_audit.quality_status}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-surface-inset/80 border border-surface-border">
                <div className="text-sm text-muted mb-1">Total Transaction Records</div>
                <div className="text-2xl font-bold text-ink tabular-nums">
                  {labData.data_quality_audit.total_records.toLocaleString()}
                </div>
                <div className="text-xs text-muted mt-1">Full 5-year Kaggle daily sales benchmark</div>
              </div>

              <div className="p-4 rounded-xl bg-surface-inset/80 border border-surface-border">
                <div className="text-sm text-muted mb-1">Missing / Null Values</div>
                <div className="text-2xl font-bold text-brand-emerald tabular-nums">
                  {labData.data_quality_audit.missing_values} (0.00%)
                </div>
                <div className="text-xs text-brand-emerald/80 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Zero imputation required
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-inset/80 border border-surface-border">
                <div className="text-sm text-muted mb-1">Duplicate Records</div>
                <div className="text-2xl font-bold text-brand-emerald tabular-nums">
                  {labData.data_quality_audit.duplicate_records} (0.00%)
                </div>
                <div className="text-xs text-brand-emerald/80 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Unique (date, store, item) index
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-inset/80 border border-surface-border">
                <div className="text-sm text-muted mb-1">Time Horizon Span</div>
                <div className="text-2xl font-bold text-brand-cyan tabular-nums">
                  {labData.data_quality_audit.time_span_years.toFixed(1)} Years
                </div>
                <div className="text-xs text-muted mt-1">
                  {labData.data_quality_audit.date_range}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: CHRONOLOGICAL WALK-FORWARD VALIDATION METHODOLOGY */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-surface-inset via-surface-inset to-surface-inset border border-surface-border">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-brand-cyan" />
              <h2 className="text-lg font-semibold text-ink">Validation Methodology & Zero-Leakage Guarantee</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <p className="text-sm text-copy leading-relaxed">
                  In time-series forecasting, standard k-fold cross-validation or randomized train/test splits cause
                  <span className="text-brand-rose font-semibold"> catastrophic temporal leakage</span> by training on future observations to predict past dates.
                  ShelfSignal strictly enforces <span className="text-brand-cyan font-semibold">Chronological Walk-Forward Validation</span>.
                </p>

                {/* Timeline Diagram */}
                <div className="p-4 rounded-xl bg-surface-inset/70 border border-surface-border space-y-3 tabular-nums text-sm">
                  <div className="text-muted font-sans text-sm font-semibold">Temporal Data Boundary Partition:</div>
                  <div className="flex items-center gap-1 h-8 rounded-lg overflow-hidden border border-surface-border p-0.5">
                    <div className="bg-brand-emerald/10 text-brand-emerald border border-emerald-500/40 h-full flex items-center justify-center flex-[8] rounded-l text-xs font-medium">
                      Historical Training Window (2013-01-01 to 2017-09-30)
                    </div>
                    <div className="bg-brand-cyan/10 text-brand-cyan border border-cyan-500/50 h-full flex items-center justify-center flex-[2] rounded-r text-xs font-medium">
                      Holdout Test (Last 90 Days)
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-muted pt-1 font-sans">
                    <span>Train Horizon: {labData.validation_methodology.train_window}</span>
                    <span className="text-brand-cyan font-medium">Out-of-Sample Test: {labData.validation_methodology.test_window}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-brand-cyan/10 border border-cyan-800/30 text-sm text-brand-cyan/90 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-brand-cyan flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-brand-cyan">Data Leakage Prevention:</strong> {labData.validation_methodology.leakage_guarantee}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-inset/50 border border-surface-border space-y-3">
                <div className="text-sm font-semibold text-ink flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brand-amber" />
                  <span>Recruiter Interview Takeaway</span>
                </div>
                <p className="text-sm text-copy leading-relaxed">
                  {labData.model_explainability.recruiter_takeaway}
                </p>
                <div className="text-xs text-muted pt-2 border-t border-surface-border">
                  <span className="text-copy font-semibold">Algorithm:</span> {labData.model_explainability.algorithm}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: MODEL EXPLAINABILITY & XGBOOST FEATURE IMPORTANCE */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-purple" />
                <h2 className="text-lg font-semibold text-ink">XGBoost Feature Importance Distribution</h2>
              </div>
              <span className="text-sm text-muted">
                Top Predictor: <strong className="text-brand-cyan">{labData.model_explainability.top_predictor}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Horizontal Bar Chart */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-surface-inset/80 border border-surface-border">
                <div className="text-sm font-medium text-muted mb-4">
                  Normalized Feature Contribution to Variance Explained (%):
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={labData.model_explainability.feature_importance}
                      margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF3" horizontal={false} />
                      <XAxis
                        type="number"
                        stroke="#5C6C88"
                        fontSize={11}
                        unit="%"
                        domain={[0, 'auto']}
                      />
                      <YAxis
                        type="category"
                        dataKey="feature"
                        stroke="#72809B"
                        fontSize={11}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#D9E2EF',
                          borderRadius: '0.75rem',
                          fontSize: '13px',
                          color: '#142144'
                        }}
                        formatter={(value: any) => [`${Number(value).toFixed(2)}%`, 'Contribution']}
                      />
                      <Bar dataKey="importance_pct" radius={[0, 6, 6, 0]}>
                        {labData.model_explainability.feature_importance.map((entry: any, idx: number) => {
                          const fill =
                            entry.category === 'lag'
                              ? '#394BE8' // cyan
                              : entry.category === 'rolling'
                              ? '#078578' // emerald
                              : '#7755CE'; // purple
                          return <Cell key={`cell-${idx}`} fill={fill} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-6 mt-3 text-sm">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-brand-cyan"></span>
                    <span className="text-copy">Lag Features (Autoregressive)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-500"></span>
                    <span className="text-copy">Rolling Window Stats</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-purple-500"></span>
                    <span className="text-copy">Calendar Features</span>
                  </div>
                </div>
              </div>

              {/* Analytical Interpretations */}
              <div className="lg:col-span-5 space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {labData.model_explainability.feature_importance.map((f: any, i: number) => (
                  <div
                    key={f.feature}
                    className="p-3.5 rounded-xl bg-surface-inset/60 border border-surface-border hover:border-surface-border transition"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm tabular-nums font-bold text-ink">{f.feature}</span>
                        <span
                          className={`text-xs uppercase tabular-nums px-2 py-0.5 rounded-full ${
                            f.category === 'lag'
                              ? 'bg-cyan-500/10 text-brand-cyan border border-cyan-500/30'
                              : f.category === 'rolling'
                              ? 'bg-emerald-500/10 text-brand-emerald border border-emerald-500/30'
                              : 'bg-purple-500/10 text-brand-purple border border-purple-500/30'
                          }`}
                        >
                          {f.category}
                        </span>
                      </div>
                      <span className="text-sm tabular-nums font-bold text-brand-cyan">
                        {f.importance_pct.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-muted leading-snug">{f.analytical_insight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 4: FEATURE ENGINEERING ARCHITECTURE & RECENT MATRIX SAMPLE */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-amber" />
                <h2 className="text-lg font-semibold text-ink">Engineered Feature Matrix Sample</h2>
              </div>
              <span className="text-sm text-muted">
                Live output of temporal transformation pipeline
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-surface-inset/80 border border-surface-border space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-surface-inset/60 border border-surface-border">
                  <div className="text-brand-purple font-semibold mb-1">Calendar & Temporal:</div>
                  <div className="text-muted tabular-nums text-xs">
                    {labData.feature_engineering_architecture.calendar_features.join(', ')}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-inset/60 border border-surface-border">
                  <div className="text-brand-cyan font-semibold mb-1">Autoregressive Lags:</div>
                  <div className="text-muted tabular-nums text-xs">
                    {labData.feature_engineering_architecture.lag_features.join(', ')}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-inset/60 border border-surface-border">
                  <div className="text-brand-emerald font-semibold mb-1">Rolling Aggregations:</div>
                  <div className="text-muted tabular-nums text-xs">
                    {labData.feature_engineering_architecture.rolling_window_features.join(', ')}
                  </div>
                </div>
              </div>

              {/* Sample Table */}
              <div className="overflow-x-auto rounded-xl border border-surface-border">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead className="bg-surface-inset text-muted border-b border-surface-border">
                    <tr>
                      <th className="py-2.5 px-3">date</th>
                      <th className="py-2.5 px-3 text-brand-emerald">sales (target)</th>
                      <th className="py-2.5 px-3">lag_7</th>
                      <th className="py-2.5 px-3">lag_14</th>
                      <th className="py-2.5 px-3">lag_28</th>
                      <th className="py-2.5 px-3">rolling_mean_7</th>
                      <th className="py-2.5 px-3">rolling_std_7</th>
                      <th className="py-2.5 px-3">day_of_week</th>
                      <th className="py-2.5 px-3">is_weekend</th>
                      <th className="py-2.5 px-3">month</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border bg-surface-inset/40 text-copy">
                    {labData.feature_engineering_architecture.recent_sample.map((row: any, idx: number) => (
                      <tr key={idx} className="hover:bg-surface-hover/30">
                        <td className="py-2 px-3 text-copy font-semibold">{row.date}</td>
                        <td className="py-2 px-3 text-brand-emerald font-bold">{row.sales}</td>
                        <td className="py-2 px-3 text-brand-cyan">{row.lag_7}</td>
                        <td className="py-2 px-3 text-muted">{row.lag_14}</td>
                        <td className="py-2 px-3 text-muted">{row.lag_28}</td>
                        <td className="py-2 px-3 text-brand-emerald">
                          {typeof row.rolling_mean_7 === 'number' ? row.rolling_mean_7.toFixed(1) : row.rolling_mean_7}
                        </td>
                        <td className="py-2 px-3 text-muted">
                          {typeof row.rolling_std_7 === 'number' ? row.rolling_std_7.toFixed(1) : row.rolling_std_7}
                        </td>
                        <td className="py-2 px-3">{row.day_of_week}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-xs ${
                              row.is_weekend ? 'bg-amber-500/20 text-brand-amber' : 'bg-surface-hover text-muted'
                            }`}
                          >
                            {row.is_weekend ? '1' : '0'}
                          </span>
                        </td>
                        <td className="py-2 px-3">{row.month}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DataScienceLabPage;

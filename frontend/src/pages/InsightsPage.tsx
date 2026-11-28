import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  AlertTriangle,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  Info,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';

import { api } from '../services/api';
import { BusinessInsight } from '../types/api';
import { FilterBar } from '../components/common/FilterBar';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

export const InsightsPage: React.FC<{
  selectedStore: number | undefined;
  selectedItem: number | undefined;
  onStoreChange: (st: number | undefined) => void;
  onItemChange: (it: number | undefined) => void;
}> = ({ selectedStore, selectedItem, onStoreChange, onItemChange }) => {
  const [insights, setInsights] = useState<BusinessInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.getInsights({
        store: selectedStore,
        item: selectedItem,
      });
      setInsights(res.insights);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch AI business insights.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [selectedStore, selectedItem]);

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'high':
        return {
          border: 'border-rose-500/30',
          badge: 'bg-rose-500/10 text-brand-rose border-rose-500/30',
          icon: AlertTriangle,
          iconColor: 'text-brand-rose',
        };
      case 'medium':
        return {
          border: 'border-amber-500/30',
          badge: 'bg-amber-500/10 text-brand-amber border-amber-500/30',
          icon: AlertTriangle,
          iconColor: 'text-brand-amber',
        };
      case 'positive':
        return {
          border: 'border-emerald-500/30',
          badge: 'bg-emerald-500/10 text-brand-emerald border-emerald-500/30',
          icon: CheckCircle2,
          iconColor: 'text-brand-emerald',
        };
      case 'info':
      default:
        return {
          border: 'border-brand-cyan/30',
          badge: 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30',
          icon: Sparkles,
          iconColor: 'text-brand-cyan',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Global Filter Bar */}
      <FilterBar
        selectedStore={selectedStore}
        selectedItem={selectedItem}
        onStoreChange={onStoreChange}
        onItemChange={onItemChange}
        onRefresh={fetchInsights}
        isLoading={isLoading}
      />

      <section className="workspace-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-cyan/10 text-brand-cyan">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Rule-based insights</h2>
            <p className="text-sm text-muted">Based on sales trends, seasonality, and model evaluations.</p>
          </div>
        </div>
        <div className="flex items-baseline gap-2 text-sm tabular-nums">
          <span className="text-muted">Total extracted</span>
          <span className="font-bold text-ink">{insights.length}</span>
        </div>
      </section>

      {isLoading ? (
        <LoadingSkeleton rows={4} height="h-32" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight) => {
            const style = getSeverityStyle(insight.severity);
            const IconComponent = style.icon;

            return (
              <div
                key={insight.id}
                className={`p-5 rounded-xl bg-surface-card border ${style.border} shadow-panel hover:border-surface-border transition-all flex flex-col justify-between space-y-4`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-sm font-semibold text-muted uppercase tracking-wider">
                      {insight.category}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${style.badge}`}
                    >
                      {insight.severity} Priority
                    </span>
                  </div>

                  <div className="flex items-start space-x-3 mb-3">
                    <div className="p-1.5 rounded-lg bg-canvas border border-surface-border mt-0.5">
                      <IconComponent className={`w-4 h-4 ${style.iconColor}`} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-ink tracking-tight">
                        {insight.title}
                      </h4>
                      <p className="text-sm text-muted mt-1.5 leading-relaxed">
                        {insight.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-canvas border border-surface-border flex items-center justify-between text-sm tabular-nums">
                    <span className="text-muted">Target: {insight.target_entity}</span>
                    <span className="text-brand-cyan font-bold">{insight.supporting_metric}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-surface-border flex items-start space-x-2 text-sm">
                  <ArrowRight className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
                  <p className="text-copy">
                    <strong className="text-brand-emerald font-semibold">Recommended Action: </strong>
                    {insight.actionable_recommendation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

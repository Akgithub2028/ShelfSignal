import React from 'react';
import {
  Activity, Award, BarChart3, Binary, Boxes, Database, Grid, Info, Package,
  PanelLeftClose, Sliders, Sparkles, TrendingUp, X,
} from 'lucide-react';

export type NavTab =
  | 'overview'
  | 'sales'
  | 'timeseries'
  | 'forecasting'
  | 'simulation'
  | 'heatmap'
  | 'inventory'
  | 'catalog'
  | 'datascience'
  | 'models'
  | 'insights'
  | 'dataset'
  | 'about';

export const navGroups = [
  {
    label: 'Analytics',
    items: [
      { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
      { id: 'sales', label: 'Sales Analytics', icon: TrendingUp },
      { id: 'timeseries', label: 'Time-Series Explorer', icon: Activity },
      { id: 'heatmap', label: 'Demand Velocity Heatmap', icon: Grid },
      { id: 'insights', label: 'AI Business Insights', icon: Sparkles },
    ],
  },
  {
    label: 'Planning',
    items: [
      { id: 'forecasting', label: 'Demand Forecasting Lab', icon: TrendingUp },
      { id: 'simulation', label: 'What-If Simulation Lab', icon: Sliders },
      { id: 'inventory', label: 'Inventory Intelligence', icon: Boxes },
      { id: 'catalog', label: 'Product Catalog & Pricing', icon: Package },
    ],
  },
  {
    label: 'Data & models',
    items: [
      { id: 'datascience', label: 'Data Science & ML Lab', icon: Binary },
      { id: 'models', label: 'Model Performance', icon: Award },
      { id: 'dataset', label: 'Dataset Management', icon: Database },
      { id: 'about', label: 'About Project', icon: Info },
    ],
  },
] as const;

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  datasetAvailable: boolean;
  totalRecords: number;
  onHideSidebar?: () => void;
  onCloseDrawer?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab, onTabChange, datasetAvailable, totalRecords, onHideSidebar, onCloseDrawer,
}) => (
  <aside className="sticky top-0 flex h-dvh w-[242px] flex-col border-r border-surface-border bg-surface-card">
    <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-surface-border px-4">
      <button
        type="button"
        onClick={() => onTabChange('overview')}
        className="flex min-w-0 items-center gap-2.5 rounded-lg text-left"
        aria-label="ShelfSignal overview"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-cyan text-white shadow-panel">
          <TrendingUp className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <span className="text-[19px] font-bold tracking-tight text-ink">ShelfSignal</span>
      </button>

      {(onHideSidebar || onCloseDrawer) && (
        <button
          type="button"
          onClick={onCloseDrawer ?? onHideSidebar}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-hover hover:text-ink"
          aria-label={onCloseDrawer ? 'Close navigation' : 'Hide navigation'}
          title={onCloseDrawer ? 'Close navigation' : 'Hide navigation'}
        >
          {onCloseDrawer ? <X className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      )}
    </div>

    <nav aria-label="Workspace navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-3 py-5">
      {navGroups.map(({ label, items }) => (
        <div key={label}>
          <p className="mb-1.5 px-2.5 text-xs font-bold uppercase tracking-[0.09em] text-muted">{label}</p>
          <ul className="space-y-0.5">
            {items.map(({ id, label: itemLabel, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={activeTab === id ? 'page' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-sm leading-5 transition-colors ${
                    activeTab === id
                      ? 'bg-brand-cyan/10 font-bold text-brand-cyan'
                      : 'font-medium text-copy hover:bg-surface-hover hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>{itemLabel}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>

    <div className="shrink-0 border-t border-surface-border p-3">
      <button
        type="button"
        onClick={() => onTabChange('dataset')}
        className="flex w-full items-center gap-2.5 rounded-xl border border-surface-border bg-surface-inset p-2.5 text-left transition-colors hover:bg-surface-hover"
      >
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${datasetAvailable ? 'bg-brand-emerald/10 text-brand-emerald' : 'bg-brand-amber/10 text-brand-amber'}`}>
          <Database className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">{datasetAvailable ? 'Dataset ready' : 'Dataset setup'}</span>
          <span className="block text-xs tabular-nums text-muted">{totalRecords.toLocaleString()} verified records</span>
        </span>
      </button>
    </div>
  </aside>
);

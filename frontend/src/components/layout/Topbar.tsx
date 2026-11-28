import React, { useState } from 'react';
import {
  Bell,
  Database,
  Menu,
  PanelLeftOpen,
  FileDown,
  Loader2,
} from 'lucide-react';
import { api } from '../../services/api';

interface TopbarProps {
  section?: string;
  datasetAvailable: boolean;
  onOpenDataset: () => void;
  onToggleMobileMenu?: () => void;
  mobileMenuOpen: boolean;
  sidebarHidden?: boolean;
  onToggleSidebar?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  section,
  datasetAvailable,
  onOpenDataset,
  onToggleMobileMenu,
  mobileMenuOpen,
  sidebarHidden,
  onToggleSidebar,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const downloadExecutiveBrief = async () => {
    try {
      setIsExporting(true);
      setExportError(null);
      const res = await api.getExecutiveSummaryReport();
      const blob = new Blob([res.markdown_report], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ShelfSignal_Executive_Brief_${new Date().toISOString().slice(0, 10)}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setExportError('The executive brief could not be downloaded. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const notifications = [
    {
      id: 1,
      type: 'warning',
      title: 'P015 (Sugar) Reorder Alert',
      time: '10m ago',
      desc: 'Inventory approaching safety buffer in Store 2 (Bengaluru).',
    },
    {
      id: 2,
      type: 'success',
      title: 'XGBoost Benchmark Validated',
      time: '1h ago',
      desc: 'Achieved 14.2% WAPE on 30-day chronological holdout.',
    },
    {
      id: 3,
      type: 'info',
      title: 'Weekend Surge Pattern Active',
      time: '3h ago',
      desc: 'Weekend sales uplift +32.4% above weekday baseline.',
    },
  ];

  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-2 border-b border-surface-border bg-surface-card/95 px-4 backdrop-blur sm:px-7 xl:px-9">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {sidebarHidden && onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Show navigation"
            title="Show navigation"
            className="workspace-button hidden w-10 px-0 lg:inline-flex"
          >
            <PanelLeftOpen className="h-[18px] w-[18px]" />
          </button>
        )}
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? 'mobile-navigation' : undefined}
            className="workspace-button w-10 px-0 lg:hidden"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
        )}
        <span className="truncate text-sm font-semibold text-ink sm:hidden">ShelfSignal</span>
        <div className="hidden items-center gap-2 whitespace-nowrap text-sm sm:flex">
          <span className="text-muted">Workspace</span>
          <span aria-hidden="true" className="text-muted">/</span>
          <span className="font-semibold text-ink">{section}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenDataset}
          className="workspace-button border-transparent px-2 sm:px-2.5"
          title="Open dataset management"
          aria-label={datasetAvailable ? 'Dataset ready. Open dataset management' : 'Dataset setup required. Open dataset management'}
        >
          <Database className={`h-4 w-4 ${datasetAvailable ? 'text-brand-emerald' : 'text-brand-amber'}`} />
          <span className="hidden md:inline">{datasetAvailable ? 'Dataset ready' : 'Dataset setup'}</span>
        </button>
        <button
          type="button"
          onClick={downloadExecutiveBrief}
          disabled={isExporting}
          className="workspace-button border-brand-cyan bg-brand-cyan px-2.5 text-white hover:border-[#293AC1] hover:bg-[#293AC1] sm:px-3"
          aria-label="Download executive brief"
          title="Download executive brief"
        >
          {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
          <span className="hidden sm:inline">Executive Brief</span>
        </button>

        <div className="sm:relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            onKeyDown={(event) => { if (event.key === 'Escape') setShowNotifications(false); }}
            className={`workspace-button w-10 px-0 ${showNotifications ? 'bg-surface-hover text-brand-cyan' : ''}`}
            aria-label="Notifications & Insights"
            aria-expanded={showNotifications}
            title="Notifications & Insights"
          >
            <Bell className="h-[17px] w-[17px]" />
          </button>

          {showNotifications && (
            <section aria-label="Notifications" className="workspace-panel absolute right-3 top-[64px] z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden shadow-xl sm:right-0 sm:top-12">
              <h2 className="border-b border-surface-border px-4 py-3 text-base font-semibold">Demo alerts</h2>
              <ul className="divide-y divide-surface-border">
                {notifications.map(({ id, title, time, desc, type }) => (
                  <li key={id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${type === 'warning' ? 'text-brand-amber' : 'text-ink'}`}>{title}</p>
                      <span className="shrink-0 text-xs text-muted">{time}</span>
                    </div>
                    <p className="mt-1 text-sm leading-snug text-muted">{desc}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="ml-1 flex items-center gap-2 border-l border-surface-border pl-2 sm:pl-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-cyan/10 text-xs font-bold text-brand-cyan" aria-hidden="true">AK</span>
          <div className="hidden text-left xl:block">
            <p className="text-sm font-semibold leading-tight text-ink">Aayaann Kausar</p>
            <p className="text-xs leading-tight text-muted">Data Scientist</p>
          </div>
        </div>
      </div>
      {exportError && <p role="alert" className="workspace-panel absolute right-4 top-[72px] max-w-[calc(100vw-2rem)] p-3 text-sm text-brand-rose">{exportError}</p>}
    </header>
  );
};

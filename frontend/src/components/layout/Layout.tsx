import React, { useState, useEffect } from 'react';
import { Sidebar, NavTab, navGroups } from './Sidebar';
import { Topbar } from './Topbar';

interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  datasetAvailable: boolean;
  totalRecords: number;
  children: React.ReactNode;
}

const tabTitles: Record<NavTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Executive Overview',
    subtitle: 'Sales, store performance, and product demand across your retail network.',
  },
  sales: {
    title: 'Sales Analytics',
    subtitle: 'Explore product rankings, sales patterns, and demand variability.',
  },
  timeseries: {
    title: 'Time-Series Explorer',
    subtitle: 'Explore trend, seasonality, residuals, and autocorrelation.',
  },
  forecasting: {
    title: 'Demand Forecasting Lab',
    subtitle: 'Compare demand forecasts, prediction intervals, and the daily stock outlook.',
  },
  simulation: {
    title: 'What-If Simulation',
    subtitle: 'Test how demand, supplier lead times, and price changes affect inventory.',
  },
  heatmap: {
    title: 'Demand Heatmap',
    subtitle: 'Compare demand by product, store, weekday, and month.',
  },
  inventory: {
    title: 'Inventory Intelligence',
    subtitle: 'Calculate safety stock, reorder points, and suggested purchase orders.',
  },
  catalog: {
    title: 'Product Catalog & Pricing',
    subtitle: 'Explore 100 Indian retail products, forecast coverage, and editable demo prices.',
  },
  datascience: {
    title: 'Data Science Lab',
    subtitle: 'Inspect data quality, validation methodology, and XGBoost features.',
  },
  models: {
    title: 'Model Performance',
    subtitle: 'Compare holdout accuracy, forecast error, and model residuals.',
  },
  insights: {
    title: 'Business Insights',
    subtitle: 'Review changes in demand, inventory risk, and recommended actions.',
  },
  dataset: {
    title: 'Dataset Management',
    subtitle: 'Review data quality and import a replacement sales dataset.',
  },
  about: {
    title: 'About ShelfSignal',
    subtitle: 'Review the architecture, forecasting methodology, and project documentation.',
  },
};

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onTabChange,
  datasetAvailable,
  totalRecords,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const current = tabTitles[activeTab];
  const group = navGroups.find(({ items }) => items.some(({ id }) => id === activeTab))?.label;

  // Productivity Keyboard Shortcut: Press '[' or 'Ctrl+B' to toggle navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        (e.key === '[' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b')
      ) {
        e.preventDefault();
        setSidebarHidden((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {!sidebarHidden && (
        <div className="hidden shrink-0 lg:block">
          <Sidebar
            activeTab={activeTab}
            onTabChange={onTabChange}
            datasetAvailable={datasetAvailable}
            totalRecords={totalRecords}
            onHideSidebar={() => setSidebarHidden(true)}
          />
        </div>
      )}

      {mobileMenuOpen && (
        <div id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Workspace navigation" className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="absolute inset-0 bg-ink/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative shadow-xl">
            <Sidebar
              activeTab={activeTab}
              onTabChange={(tab) => {
                onTabChange(tab);
                setMobileMenuOpen(false);
              }}
              datasetAvailable={datasetAvailable}
              totalRecords={totalRecords}
              onCloseDrawer={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <Topbar
          section={group}
          datasetAvailable={datasetAvailable}
          onOpenDataset={() => onTabChange('dataset')}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          mobileMenuOpen={mobileMenuOpen}
          sidebarHidden={sidebarHidden}
          onToggleSidebar={() => setSidebarHidden(!sidebarHidden)}
        />

        <main className="mx-auto w-full min-w-0 max-w-[1520px] px-4 pb-10 pt-6 sm:px-7 sm:pt-7 xl:px-9">
          <div className="mb-5 sm:mb-6">
            <h1 className="text-[30px] font-bold leading-[1.1] tracking-[-0.045em] text-ink sm:text-[40px]">
              {current.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{current.subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};

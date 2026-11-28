import React from 'react';
import { Store, Package, RefreshCw, SlidersHorizontal } from 'lucide-react';

interface FilterBarProps {
  selectedStore: number | undefined;
  selectedItem: number | undefined;
  onStoreChange: (store: number | undefined) => void;
  onItemChange: (item: number | undefined) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
  storeOptions?: number[];
  itemOptions?: number[];
  showItemFilter?: boolean;
  productCatalog?: { item_id: number | null; name: string; sku?: string; category?: string }[];
  storeRegistry?: { store_id: number; name: string; short_name?: string; city?: string }[];
}

const DEFAULT_INDIAN_STORES: Record<number, string> = {
  1: 'Store 1 — Hyderabad',
  2: 'Store 2 — Bengaluru',
  3: 'Store 3 — Mumbai',
  4: 'Store 4 — Delhi',
  5: 'Store 5 — Pune',
  6: 'Store 6 — Chennai',
  7: 'Store 7 — Kolkata',
  8: 'Store 8 — Ahmedabad',
  9: 'Store 9 — Jaipur',
  10: 'Store 10 — Patna',
};

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedStore,
  selectedItem,
  onStoreChange,
  onItemChange,
  onRefresh,
  isLoading = false,
  storeOptions = Array.from({ length: 10 }, (_, i) => i + 1),
  itemOptions = Array.from({ length: 50 }, (_, i) => i + 1),
  showItemFilter = true,
  productCatalog,
  storeRegistry,
}) => {
  return (
    <div className="workspace-panel grid grid-cols-2 items-end gap-x-3 gap-y-2.5 px-3 py-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:px-4">
      <div className="order-1 flex min-w-0 items-center gap-2 self-center pr-1 text-sm font-semibold text-ink">
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-brand-cyan" />
        Filters
      </div>

      <label className="order-3 flex min-w-0 flex-col gap-1 sm:order-2 sm:flex-row sm:items-center sm:gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted">
          <Store className="h-4 w-4" /> Location
        </span>
        <select
          aria-label="Location"
          value={selectedStore ?? ''}
          onChange={(e) => onStoreChange(e.target.value ? Number(e.target.value) : undefined)}
          className="workspace-control w-full sm:w-auto sm:max-w-[220px]"
        >
          <option value="">All stores</option>
          {storeOptions.map((store) => {
            const info = storeRegistry?.find((entry) => entry.store_id === store);
            const label = info ? (info.short_name || info.city || info.name) : (DEFAULT_INDIAN_STORES[store] || `Store ${store}`);
            return <option key={store} value={store}>{label}</option>;
          })}
        </select>
      </label>

      {showItemFilter && (
        <label className="order-3 flex min-w-0 flex-col gap-1 sm:order-2 sm:flex-row sm:items-center sm:gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted">
            <Package className="h-4 w-4" /> Product
          </span>
          <select
            aria-label="Product"
            value={selectedItem ?? ''}
            onChange={(e) => onItemChange(e.target.value ? Number(e.target.value) : undefined)}
            className="workspace-control w-full sm:w-auto sm:max-w-[240px]"
          >
            <option value="">All products</option>
            {itemOptions.map((item) => {
              const product = productCatalog?.find((entry) => entry.item_id === item);
              const label = product ? `#${item} · ${product.name}` : `Item #${item}`;
              return <option key={item} value={item}>{label}</option>;
            })}
          </select>
        </label>
      )}

      {onRefresh && (
        <button type="button" onClick={onRefresh} disabled={isLoading} className="workspace-button order-2 h-8 justify-self-end sm:order-3 sm:ml-auto sm:h-10">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-brand-cyan' : 'text-muted'}`} />
          Refresh
        </button>
      )}
    </div>
  );
};

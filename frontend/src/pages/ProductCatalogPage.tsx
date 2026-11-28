import React, { useState, useEffect } from 'react';
import {
  Package,
  Search,
  SlidersHorizontal,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Tag,
  Layers,
  Sparkles,
  Info,
  DollarSign,
  TrendingUp,
  X,
  Check,
} from 'lucide-react';

import { api } from '../services/api';
import { ProductCatalogItem } from '../types/api';
import { formatINR, formatIndianNumber } from '../utils/formatters';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

export const ProductCatalogPage: React.FC<{
  onSelectProductForForecast?: (itemId: number) => void;
}> = ({ onSelectProductForForecast }) => {
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<'all' | 'available' | 'catalog_only'>('all');

  // Edit Price Modal / Drawer State
  const [editingProduct, setEditingProduct] = useState<ProductCatalogItem | null>(null);
  const [newPrice, setNewPrice] = useState<string>('');
  const [isSavingPrice, setIsSavingPrice] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const fetchCatalog = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.getCatalogProducts({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        search: searchTerm.trim() ? searchTerm.trim() : undefined,
        forecast_only: selectedAvailability === 'available' ? true : undefined,
      });

      let list: ProductCatalogItem[] = res.products || [];
      if (selectedAvailability === 'catalog_only') {
        list = list.filter((p) => p.forecast_availability === 'Catalog Only');
      }

      setProducts(list);
      if (res.categories && res.categories.length > 0) {
        setCategories(res.categories);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load product catalog.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [selectedCategory, selectedAvailability]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog();
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleOpenEditPrice = (prod: ProductCatalogItem) => {
    setEditingProduct(prod);
    setNewPrice(prod.configured_price_inr?.toString() || prod.unit_price.toString());
    setSaveSuccessMsg(null);
  };

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.product_id) return;
    const priceNum = parseFloat(newPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please enter a valid positive price in INR (₹).');
      return;
    }

    try {
      setIsSavingPrice(true);
      const res = await api.updateProductPrice(editingProduct.product_id, priceNum);
      setSaveSuccessMsg(`Price updated to ₹${priceNum.toFixed(2)}`);
      
      // Update local state
      setProducts((prev) =>
        prev.map((p) => (p.product_id === editingProduct.product_id ? { ...p, ...res.product } : p))
      );

      setTimeout(() => {
        setEditingProduct(null);
        setSaveSuccessMsg(null);
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to update configured price.');
    } finally {
      setIsSavingPrice(false);
    }
  };

  const availableCount = products.filter((p) => p.forecast_availability === 'Available').length;
  const catalogOnlyCount = products.filter((p) => p.forecast_availability === 'Catalog Only').length;

  return (
    <div className="space-y-6">
      {/* Catalog Search & Filtering Header */}
      <div className="p-4 rounded-xl bg-surface-card border border-surface-border shadow-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative min-w-0 basis-full flex-1 sm:basis-56">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search products"
              placeholder="Search by name, SKU, brand, category, or size"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-inset text-copy pl-9 pr-3 py-2 text-sm rounded-lg border border-surface-border placeholder-muted focus:outline-none focus:border-brand-cyan"
            />
          </div>

          {/* Forecast Availability Filter Tabs */}
          <div className="flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-surface-border bg-canvas p-1 text-sm">
            <button
              onClick={() => setSelectedAvailability('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedAvailability === 'all'
                  ? 'bg-brand-cyan text-on-accent font-bold shadow'
                  : 'text-muted hover:text-copy'
              }`}
            >
              All products
            </button>
            <button
              onClick={() => setSelectedAvailability('available')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors flex items-center space-x-1 ${
                selectedAvailability === 'available'
                  ? 'bg-brand-cyan text-on-accent font-bold shadow-panel'
                  : 'text-muted hover:text-copy'
              }`}
            >
              <span>Forecast available</span>
            </button>
            <button
              onClick={() => setSelectedAvailability('catalog_only')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors flex items-center space-x-1 ${
                selectedAvailability === 'catalog_only'
                  ? 'bg-brand-cyan text-on-accent font-bold shadow-panel'
                  : 'text-muted hover:text-copy'
              }`}
            >
              <span>Catalog only</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-sm">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap text-xs font-medium ${
              selectedCategory === 'all'
                ? 'bg-surface-hover text-ink font-semibold'
                : 'bg-canvas text-muted hover:text-copy border border-surface-border'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap text-xs font-medium ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/40 font-semibold'
                  : 'bg-canvas text-muted hover:text-copy border border-surface-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Table */}
      <div className="p-5 rounded-xl bg-surface-card border border-surface-border shadow-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-ink">
              Product Master Directory ({products.length} Products Found)
            </h3>
            <p className="text-sm text-muted">
              Showing configured demo prices in Indian Rupees (₹). Click "Edit Price" on any product to adjust.
            </p>
          </div>
          <span className="text-sm tabular-nums text-muted bg-canvas px-3 py-1 rounded-lg border border-surface-border">
            Estimated based on configured demo prices
          </span>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={6} height="h-16" />
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-muted text-sm">
            No products match the selected search and filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-surface-border text-muted font-semibold uppercase tracking-wider">
                  <th className="py-3 px-3">Product ID & Name</th>
                  <th className="py-3 px-3">Brand</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Package Size</th>
                  <th className="py-3 px-3 text-right">Configured Demo Price (₹)</th>
                  <th className="py-3 px-3 text-center">Forecast Availability</th>
                  <th className="py-3 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border tabular-nums">
                {products.map((p) => {
                  const isAvailable = p.forecast_availability === 'Available';

                  return (
                    <tr
                      key={p.product_id}
                      className="hover:bg-canvas/60 transition-colors group"
                    >
                      <td className="py-3 px-3 font-sans">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs tabular-nums px-1.5 py-0.5 rounded bg-surface-card text-brand-cyan border border-surface-border font-bold">
                            {p.product_id}
                          </span>
                          <span className="font-semibold text-ink group-hover:text-brand-cyan transition-colors">
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-copy font-sans">
                        {p.brand}
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-canvas text-copy border border-surface-border">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-muted font-sans">
                        {p.package_size || 'Standard Pack'}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-brand-emerald">
                        {formatINR(p.configured_price_inr ?? p.unit_price)}
                      </td>
                      <td className="py-3 px-3 text-center font-sans">
                        {isAvailable ? (
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-brand-emerald border border-emerald-500/30 flex items-center justify-center w-fit mx-auto">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Available
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-surface-hover text-muted border border-surface-border flex items-center justify-center w-fit mx-auto" title="No historical time-series in benchmark dataset">
                            Catalog Only
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-sans">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleOpenEditPrice(p)}
                            className="px-2.5 py-1 rounded bg-surface-hover hover:bg-surface-hover text-copy hover:text-ink border border-surface-border text-xs font-medium flex items-center space-x-1 transition-colors"
                            title="Edit configured demonstration price in INR"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit Price</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <section className="workspace-panel p-4 sm:p-5">
        <h2 className="text-base font-semibold text-ink">About the catalog data</h2>
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg bg-surface-inset p-3">
            <dt className="text-sm font-semibold text-ink">Historical data</dt>
            <dd className="mt-1 text-sm text-muted">913,000 daily sales records from the Kaggle benchmark.</dd>
          </div>
          <div className="rounded-lg bg-surface-inset p-3">
            <dt className="text-sm font-semibold text-ink">Retail context</dt>
            <dd className="mt-1 text-sm text-muted">Indian product names and ten metro store locations are illustrative.</dd>
          </div>
          <div className="rounded-lg bg-surface-inset p-3">
            <dt className="text-sm font-semibold text-ink">Demo pricing</dt>
            <dd className="mt-1 text-sm text-muted">Prices are editable and shown in Indian rupees.</dd>
          </div>
          <div className="rounded-lg bg-surface-inset p-3">
            <dt className="text-sm font-semibold text-ink">Estimated revenue</dt>
            <dd className="mt-1 text-sm text-muted">Historical units sold multiplied by the configured demo price.</dd>
          </div>
        </dl>
      </section>

      {/* Edit Price Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="edit-price-heading" className="w-full max-w-md max-h-[90dvh] space-y-4 overflow-y-auto rounded-xl border border-surface-border bg-surface-card p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center space-x-2">
                <Tag className="w-4 h-4 text-brand-cyan" />
                <h3 id="edit-price-heading" className="text-base font-semibold text-ink">
                  Edit Configured Demo Price (₹)
                </h3>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                aria-label="Close price editor"
                className="text-muted hover:text-ink p-1 rounded-lg hover:bg-surface-inset"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex items-center space-x-2">
                <span className="tabular-nums text-brand-cyan font-bold">{editingProduct.product_id}</span>
                <span className="text-ink font-semibold">{editingProduct.name}</span>
              </div>
              <p className="text-muted text-xs">
                Brand: <span className="text-copy">{editingProduct.brand}</span> • Category: <span className="text-copy">{editingProduct.category}</span>
              </p>
            </div>

            <form onSubmit={handleSavePrice} className="space-y-4 pt-2">
              <div>
                <label htmlFor="new-demo-price" className="text-sm font-semibold text-copy block mb-1">
                  Unit Price in Indian Rupees (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted font-bold tabular-nums">
                    ₹
                  </span>
                  <input
                    id="new-demo-price"
                    type="number"
                    step="1"
                    min="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-canvas text-ink pl-8 pr-3 py-2 text-sm tabular-nums rounded-lg border border-surface-border focus:outline-none focus:border-brand-cyan"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted mt-1 italic">
                  Note: Updating this price will dynamically recalculate estimated revenues and reorder costs across the platform.
                </p>
              </div>

              {saveSuccessMsg && (
                <div className="p-2 rounded bg-emerald-500/10 text-brand-emerald border border-emerald-500/30 text-sm flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>{saveSuccessMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-3 py-1.5 rounded-lg bg-canvas hover:bg-surface-inset text-copy text-sm font-medium border border-surface-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPrice}
                  className="px-4 py-1.5 rounded-lg bg-brand-cyan hover:bg-[#293AC1] text-on-accent text-sm font-bold transition-colors flex items-center space-x-1.5 shadow"
                >
                  <span>{isSavingPrice ? 'Saving...' : 'Save Price'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

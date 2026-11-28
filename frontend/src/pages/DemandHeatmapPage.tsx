import React, { useEffect, useState } from 'react';
import {
  Grid,
  Calendar,
  Building2,
  Package,
  Layers,
  Sparkles,
  Info,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { DemandHeatmapResponse, HeatmapCell } from '../types/api';
import { formatINR, formatIndianNumber } from '../utils/formatters';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

const DemandHeatmapPage: React.FC = () => {
  const [matrixType, setMatrixType] = useState<string>('products_by_stores');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [heatmapData, setHeatmapData] = useState<DemandHeatmapResponse | null>(null);
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
  const [filterText, setFilterText] = useState<string>('');

  useEffect(() => {
    fetchHeatmap();
  }, [matrixType]);

  const fetchHeatmap = async () => {
    try {
      setLoading(true);
      setError(null);
      setSelectedCell(null);
      const data = await api.getHeatmap({ matrix_type: matrixType });
      setHeatmapData(data);
    } catch (err: any) {
      console.error('Failed to fetch demand heatmap:', err);
      setError('Failed to compute multidimensional sales intensity matrix.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to map intensity to Tailwind / CSS background colors
  const getCellBg = (intensity: number) => {
    if (intensity < 0.15) return 'bg-surface-inset/90 text-muted hover:border-surface-border';
    if (intensity < 0.35) return 'bg-brand-blue/10 text-brand-blue border-blue-900/40 hover:border-blue-400';
    if (intensity < 0.60) return 'bg-brand-cyan/10 text-brand-cyan border-cyan-700/50 hover:border-cyan-400';
    if (intensity < 0.80) return 'bg-brand-emerald/15 text-brand-emerald border-teal-500/50 hover:border-teal-300';
    return 'bg-brand-emerald/25 text-ink font-bold border-emerald-400 hover:border-white shadow-panel ';
  };

  // Filter rows if on products_by_stores
  const filteredRows = heatmapData
    ? matrixType === 'products_by_stores' && filterText.trim()
      ? heatmapData.rows.filter((r: string) => {
          const matchCell = heatmapData.cells.find((c: HeatmapCell) => c.row === r);
          const name = matchCell?.product_name || '';
          return (
            r.toLowerCase().includes(filterText.toLowerCase()) ||
            name.toLowerCase().includes(filterText.toLowerCase())
          );
        })
      : heatmapData.rows
    : [];

  // Group cells by row for quick lookup: map[row][col] -> cell
  const cellMap = React.useMemo(() => {
    const map = new Map<string, HeatmapCell>();
    if (heatmapData) {
      for (const cell of heatmapData.cells) {
        map.set(`${cell.row}___${cell.column}`, cell);
      }
    }
    return map;
  }, [heatmapData]);

  return (
    <div className="space-y-8 pb-16">
      <div className="workspace-panel p-2">
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Heatmap dimensions">
          <button
            onClick={() => setMatrixType('products_by_stores')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
              matrixType === 'products_by_stores'
                ? 'bg-brand-cyan text-on-accent shadow-panel '
                : 'text-muted hover:text-ink'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Products × Stores
          </button>
          <button
            onClick={() => setMatrixType('dow_by_month')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
              matrixType === 'dow_by_month'
                ? 'bg-brand-cyan text-on-accent shadow-panel '
                : 'text-muted hover:text-ink'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            DOW × Month
          </button>
          <button
            onClick={() => setMatrixType('store_by_month')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
              matrixType === 'store_by_month'
                ? 'bg-brand-cyan text-on-accent shadow-panel '
                : 'text-muted hover:text-ink'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Stores × Month
          </button>
        </div>
      </div>

      {loading && !heatmapData && (
        <LoadingSkeleton rows={4} height="h-32" />
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-brand-rose text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {heatmapData && (
        <div className="space-y-6">
          {/* Controls & Legend Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-inset/80 border border-surface-border p-4 rounded-xl">
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              {matrixType === 'products_by_stores' && (
                <input
                  type="text"
                  placeholder="Filter by SKU or Product Name..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  className="workspace-control w-full placeholder-muted sm:w-64" aria-label="Filter heatmap products"
                />
              )}
              <span className="text-sm text-muted">
                Displaying <strong>{filteredRows.length}</strong> rows × <strong>{heatmapData.columns.length}</strong> columns
              </span>
            </div>

            {/* Gradient Legend */}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Low volume ({heatmapData.min_val.toFixed(0)})</span>
              <div className="flex items-center h-4 rounded overflow-hidden border border-surface-border w-36">
                <div className="h-full flex-1 bg-surface-inset"></div>
                <div className="h-full flex-1 bg-brand-blue/10"></div>
                <div className="h-full flex-1 bg-brand-cyan/10"></div>
                <div className="h-full flex-1 bg-brand-emerald/15"></div>
                <div className="h-full flex-1 bg-brand-emerald/25"></div>
              </div>
              <span className="text-brand-emerald font-semibold">Peak Demand ({heatmapData.max_val.toFixed(0)})</span>
            </div>
          </div>

          {/* Interactive Inspection Card when a cell is clicked */}
          {selectedCell && (
            <div className="p-4 rounded-xl bg-brand-cyan/10 border border-cyan-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-brand-cyan tabular-nums uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Inspected Cell: {selectedCell.label}</span>
                </div>
                <div className="text-base font-bold text-ink">
                  {selectedCell.product_name ? `${selectedCell.product_name} (${selectedCell.row})` : selectedCell.row}
                  {' → '}
                  <span className="text-brand-cyan">
                    {selectedCell.city ? `${selectedCell.city} (${selectedCell.column})` : selectedCell.column}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-xs text-muted">Average Daily Sales</div>
                  <div className="text-xl font-bold text-ink tabular-nums">
                    {selectedCell.value.toFixed(1)} <span className="text-sm text-muted font-normal">units/day</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted">Velocity Intensity</div>
                  <div className="text-xl font-bold text-brand-emerald tabular-nums">
                    {(selectedCell.intensity * 100).toFixed(0)}%
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCell(null)}
                  className="text-sm text-muted hover:text-ink px-2 py-1 rounded bg-surface-inset border border-surface-border"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* The Heatmap Matrix Grid */}
          <div className="overflow-x-auto rounded-2xl border border-surface-border bg-surface-inset/60 shadow-panel">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-surface-inset/90 border-b border-surface-border">
                  <th className="py-3 px-4 text-left font-semibold text-muted sticky left-0 bg-surface-inset z-10 min-w-[180px]">
                    {matrixType === 'products_by_stores'
                      ? 'Product SKU'
                      : matrixType === 'dow_by_month'
                      ? 'Day of Week'
                      : 'Store Location'}
                  </th>
                  {heatmapData.columns.map((col: string) => (
                    <th
                      key={col}
                      className="py-3 px-2 text-center font-medium text-copy min-w-[70px] whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredRows.map((rowName: string) => {
                  const sampleCell = cellMap.get(`${rowName}___${heatmapData.columns[0]}`);
                  return (
                    <tr key={rowName} className="hover:bg-surface-inset/40 transition">
                      {/* Row Header */}
                      <td className="py-2 px-4 sticky left-0 bg-surface-inset z-10 border-r border-surface-border">
                        <div className="tabular-nums font-semibold text-ink text-xs">{rowName}</div>
                        {sampleCell?.product_name && (
                          <div className="text-xs text-muted truncate max-w-[200px]" title={sampleCell.product_name}>
                            {sampleCell.product_name}
                          </div>
                        )}
                      </td>

                      {/* Cells */}
                      {heatmapData.columns.map((colName: string) => {
                        const cell = cellMap.get(`${rowName}___${colName}`);
                        if (!cell) {
                          return <td key={colName} className="p-1 text-center bg-surface-inset text-copy">-</td>;
                        }

                        const isSelected =
                          selectedCell?.row === cell.row && selectedCell?.column === cell.column;

                        return (
                          <td
                            key={colName}
                            title={`${cell.label}: ${cell.value.toFixed(1)} units/day`}
                            className={`p-0 text-center transition border border-surface-border/70 tabular-nums text-xs ${getCellBg(
                              cell.intensity
                            )} ${isSelected ? 'ring-2 ring-cyan-400 z-10' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedCell(cell)}
                              aria-pressed={isSelected}
                              className="w-full px-2 py-2 text-center focus-visible:outline-offset-[-3px]"
                            >
                              {cell.value.toFixed(0)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Analytical Takeaways */}
          <div className="p-4 rounded-xl bg-surface-inset/60 border border-surface-border text-sm text-muted flex items-start gap-3">
            <Info className="w-4 h-4 text-brand-cyan flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold text-ink">How to Interpret This Heatmap:</span>
              <p>
                Each cell value represents the normalized historical daily sales velocity calculated directly from the
                913,000 real transaction rows. Darker green/teal zones highlight peak sales demand clusters where
                stock replenishment must be prioritized.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemandHeatmapPage;

# ShelfSignal architecture

ShelfSignal uses a React and TypeScript dashboard, a FastAPI API, and pandas-backed analytics over bundled CSV files. The CLI and the Streamlit app call the same Python analytics and forecasting modules.

```mermaid
flowchart LR
    UI[React dashboard] -->|/api| API[FastAPI]
    CLI[CLI] --> Analytics[Analytics and planning services]
    ST[Streamlit] --> Analytics
    API --> Analytics
    Analytics --> Loader[Dataset loader]
    Analytics --> Catalog[Product and store catalog]
    Loader --> Data[Processed CSVs and JSON summaries]
    Raw[Training CSV] --> Processor[Validator and processor] --> Data
```

## Backend

- `backend/api/routes` defines HTTP endpoints for health, data, forecasting, metrics, sales, inventory, and exports.
- `backend/data` validates and processes the original sales data. The loader keeps the cleaned series and precomputed summaries in memory.
- `backend/analytics` computes KPIs, time-series diagnostics, anomalies, heatmaps, and product intelligence.
- `backend/forecasting` fits five model families and compares them on a chronological holdout.
- `backend/inventory` translates demand statistics into safety stock, reorder points, risk flags, and ABC–XYZ segments.

## Frontend and deployment

Vite compiles `frontend/src` into `frontend/dist`. The dashboard uses relative `/api` URLs. FastAPI serves the production build while Vite proxies API requests in development. Vercel builds the same frontend and hosts the FastAPI entry point with the bundled data. See the [deployment guide](DEPLOYMENT.md).

The dashboard keeps its active tab, store, and item selection in React state. Common layout components handle navigation, filters, and loading states. Each analytics page calls the relevant methods in `frontend/src/services/api.ts`.

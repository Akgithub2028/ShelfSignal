# ShelfSignal architecture

ShelfSignal serves a React workspace and a FastAPI API from one application. The dashboard uses relative `/api` requests, and the CLI and Streamlit interface call the Python services directly. CSV and JSON artifacts provide the initial dataset, the validation report, and local configuration.

```mermaid
flowchart LR
    UI[React dashboard] -->|Same-origin API| API[FastAPI]
    CLI[Python CLI] --> Services[Analytics and planning services]
    ST[Streamlit] --> Services
    API --> Services
    API -->|Dataset import| Processor[Validator and processor]
    Raw[Historical CSV] --> Processor
    Processor --> Artifacts[Cleaned history and summaries]
    Artifacts --> Loader[In-memory dataset loader]
    Loader --> Services
    Catalog[SKU profiles and INR prices] --> Services
    Services -->|CSV and Markdown exports| API
```

## Runtime components

| Component | Responsibility |
| --- | --- |
| `frontend/src` | React page views, shared workspace layout and filters, TypeScript API contracts, Recharts visualizations, Tailwind styling, and a fetch client in `services/api.ts`. |
| `backend/main.py` and `backend/api/routes` | FastAPI startup, REST routes, OpenAPI, production assets, and SPA fallback. Pydantic types cover health and selected request payloads. |
| `backend/data` | Validates inputs, produces daily and monthly artifacts, and loads them into a process-local pandas singleton. Catalog code manages identity mappings and price overrides. |
| `backend/analytics` | Sales summaries, decomposition, autocorrelation, heatmaps, rolling Z-score anomalies, and product scoring. |
| `backend/forecasting` | On-demand model fitting, point forecasts and bounds, holdout metrics, forecast calendars, and prediction caching. |
| `backend/inventory` and `backend/insights` | Replenishment calculations, ABC–XYZ classification, risk rules, and operational findings. |
| `cli.py`, `streamlit_app.py`, and `notebooks` | Terminal workflows, a Python-native Plotly interface, and reproducible analysis. The standalone scripts under `src/` support earlier offline analyses. |

## Data and forecast lifecycle

1. Application startup loads `train_clean.csv` and available summary files. If the cleaned file is absent and raw history exists, the loader invokes the processor to regenerate the artifacts.
2. The daily table uses `int16` for store and item IDs and `float32` for unit sales. The bundled monthly and network daily tables contain 30,000 and 1,826 rows, respectively. Services use aggregates or filter the in-memory detail at the grain their request needs.
3. A CSV import stages and processes its input before publishing the new files under a process-local write lock. After reload, the loader increments its revision. New forecasts use that revision in their cache key.
4. The forecast service keeps up to 256 demand results per process, keyed by loader, revision, store, item, model, and horizon. It adds current unit economics when building the response, so a price edit updates estimated revenue without fitting the demand model again.
5. The Forecasting Lab requests the calendar with the forecast response. Both views use the same predictions. The browser aborts superseded forecast requests when the selection changes.

## Local measurements

On the bundled data, the typed daily pandas table used about **14.6 MB** for its columns and index. The monthly table has **96.7% fewer rows** than the daily history and preserves the store–item breakdown at monthly resolution.

For a local Store 1, Item 1 XGBoost forecast at 30 days, the median service call was about **274 ms** with the dataset loaded and the prediction cache cleared, and **under 0.01 ms** on a cache hit. The check ran 10 uncached and 100 cached calls to `ForecastService.generate_forecast` on Python 3.12 with xgboost-cpu 3.4.1. It measured Python service time, excluding startup, HTTP, and serialization. A hit reuses the predictions and recalculates the response's pricing fields.

## Serving the frontend

In development, Vite serves the dashboard and proxies `/api` to Uvicorn. In a built deployment, FastAPI serves compiled assets under `/assets`, registers the API routers under `/api`, and serves the dashboard shell for application navigation. The active view and shared store and item selections live in React state.

Vercel builds a single project and gives each function instance a writable copy of the seed data. Local and Docker deployments use the working data directory. Dataset and price edits share that instance or process scope. See the [deployment guide](DEPLOYMENT.md) and [API guide](../backend/README.md).

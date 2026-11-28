# ShelfSignal backend

FastAPI serves the dashboard, OpenAPI schema, and planning endpoints. From the project root, install `requirements.txt` and start Uvicorn.

```bash
python -m uvicorn backend.main:app --port 8000
```

Swagger UI is available at [`/api/docs`](http://localhost:8000/api/docs), ReDoc at [`/api/redoc`](http://localhost:8000/api/redoc), and the schema at [`/api/openapi.json`](http://localhost:8000/api/openapi.json). Build the frontend before starting the API to serve `frontend/dist` at the root.

## API entry points

| Workflow | Routes |
| --- | --- |
| Readiness and data | `GET /api/health`, `GET /api/dataset/status`, `GET /api/dataset/quality`, `POST /api/dataset/upload` |
| Sales and diagnostics | `GET /api/overview`, `GET /api/sales/analytics`, `GET /api/timeseries/decomposition`, `GET /api/analytics/anomalies`, `GET /api/analytics/heatmap` |
| Forecasting and evaluation | `GET /api/forecast/models`, `GET /api/forecast`, `GET /api/forecast/calendar`, `GET /api/models/performance`, `GET /api/datascience/lab` |
| Catalog and inventory | `GET /api/catalog/products`, `GET /api/catalog/stores`, `POST /api/catalog/products/{product_id}/price`, `GET /api/inventory/abc-xyz`, `GET` or `POST /api/inventory/recommendations` |
| Reports and exports | `GET /api/insights`, `GET /api/reports/executive-summary`, and the `forecast-csv`, `inventory-po-csv`, and `abc-xyz-csv` routes under `/api/export` |

```bash
curl -fsS http://localhost:8000/api/health
curl -fsS 'http://localhost:8000/api/forecast?store=1&item=1&model_id=xgboost&horizon=7&include_calendar=true'
curl -fsS 'http://localhost:8000/api/export/abc-xyz-csv?store=1' -o abc-xyz.csv
```

The forecast request selects one store and item. It returns recent actuals, daily predictions, bounds, holdout metrics, projected totals, and optionally a calendar. CSV exports return attachments. The executive summary route returns JSON containing the Markdown report.

The application loads its seed files on startup. `ENVIRONMENT` sets the health response's environment label, and `DEBUG` controls FastAPI's debug mode. Local uploads and price edits write under `data/`. See the [architecture](../docs/ARCHITECTURE.md), [data import contract](../docs/DATA_INTEGRITY.md#csv-imports), and [deployment guide](../docs/DEPLOYMENT.md).

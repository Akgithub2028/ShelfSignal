# ShelfSignal

**Demand forecasting and replenishment planning for retail teams**

ShelfSignal turns daily sales by store and SKU into demand forecasts, reorder recommendations, and reports that planners can share. Use the workspace to see where demand is changing, compare five forecasting models against recent history, and assess how supplier lead times or stock levels affect the next order.

[Open the workspace](https://shelsignal.vercel.app) · [Explore the API](https://shelsignal.vercel.app/api/docs) · [Deployment guide](docs/DEPLOYMENT.md)

## Dashboard

| Area | What you can do |
| --- | --- |
| Executive Overview and Sales Analytics | Compare sales velocity, store and product performance, category mix, and estimated revenue and gross profit in INR. |
| Time-Series Explorer and Demand Heatmap | Inspect trend and seasonality, autocorrelation, rolling volatility, and demand patterns across weekdays, months, stores, and products. |
| Demand Forecasting Lab and Model Performance | Forecast one store–item series for 7, 30, or 90 days in the dashboard. Compare five models on held-out sales, inspect the daily stock outlook, and export a forecast CSV. |
| Inventory Intelligence and What-If Simulation | Calculate safety stock and reorder points, prioritize items using ABC–XYZ segmentation, test demand and lead-time changes, and export replenishment and segmentation CSVs. |
| Product Catalog and Business Insights | Browse 100 Indian retail SKU profiles, edit configured prices, review rule-based demand and inventory findings, and download an executive brief. |
| Dataset Management and Data Science Lab | Import a replacement sales CSV, review data quality, and inspect XGBoost features and validation diagnostics. |

## Benchmark results

| Measure | Result |
| --- | --- |
| Historical coverage | **913,000 daily observations** across **500 store–item series**, with 1,826 days per series from January 2013 through December 2017. |
| Sales volume and quality | **47.7 million units** in the bundled history, with zero missing cells and zero duplicate store–item–date keys. |
| Forecast accuracy | On a 15-series, 30-day holdout, **15.34% weighted absolute percentage error (WAPE)** for XGBoost versus **36.41%** for seasonal naive. That is a **21.08 percentage-point** reduction, or **57.9% lower error** before rounding pooled WAPE for display. |
| Data delivery | Precomputed monthly summaries reduce 913,000 daily rows to 30,000 monthly rows. Gzip reduced the bundled import from **17.33 MB to 3.23 MB** in a local check. |

The accuracy comparison covers stores 1, 5, and 10 and items 1, 5, 15, 25, and 50 on December 2–31, 2017. The bundled sales are anonymized Kaggle observations. Product names, city mappings, INR prices, and inventory inputs are planning assumptions. The catalog contains 50 SKUs with bundled sales history and 50 catalog-only entries. See the [model benchmark](reports/model_leaderboard_report.md) and [data provenance](docs/DATA_INTEGRITY.md).

## Technical stack

| Layer | Stack |
| --- | --- |
| Workspace | React 18, TypeScript, Vite 5, Tailwind CSS 3, Recharts 2, and Lucide icons. |
| API and data | FastAPI, Pydantic, Uvicorn for local and Docker serving, pandas and NumPy, and CSV and JSON artifacts. |
| Forecasting and analytics | statsmodels for statistical models and time-series diagnostics, XGBoost for lagged regression, and scikit-learn for evaluation metrics. |
| Research and automation | Jupyter notebooks, a Python CLI with tabulate, and a Streamlit interface with Plotly. |
| Build and delivery | npm lockfile and TypeScript build checks, pytest, GitHub Actions, a multi-stage Dockerfile, and Vercel Functions with CPU-only XGBoost. |

## Run locally

Use Python 3.12 and Node.js 20 or 22. From the repository root, install dependencies, build the dashboard, and start FastAPI.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
python -m uvicorn backend.main:app --port 8000
```

Open the [local dashboard](http://localhost:8000) or [Swagger UI](http://localhost:8000/api/docs). For frontend development, run `npm --prefix frontend run dev` in another terminal. Vite proxies `/api` to FastAPI on port 8000. Open the [Vite development server](http://localhost:5173).

## CLI, Streamlit, and tests

```bash
python -m pip install tabulate
python cli.py status
python cli.py forecast --store 1 --item 1 --model xgboost --horizon 14
python cli.py abc-xyz --store 1
python cli.py export --type forecast --store 1 --item 1 --output forecast.csv
python -m streamlit run streamlit_app.py
python -m pytest tests/test_backend.py -v
```

The CLI also supports model benchmarking, anomaly detection, inventory audits, and executive Markdown reports. Run `python cli.py --help` for commands. Run the test suite in a disposable checkout when you need to preserve local catalog edits.

## Deploy on Vercel

Import the repository root with the FastAPI preset. The checked-in build compiles React and bundles the dashboard with the same-origin API and seed data. The hosted workspace uses instance-local storage for CSV imports and price edits. Use a local checkout when you need file-based persistence across restarts. See the [Vercel configuration](vercel.json) and [deployment guide](docs/DEPLOYMENT.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md), [backend API](backend/README.md), and [frontend development](frontend/README.md)
- [Data dictionary](docs/DATA_DICTIONARY.md), [data provenance](docs/DATA_INTEGRITY.md), and [exploratory data report](reports/eda_summary_report.md)
- [Forecasting methodology](docs/FORECASTING_METHODOLOGY.md), [model evaluation](docs/MODEL_EVALUATION.md), and [reproducible benchmark](reports/model_leaderboard_report.md)
- [Inventory methodology](docs/INVENTORY_METHODOLOGY.md) and [planning walkthrough](docs/PROJECT_STORY.md)
- [Deployment](docs/DEPLOYMENT.md), [notebooks](notebooks/README.md), and [tests](tests/README.md)
- [Project licensing and data attribution](LICENSE)

Built by Aayaann Kausar (`Akgithub2028`).

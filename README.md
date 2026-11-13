# ShelfSignal

ShelfSignal is a retail demand forecasting and inventory planning dashboard by Aayaann Kausar (`Akgithub2028`). It turns daily store and item sales into historical trends, demand forecasts, and replenishment estimates.

The bundled benchmark contains 913,000 observations across 10 stores and 50 items from January 2013 through December 2017. The 100-product Indian retail catalog, city assignments, and editable INR prices add business context to the benchmark. Only the first 50 products have sales histories.

## Dashboard

| Area | What you can do |
| --- | --- |
| Executive overview and sales analytics | Compare store and product performance, sales trends, and estimated revenue and gross profit. |
| Time-series explorer and demand heatmap | Inspect seasonality, autocorrelation, anomalies, and demand by store, product, or time period. |
| Demand forecasting and model performance | Compare seasonal naive, moving average, Holt-Winters, ARIMA, and XGBoost. Review forecasts against a chronological holdout. |
| What-if simulation and inventory | Adjust demand, lead time, and stock assumptions. Review reorder points, safety stock, ABC–XYZ segments, and suggested purchase orders. |
| Product catalog and insights | Browse the Indian retail catalog, edit demonstration prices, and download an executive brief. |
| Data science lab and dataset | Inspect feature importance and validation diagnostics. Review data quality or import a new CSV. |

## Run locally

Use Python 3.12 and Node.js 22. From the project root, install dependencies, build the dashboard, and start FastAPI.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
python -m uvicorn backend.main:app --port 8000
```

Open `http://localhost:8000` for the dashboard or `http://localhost:8000/api/docs` for the API. To develop the frontend with hot reload, run `npm --prefix frontend run dev` in another terminal and open `http://localhost:5173`. Vite proxies `/api` to FastAPI on port 8000.

## CLI, Streamlit, and tests

```bash
python cli.py status
python cli.py forecast --store 1 --item 1 --model xgboost --horizon 14
python cli.py abc-xyz --store 1
python -m streamlit run streamlit_app.py
python -m pytest tests/test_backend.py -v
```

The CLI also supports benchmarking, anomaly detection, and CSV and Markdown exports. Run `python cli.py --help` for the available commands.

## Deploy on Vercel

Import the project from the repository root using the FastAPI preset. The checked-in [Vercel configuration](vercel.json) builds the React dashboard and deploys it with the same-origin API. The hosted demo starts with the bundled data. CSV imports and demo price edits last for the lifetime of a function instance. Follow the [deployment guide](docs/DEPLOYMENT.md) for setup, limits, and smoke checks.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Data dictionary](docs/DATA_DICTIONARY.md) and [data provenance](docs/DATA_INTEGRITY.md)
- [Forecasting methodology](docs/FORECASTING_METHODOLOGY.md) and [model evaluation](docs/MODEL_EVALUATION.md)
- [Inventory methodology](docs/INVENTORY_METHODOLOGY.md) and [project walkthrough](docs/PROJECT_STORY.md)
- [Exploratory data report](reports/eda_summary_report.md) and [recorded model benchmark](reports/model_leaderboard_report.md)
- [Project licensing and data attribution](LICENSE)

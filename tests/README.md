# ShelfSignal tests

The backend pytest suite covers the calculation services and their integration with the application. From the project root, install `requirements.txt` and build the frontend before running the suite.

```bash
npm --prefix frontend ci
npm --prefix frontend run build
python -m pytest tests/test_backend.py -v
```

## Coverage

| Area | Checks |
| --- | --- |
| Data and catalog | Required columns, readiness and quality reports, mapped catalog entries, and price edits. |
| Forecasting | All five model families, chronological metrics, tracking signal, calendar consistency, cache refresh after a CSV import, and current pricing on cached forecasts. |
| Analytics and planning | Overview, sales, decomposition, heatmaps, anomalies, insights, stock and reorder calculations, and ABC–XYZ segmentation. |
| Exports and build integration | CSV exports, executive report output, and the presence of the compiled HTML, JavaScript, and CSS expected by FastAPI. |

A local verification on Python 3.12 and Node.js 20 passed all **24 cases** after the frontend build. The price update test writes to `data/processed/configured_prices.json`. Run the suite in a disposable checkout when you need to preserve your configured prices. GitHub Actions builds the frontend and runs the suite on Python 3.11 and Node.js 20. [CI workflow](../.github/workflows/ci.yml)

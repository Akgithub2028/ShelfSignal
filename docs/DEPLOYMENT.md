# Deploy ShelfSignal on Vercel

ShelfSignal runs as one Vercel project with a FastAPI function and a React dashboard. The Vite build creates `frontend/dist`; FastAPI serves the dashboard and the existing same-origin `/api` routes. See the [Vercel FastAPI guide](https://vercel.com/docs/frameworks/backend/fastapi).

## Import the project

1. Push this repository's `main` branch to a new repository under your account.
2. In the Vercel dashboard, choose **Add New** → **Project** and import that repository. Leave **Root Directory** at the repository root, which contains both `backend` and `frontend`.
3. Select the **FastAPI** framework preset. Keep the build settings from [vercel.json](../vercel.json). The configured build runs `npm --prefix frontend ci` followed by `npm --prefix frontend run build`.
4. Deploy. The Python 3.12 runtime and `backend.main:app` entry point are specified in [pyproject.toml](../pyproject.toml). The production dependencies use the CPU-only XGBoost wheel. The bundled dataset is available on startup.

The dashboard needs no environment variables for the bundled-data demo. Leave `DEBUG` disabled on the public deployment. Vercel supplies `VERCEL=1` to select its writable temporary data directory.

## Check the deployment

- Open `/` and confirm the dashboard and charts load.
- Open `/api/health` and check for `status: healthy`, `app_name: ShelfSignal`, and `dataset_loaded: true`.
- Open `/api/dataset/status` and confirm the bundled dataset contains 913,000 records.
- Open `/api/docs` and run a short forecast using `/api/forecast?store=1&item=1&model_id=xgboost&horizon=7`.
- Open Inventory Intelligence and download an ABC–XYZ CSV to verify exports.

## Hosted edits

Vercel function instances start from the bundled CSVs and catalog. Imports and demo price edits are written to that instance's temporary storage. A new instance or deployment starts from the bundled defaults. To publish a different starting dataset, update `data/raw/train.csv`, run `python -m backend.data.processor` locally, include the regenerated files in `data/processed`, and redeploy.

Vercel limits request bodies to 4.5 MB. In browsers that support `CompressionStream`, the dashboard compresses CSVs over 4 MB before uploading. The bundled 17.3 MB training CSV compresses to about 3.2 MB. Hosted gzip imports are limited to 50 MiB after decompression. Use the local server for files beyond these limits or for file-based persistence across restarts. See [Vercel Functions limits](https://vercel.com/docs/functions/limitations).

## Local container

```bash
docker build -t shelfsignal .
docker run --rm -p 8000:8000 shelfsignal
```

The container serves the dashboard and API on port 8000. See the [README](../README.md) for non-container development and the Streamlit entry point.

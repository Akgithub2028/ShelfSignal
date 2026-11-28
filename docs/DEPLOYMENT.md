# Deploy ShelfSignal on Vercel

The [hosted workspace](https://shelsignal.vercel.app) runs the React dashboard and the FastAPI API under one origin. Vite produces `frontend/dist`. FastAPI serves the dashboard shell and assets alongside the `/api` routes.

## Import the project

1. In Vercel, choose **Add New** → **Project** and import the [ShelfSignal repository](https://github.com/Akgithub2028/ShelfSignal). Set **Root Directory** to the repository root and choose the **FastAPI** framework preset.
2. Keep the checked-in build command. It runs `npm --prefix frontend ci` and then `npm --prefix frontend run build`. [vercel.json](../vercel.json) enables Fluid compute, sets `maxDuration` to 300 seconds for `backend/main.py`, and explicitly includes `data/**` and `frontend/dist/**` in the function bundle.
3. Deploy with Python 3.12. [pyproject.toml](../pyproject.toml) points Vercel to `backend.main:app` and declares the serving dependencies, including `xgboost-cpu`. The local [requirements file](../requirements.txt) also includes development and Streamlit dependencies.

The bundled dataset starts without application secrets or external services. Keep `DEBUG=false` for the public deployment. Set `ENVIRONMENT=production` if you want the health response to report that environment label. The app uses Vercel's `VERCEL=1` system variable to select its temporary data directory. See the [Vercel FastAPI guide](https://vercel.com/docs/frameworks/backend/fastapi).

## Check the deployment

Run these checks against the deployment domain or the equivalent local URL.

| Check | Expected result with the bundled data |
| --- | --- |
| `GET /` | Dashboard HTML and compiled assets. Open the page and verify the overview charts render. |
| `GET /api/health` | HTTP 200, `status: healthy`, `app_name: ShelfSignal`, and `dataset_loaded: true`. |
| `GET /api/dataset/status` | `dataset_available: true` and `total_records: 913000`. |
| `GET /api/docs` | Swagger UI for the deployed OpenAPI schema. |
| `GET /api/forecast?store=1&item=1&model_id=xgboost&horizon=7` | Seven daily predictions, with the first date following the last historical observation. |
| `GET /api/export/abc-xyz-csv?store=1` | A CSV attachment with store-level classifications. |

If the root returns the API placeholder, check that the production build created `frontend/dist/index.html` before the app started. If the API loads but `dataset_loaded` is false, inspect function startup logs and the bundled `data` paths. Health reports both app status and dataset readiness.

## Hosted edits

At runtime the app copies the bundled data into writable temporary storage. Imported sales, regenerated artifacts, price overrides, and forecast caches are scoped to the running instance. Another instance may still use the seed data. To change the starting dataset, replace `data/raw/train.csv`, run `python -m backend.data.processor` locally, and include the regenerated `data/processed` files in the next deployment.

Vercel documents a **4.5 MB default request-body limit**, including multipart overhead. The browser gzips CSVs larger than 4,000,000 bytes when `CompressionStream` is available. The bundled training file went from 17.33 MB to 3.23 MB in a local gzip check, an **81.4% reduction**. The hosted app caps decompressed gzip uploads at **50 MiB**. Use a local service for imports outside the hosted limits. [Vercel Functions limits](https://vercel.com/docs/functions/limitations#request-body-size)

## Local container

```bash
docker build -t shelfsignal .
docker run --rm -p 8000:8000 shelfsignal
```

The multi-stage Docker build uses Node.js 20 for frontend assets and Python 3.11 with Uvicorn to serve port 8000. Edits live in the container filesystem during the run. For file-based persistence, mount a writable directory already seeded with the repository's `data/raw` and `data/processed` files at `/app/data`.

## Other entry points

| Surface | Runtime and files |
| --- | --- |
| Local dashboard and API | Uvicorn with the production build or a separate Vite development server. `build.sh` installs local dependencies, builds React, and checks for the HTML entry point. |
| Streamlit | Run `python -m streamlit run streamlit_app.py`. Streamlit and Plotly call the Python services directly and use the repository's Streamlit settings. |
| GitHub Actions | On pushes and pull requests to `main` or `master`, the workflow installs Python 3.11 and Node.js 20, builds React, and runs pytest. Hosting is configured through the Vercel project. |

See the [local setup](../README.md), [Dockerfile](../Dockerfile), and [GitHub Actions workflow](../.github/workflows/ci.yml).

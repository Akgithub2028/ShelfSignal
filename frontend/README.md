# ShelfSignal frontend

The ShelfSignal workspace uses React 18 and TypeScript. Vite compiles the production assets, Tailwind CSS and PostCSS handle styling, Recharts draws the charts, and Lucide supplies interface icons.

## Develop and build

From this directory, install the locked dependencies and start Vite. Start FastAPI separately on port 8000.

```bash
npm ci
npm run dev
```

Open [the Vite development server](http://localhost:5173). The proxy in `vite.config.ts` forwards `/api` to `http://127.0.0.1:8000`. The fetch client uses same-origin paths in the production workspace.

```bash
npm run build
```

The build runs TypeScript checks and writes the HTML, JavaScript, and CSS to `dist`. FastAPI discovers that directory on startup. To exercise API-backed views with the production build, open the Uvicorn address after the build.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Workspace view selection, shared store and item filters, and dataset status. |
| `src/pages` | Workspace views for analytics, planning, data quality, and model evaluation. |
| `src/components/layout` and `src/components/common` | Desktop navigation, mobile drawer, filters, metric cards, and loading and empty states. |
| `src/services/api.ts` and `src/types/api.ts` | Fetch calls, download URLs, and the corresponding TypeScript contracts. |
| `src/styles/index.css` and `tailwind.config.js` | Workspace design tokens and shared styling. |

Forecasting requests include the calendar and cancel a superseded request when the selection changes. Dataset imports use the browser's gzip stream for eligible large CSVs. See the [project setup](../README.md) and [hosted upload behavior](../docs/DEPLOYMENT.md#hosted-edits).

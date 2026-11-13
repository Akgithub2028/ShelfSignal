# ShelfSignal frontend

Run `npm ci` from this directory to install the locked dependencies. Run `npm run dev` for the Vite development server and start FastAPI on port 8000 so Vite can proxy `/api` requests.

Run `npm run build` to type-check and compile the dashboard into `dist`. FastAPI serves the build locally and on Vercel. For the complete setup, see the [project README](../README.md).

# ShelfSignal backend

From the project root, install `requirements.txt` and run `python -m uvicorn backend.main:app --port 8000`. The API documentation is at `http://localhost:8000/api/docs`. The production React build is served from `frontend/dist` when it exists.

Start with `/api/health` and `/api/dataset/status`. See the [architecture guide](../docs/ARCHITECTURE.md) for module responsibilities and the [deployment guide](../docs/DEPLOYMENT.md) for the Vercel entry point.

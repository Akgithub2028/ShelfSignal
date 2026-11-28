# ShelfSignal notebooks

| Notebook | What it runs |
| --- | --- |
| [Exploratory data analysis](01_exploratory_data_analysis.ipynb) | Reads the cleaned CSV, checks coverage, plots network trends and weekday patterns, and runs seasonal decomposition and an augmented Dickey–Fuller test for Store 1, Item 1. |
| [Model benchmarking](02_forecasting_model_benchmarking.ipynb) | Calls the runtime evaluator for Store 1, Item 1 over the final 30 observations and plots held-out actuals against model predictions. |

## Run locally

With the project Python environment active, install JupyterLab and the plotting dependencies. Start JupyterLab from this directory so the notebooks can resolve the project-relative data paths.

```bash
python -m pip install jupyterlab matplotlib seaborn
cd notebooks
jupyter lab
```

Use the bundled cleaned history or regenerate it with `python -m backend.data.processor` from the project root. The notebooks can run independently. Use the EDA notebook to inspect the data before comparing forecasts.

The [exploratory data report](../reports/eda_summary_report.md) records coverage and demand patterns. The [model report](../reports/model_leaderboard_report.md) extends the notebook's one-series comparison to a 15-series sample and includes the reproduction code.

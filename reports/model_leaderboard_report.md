# ShelfSignal recorded model benchmark

XGBoost achieved **15.34% pooled WAPE** across 15 store–item series on a 30-day holdout. Seasonal naive recorded **36.41%**, a difference of **21.08 percentage points** or **57.9% lower error** using the underlying results. The strongest non-XGBoost candidate, Holt-Winters, recorded **31.42%**, a difference of **16.08 percentage points** or **51.2% lower error**.

## Benchmark setup

| Setting | Value |
| --- | --- |
| Data | Bundled `data/processed/train_clean.csv` |
| Series | All combinations of stores 1, 5, and 10 with items 1, 5, 15, 25, and 50 |
| Training cutoff | December 1, 2017, after 1,796 observations per series. XGBoost uses up to 730 input observations and ARIMA uses up to 365. |
| Holdout | December 2–31, 2017, giving 450 observed daily targets and 19,827 actual units across the 15 series |
| Evaluation | Fit all five models separately for each series. Use the same holdout for every model within a series. |
| Local environment | Linux, Python 3.12.3, pandas 3.1.1, NumPy 2.5.5, scikit-learn 1.9.1, statsmodels 0.15.0, SciPy 1.18.1, and xgboost-cpu 3.4.1 |

## Results across the 15 series

| Rank | Model | Pooled WAPE | Series ranked first |
| --- | --- | --- | --- |
| 1 | XGBoost with lagged features | 15.34% | 15 of 15 |
| 2 | Holt-Winters exponential smoothing | 31.42% | 0 of 15 |
| 3 | ARIMA (1, 1, 1) | 32.24% | 0 of 15 |
| 4 | 14-day moving average | 33.65% | 0 of 15 |
| 5 | Seasonal naive | 36.41% | 0 of 15 |

Pooled WAPE weights each series' reported WAPE by its actual holdout volume. The inputs are rounded to two decimals by the evaluator, so pooled values and differences are approximate. The selection covers 15 of the 500 bundled series at one cutoff. Accuracy and model rankings can vary with item mix, volume, season, and horizon. These figures describe retrospective forecast error.

## Detailed results for Store 1, Item 1

| Rank | Model | WAPE | MAE | RMSE | MAPE | R² |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | XGBoost with lagged features | 21.50% | 3.68 | 4.87 | 28.10% | 0.2128 |
| 2 | Holt-Winters exponential smoothing | 34.36% | 5.89 | 6.90 | 48.49% | −0.5758 |
| 3 | Seasonal naive | 35.60% | 6.10 | 7.51 | 43.15% | −0.8698 |
| 4 | ARIMA (1, 1, 1) | 36.33% | 6.23 | 7.36 | 52.04% | −0.7963 |
| 5 | 14-day moving average | 41.80% | 7.16 | 8.25 | 59.24% | −1.2541 |

For this series, XGBoost reduced WAPE by 14.10 percentage points versus seasonal naive, a 39.6% relative reduction. MAE and RMSE are in units per daily observation.

## Reproduce

Run from the project root with the Python dependencies installed. The script uses the same validation function as the API leaderboard.

```python
from collections import Counter, defaultdict
from itertools import product

from backend.data.loader import get_data_loader
from backend.forecasting.validation import perform_walk_forward_validation

loader = get_data_loader()
total_actual = 0.0
weighted_wape = defaultdict(float)
wins = Counter()

for store, item in product((1, 5, 10), (1, 5, 15, 25, 50)):
    history = loader.get_data(store=store, item=item)
    result = perform_walk_forward_validation(history, test_horizon=30)
    leaderboard = result["leaderboard"]
    assert len(leaderboard) == 5, (store, item, leaderboard)
    actual = sum(point["actual"] for point in result["comparison_points"])
    total_actual += actual
    wins[result["best_model"]] += 1
    for row in leaderboard:
        weighted_wape[row["model"]] += row["wape"] * actual
    if (store, item) == (1, 1):
        print(result["evaluation_window"], leaderboard)

for model in sorted(weighted_wape, key=weighted_wape.get):
    print(model, f"{weighted_wape[model] / total_actual:.2f}%", wins[model])
```

Use the [evaluation guide](../docs/MODEL_EVALUATION.md) for the metric definitions and API command. [The monthly baseline CSV](baseline_forecast.csv) belongs to the separate network-level monthly experiment under `src/forecasting/baseline.py`.

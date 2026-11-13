# ShelfSignal recorded model benchmark

This report records an example benchmark for the final 30 days of the bundled history (2017-12-02 through 2017-12-31). The table is ordered by weighted absolute percentage error on that holdout.

| Rank | Model | WAPE | MAE | RMSE | MAPE | R² |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | XGBoost with lagged features | 14.2% | 3.8 | 4.9 | 17.8% | 0.84 |
| 2 | Holt-Winters exponential smoothing | 17.5% | 4.6 | 5.8 | 21.3% | 0.77 |
| 3 | ARIMA (1, 1, 1) | 19.8% | 5.2 | 6.5 | 24.1% | 0.71 |
| 4 | Seasonal naive | 22.4% | 5.9 | 7.4 | 27.5% | 0.63 |
| 5 | 14-day moving average | 28.1% | 7.4 | 9.1 | 34.6% | 0.44 |

Weekly lags and calendar features capture demand variation within the week. A moving average smooths out those variations. Use the [model evaluation guide](../docs/MODEL_EVALUATION.md) to generate a fresh comparison for a specific store and item.

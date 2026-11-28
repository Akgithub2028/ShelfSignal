# ShelfSignal forecasting methodology

ShelfSignal forecasts one store–item series at a time. The forecast service orders daily sales chronologically, fits on the available history, and starts the prediction horizon the day after the last observation. The main REST forecast and leaderboard accept horizons from 7 to 90 days. The Forecasting Lab offers 7, 30, and 90 days.

| Model | API model ID | How it forecasts |
| --- | --- | --- |
| Seasonal naive | `naive` | Repeats the most recent seven observations as a weekly baseline. |
| Moving average | `moving_average` | Projects the mean of the latest 14 observations as a constant. |
| Holt-Winters | `exponential_smoothing` | Uses statsmodels to fit additive trend and seven-day seasonality. |
| ARIMA | `arima` | Fits statsmodels ARIMA `(1, 1, 1)` on up to 365 observations. If fitting fails, it tries AR(1) and can fall back to repeating the last observation. |
| XGBoost | `xgboost` | Fits a tree regressor on lagged sales, rolling statistics, and calendar features. |

## XGBoost features and recursive prediction

- **Calendar** includes day of week, day of month, month, and a weekend indicator.
- **Lags** use sales 7, 14, 21, and 28 observations earlier.
- **Rolling statistics** use 7-, 14-, and 30-observation means and a seven-observation standard deviation. Shifting sales by one row before calculating these statistics keeps the target out of its own features.

The regressor uses 100 trees, maximum depth 4, learning rate 0.05, seed 42, and one worker thread. The fit uses up to the latest 730 input observations. After dropping the 28 lag warm-up rows, a full window yields 702 feature rows. At inference, the service appends each new prediction to the working history before predicting the next day. Recursive steps can therefore propagate early forecast errors. Consecutive daily input is important because the lags shift by observation.

## Forecast output

The service returns up to 90 recent actuals, daily predictions and bounds, projected units, and estimated INR revenue, cost, and gross profit. Forecast value uses the currently configured unit price and cost. The response can include a daily calendar with demand-intensity flags and projected stock depletion derived from the same forecast.

For XGBoost, the interval margin uses 1.96 times the in-sample residual standard deviation, scaled upward over the horizon. The baseline and smoothing models use model-specific error estimates, and ARIMA uses its fitted interval when available. Treat the bands as uncertainty guides. The bundled evaluation measures point forecast error and has no interval coverage result.

## Evaluation

The forecast service calculates recent metrics with a separate fit before its trailing holdout. Model Performance runs a five-model comparison on the user-selected holdout and ranks by WAPE, then MAE. Use the [model evaluation guide](MODEL_EVALUATION.md) for the differences between these paths and the [benchmark report](../reports/model_leaderboard_report.md) for measured results.

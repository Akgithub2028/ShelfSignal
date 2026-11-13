# ShelfSignal forecasting methodology

Forecasts are built for one historical store–item series. The service exposes five model families and produces a point forecast with lower and upper bounds.

| Model | How it forecasts |
| --- | --- |
| Seasonal naive | Repeats the last observed seven-day sales pattern. |
| Moving average | Uses the mean of the latest 14 daily observations. |
| Holt-Winters | Fits an additive trend and seven-day seasonality. |
| ARIMA | Fits an autoregressive integrated moving-average model with order `(1, 1, 1)`. |
| XGBoost | Fits a gradient-boosted regressor using calendar fields, lags of 7, 14, 21, and 28 days, trailing averages, and trailing volatility. |

XGBoost derives rolling inputs from sales shifted by one day. It fits up to the latest 730 observations in the training window. During multi-day prediction it adds one predicted day at a time to the working history, so each later step can compute its features without observing future sales. Its forecast bands are estimated from training residuals and widen over the horizon.

## Evaluation

The model leaderboard withholds the most recent observations for the selected horizon. It fits candidates on the preceding dates, compares predictions with the withheld actuals, and ranks by WAPE, then MAE. See [model evaluation](MODEL_EVALUATION.md) for metric definitions and the [benchmark report](../reports/model_leaderboard_report.md) for recorded results.

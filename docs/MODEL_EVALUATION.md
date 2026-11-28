# ShelfSignal model evaluation

ShelfSignal evaluates forecasts in chronological order. Training observations precede the evaluation dates, and the model predicts the entire holdout from the training cutoff. The function `perform_walk_forward_validation` implements a single terminal holdout per run.

## Evaluation paths

| Surface | Evaluation window and output |
| --- | --- |
| Model Performance and `/api/models/performance` | Holds out the final `H` observations for a requested `H` of 7–90. Requires at least `H + 60` rows. Fits five candidates on the earlier rows and returns the leaderboard and actual-versus-predicted points. |
| Demand Forecasting Lab and `/api/forecast` | Uses a separate fit with a holdout of the smaller of 30 observations or one quarter of the series. The requested future horizon controls the production forecast length. |
| `cli.py benchmark` | Runs the forecast-service comparison for all five models and sorts by WAPE. Displays tracking signal and model timing as well as accuracy. |

Model Performance ranks successful runs by WAPE, then MAE. In the current implementation, the residual array returned as `best_model_residuals` uses XGBoost when its predictions are available. Use the leaderboard and each model's actual-versus-predicted curve to identify the winning model and inspect its errors.

## Metrics

Let `a` be actual units, `f` forecast units, and `e = a − f` for a holdout observation. The evaluator clips negative predictions before scoring.

| Metric | Definition and interpretation |
| --- | --- |
| MAE | Mean absolute error in units. |
| RMSE | Square root of the mean squared error in units. Large errors have greater weight. |
| WAPE | `100 × sum(abs(e)) / sum(a)`. The implementation reports zero when the total actual volume is zero. Use MAE to assess error in that case. |
| MAPE | `100 × mean(abs(e / a))`. A zero actual uses a denominator of `0.00001`, so even small misses at zero volume can dominate the metric. |
| R² | Fraction of holdout variance explained relative to the holdout mean. A negative value indicates larger squared error than the mean baseline. Constant holdouts return zero. |
| Tracking signal | `sum(e) / MAE`. A score of +4 or higher flags under-forecasting, and −4 or lower flags over-forecasting. Perfect forecasts return zero. |

## Run a comparison

```bash
curl -fsS 'http://localhost:8000/api/models/performance?store=1&item=1&horizon=30'
python cli.py benchmark --store 1 --item 1
```

A WAPE reduction can be expressed in **percentage points** by subtraction, or as a **relative reduction** by dividing that difference by the baseline WAPE. Pooled WAPE weights each series by its observed volume. Examine per-series performance when smaller-volume SKUs matter to the decision. The [benchmark report](../reports/model_leaderboard_report.md) records the dataset, dependency versions, sample, and reproduction commands.

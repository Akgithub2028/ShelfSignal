# ShelfSignal model evaluation

Given a horizon of `H` days, ShelfSignal sorts the selected store–item series by date, holds out the final `H` observations, and fits each candidate using the earlier observations. The final leaderboard sorts successful runs by weighted absolute percentage error (WAPE), then mean absolute error (MAE).

| Metric | Definition |
| --- | --- |
| MAE | Mean absolute prediction error in units sold. |
| RMSE | Square root of the mean squared error. Larger errors receive more weight. |
| WAPE | Sum of absolute errors divided by total observed units, expressed as a percentage. The implementation returns zero when total observed units are zero. |
| MAPE | Mean absolute percentage error. The implementation uses a small epsilon for an observation of zero units. |
| R² | Coefficient of determination on the evaluation window. The implementation reports zero for a constant series. |
| Tracking signal | Sum of signed residuals divided by MAE. Values at or beyond ±4 flag directional bias. |

To generate a comparison for the bundled dataset, open Model Performance, or use the following command.

```bash
python cli.py benchmark --store 1 --item 1
```

Rankings vary by store, item, and horizon. The [recorded 30-day benchmark](../reports/model_leaderboard_report.md) is one example.

# ShelfSignal data dictionary

The training dataset contains one daily observation per store and item for 1,826 days. The full grid has 10 stores × 50 items × 1,826 days, yielding 913,000 rows from January 1, 2013 through December 31, 2017. [Kaggle Store Item Demand Forecasting Challenge](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data)

## Historical sales schema

| Column | Meaning | Bundled values |
| --- | --- | --- |
| `date` | Calendar date of the observation. Use ISO `YYYY-MM-DD` for imports. | 2013-01-01 through 2017-12-31 |
| `store` | Anonymized numeric store ID. | 1–10 |
| `item` | Anonymized numeric item ID. Joins to `P001`–`P050` in the bundled catalog. | 1–50 |
| `sales` | Units sold per store, item, and day. | 0–231, mean 52.25, median 47 |

The natural key is `date`, `store`, `item`. The bundled history has zero missing cells, zero duplicate keys, and one zero-sales observation. Use one non-negative sales total per key when preparing a replacement file.

## Artifacts

| Path | Grain and contents |
| --- | --- |
| `data/raw/train.csv` | Daily history used for processing. |
| `data/raw/test.csv` | 45,000 competition test rows with an `id`, a future date, and store and item IDs. |
| `data/raw/sample_submission.csv` | 45,000 template rows with `id` and `sales` columns. |
| `data/processed/train_clean.csv` | 913,000 cleaned observations sorted by store, item, and date in the bundled dataset. |
| `data/processed/monthly_sales.csv` | 30,000 store–item–month totals. `date` is the first day of each month. |
| `data/processed/daily_total_sales.csv` | 1,826 rows with the network-wide `total_sales`, per-observation `avg_sales`, and `records` count by date. |
| `data/processed/dataset_metadata.json` | Processed row count, ID coverage, date range, unit totals, and artifact names. |
| `data/processed/data_quality_report.json` | Validation results for the source file, including missing cells, exact duplicate rows, and sales distribution. |
| `data/processed/configured_prices.json` | Saved price overrides in INR keyed by catalog product ID. |

Training and evaluation read the historical data. Dashboard holdout scores use the end of the training history where actual units are available. The competition test rows and submission template are reference files. See [data provenance](DATA_INTEGRITY.md) for the financial and inventory inputs.

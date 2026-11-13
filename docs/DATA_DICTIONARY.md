# ShelfSignal data dictionary

The [Kaggle Store Item Demand Forecasting Challenge](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data) supplies the sample data. Its training file has one daily row per store and item for 1,826 days, giving 913,000 observations from 2013-01-01 through 2017-12-31.

| Column | Meaning | Range in the bundled training data |
| --- | --- | --- |
| `date` | Calendar date of the observation | 2013-01-01 through 2017-12-31 |
| `store` | Anonymized numeric store ID | 1–10 |
| `item` | Anonymized numeric item ID | 1–50 |
| `sales` | Recorded units sold on that date | 0–231, mean 52.25 |

The training file has zero missing cells, zero duplicate rows, and one zero-sales observation. The historical series cover every date in the range.

## Files

| Path | Contents |
| --- | --- |
| `data/raw/train.csv` | Source history used by the application. |
| `data/raw/test.csv` and `data/raw/sample_submission.csv` | Competition test features and example submission format. |
| `data/processed/train_clean.csv` | Cleaned daily data ordered by store, item, and date. |
| `data/processed/monthly_sales.csv` | Monthly unit totals for each store and item. |
| `data/processed/daily_total_sales.csv` | Daily totals, average sales, and observation counts for the full benchmark. |
| `data/processed/dataset_metadata.json` and `data/processed/data_quality_report.json` | Dataset summary and validation results. |
| `data/processed/configured_prices.json` | Editable demonstration prices for the local catalog. |

See [data provenance](DATA_INTEGRITY.md) for the meanings of the catalog and financial figures.

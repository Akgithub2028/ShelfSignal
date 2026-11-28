# ShelfSignal raw data

These files come from the Kaggle Store Item Demand Forecasting Challenge. [Dataset source](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data)

| File | Rows | Use |
| --- | --- | --- |
| `train.csv` | 913,000 | Historical `date`, `store`, `item`, and unit `sales`. This file seeds the workspace. |
| `test.csv` | 45,000 | Competition `id`, `date`, `store`, and `item` for January through March 2018. |
| `sample_submission.csv` | 45,000 | Competition output template with `id` and `sales` columns. |

The application benchmarks against the end of `train.csv`, where actual sales are available. To regenerate the runtime artifacts after changing the seed history, run the following command from the repository root with Python dependencies installed.

```bash
python -m backend.data.processor
```

The processor writes the normalized daily history, monthly totals, network daily totals, metadata, and quality report to `data/processed/`. A running server loads a replacement dataset through Dataset Management or on restart after local regeneration. See the [data dictionary](../../docs/DATA_DICTIONARY.md), [import contract](../../docs/DATA_INTEGRITY.md#csv-imports), and [data attribution](../../LICENSE).

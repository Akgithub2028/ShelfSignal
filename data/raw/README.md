# ShelfSignal raw data

The bundled files come from the [Kaggle Store Item Demand Forecasting Challenge](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data).

- `train.csv` contains historical unit sales by date, store, and item.
- `test.csv` contains the competition's future store–item dates.
- `sample_submission.csv` shows the expected competition output format.

Run `python -m backend.data.processor` from the project root to regenerate the processed dataset. See the [data dictionary](../../docs/DATA_DICTIONARY.md) and [data attribution](../../LICENSE).

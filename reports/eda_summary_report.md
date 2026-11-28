# ShelfSignal exploratory data report

The bundled history contains **913,000 daily observations** and **47,704,512 units sold** across 10 anonymized stores and 50 items. Each of the 500 store–item series has all 1,826 dates from January 2013 through December 2017.

| Measure | Result |
| --- | --- |
| Data quality | Zero missing cells, zero duplicate keys, and one zero-sales observation. |
| Daily store–item distribution | Mean 52.25, median 47, interquartile range 30–70, and maximum 231 units. |
| Network demand | 26,125.14 units per day on average across all stores and items. |
| Highest-volume stores | Store 2 with 6,120,128 units and Store 8 with 5,856,169 units. |
| Lowest-volume store | Store 7 with 3,320,009 units. |
| Highest-volume items | Item 15 with 1,607,442 units and Item 28 with 1,604,713 units. |
| Lowest-volume item | Item 5 with 335,230 units. |

## Trend and seasonality

| Calendar year | Total units | Mean daily units per store–item |
| --- | --- | --- |
| 2013 | 7,941,243 | 43.51 |
| 2014 | 9,135,482 | 50.06 |
| 2015 | 9,536,887 | 52.26 |
| 2016 | 10,357,160 | 56.60 |
| 2017 | 10,733,740 | 58.82 |

Mean daily sales per store–item were about **35.2% higher in 2017 than in 2013**. Sundays averaged 62.14 units per store–item and Mondays averaged 41.43, a difference of about 50.0%. Pooled by calendar month, July averaged 67.00 units per observation and January averaged 35.52. This variation motivates testing weekly lags, month features, and seasonal baselines.

Calculate the figures by grouping the historical sales by year, weekday, and month of year. Store and item rankings sum units across the full observation window. The [EDA notebook](../notebooks/01_exploratory_data_analysis.ipynb) reproduces the quality checks, weekly profile, and trend plots. The [data dictionary](../docs/DATA_DICTIONARY.md) describes the schema and the [forecast benchmark](model_leaderboard_report.md) measures holdout performance.

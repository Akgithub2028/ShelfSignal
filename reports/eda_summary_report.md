# ShelfSignal exploratory data report

The bundled training set contains 913,000 daily observations from 2013-01-01 through 2017-12-31, spanning 10 anonymized stores and 50 items. The four training columns contain no missing cells, and the file has no duplicate rows.

| Measure | Result |
| --- | --- |
| Total units sold | 47,704,512 |
| Highest-volume stores | Store 2 with 6,120,128 units and Store 8 with 5,856,169 units |
| Lowest-volume store | Store 7 with 3,320,009 units |
| Highest-volume items | Item 15 with 1,607,442 units and Item 28 with 1,604,713 units |
| Lowest-volume item | Item 5 with 335,230 units |

Average sales were highest on Sundays (62.14 units per store–item observation) and lowest on Mondays (41.43 units). Grouped by calendar month, July averaged 67.00 units per observation and January averaged 35.52 units.

See the [data dictionary](../docs/DATA_DICTIONARY.md) for source and schema details.

# ShelfSignal data provenance

The historical observations come from the Kaggle Store Item Demand Forecasting Challenge. The source identifies stores and items by numeric ID and records daily units sold. [Dataset source](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data)

## Indian retail context

| Displayed information | Source and interpretation |
| --- | --- |
| Unit sales, rankings, and history | Observed sales from the active history. The initial dataset contains 47,704,512 units. |
| Product and location profiles | Illustrative catalog and city mappings. Stores 1–10 map to Hyderabad, Bengaluru, Mumbai, Delhi, Pune, Chennai, Kolkata, Ahmedabad, Jaipur, and Patna. |
| Catalog coverage | Products `P001`–`P050` map to bundled histories. Products `P051`–`P100` are catalog-only entries. |
| Prices, costs, and margin | Configured INR unit economics. Price overrides change estimated financial results. |
| Stock on hand, service level, lead time | Planning assumptions and overrides. Default stock is derived from observed or forecast demand, depending on the view. |

A product's estimated revenue multiplies its units by its configured price. The Executive Overview KPI uses the mean prices and costs of the 50 history-backed products for its approximation, including on filtered views. Product-level ranking and forecast values use the corresponding SKU's price. Financial estimates derived at those different grains can differ.

## CSV imports

Dataset Management accepts a replacement training CSV. Send `.csv` or `.csv.gz` as the `file` field of a multipart request to `POST /api/dataset/upload`.

1. The validator checks for the four required columns, parseable dates, numeric identifiers, and numeric, non-negative sales. Its report separately counts missing cells and exact duplicate rows.
2. The processor normalizes types, keeps the first row for each duplicate store–item–date key, and sorts the clean history. It stages daily and monthly summaries, metadata, and the source-file quality report.
3. Successful processing publishes the new files and reloads the in-memory dataset. The forecast cache keys then use the new dataset revision.

Use integer IDs within the dashboard and forecasting ranges of stores **1–10** and items **1–50**. Provide one observation per calendar day for each series you plan to forecast. The import validator checks the input schema and values. Consumers depend on supported IDs and daily cadence, and the processor leaves calendar gaps as provided. See the [data dictionary](DATA_DICTIONARY.md) and [hosted storage behavior](DEPLOYMENT.md#hosted-edits).

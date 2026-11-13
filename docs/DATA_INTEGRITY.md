# ShelfSignal data provenance

Historical unit sales come from the [Kaggle competition dataset](https://www.kaggle.com/competitions/demand-forecasting-kernels-only/data). The source identifies stores and items with numeric IDs. ShelfSignal validates the CSV, sorts the parsed dates, removes duplicate store–item–date keys, and computes aggregate views from those observations.

## Indian retail context

The app maps the ten anonymized stores to illustrative hubs in Hyderabad, Bengaluru, Mumbai, Delhi, Pune, Chennai, Kolkata, Ahmedabad, Jaipur, and Patna. Products `P001` through `P050` map to the 50 historical item IDs. Products `P051` through `P100` are catalog entries without historical series.

Product names, cities, configured prices, and unit costs provide demonstration context. Revenue and gross profit use these assumptions in INR. For an individual product, estimated revenue is observed units multiplied by its configured unit price. The overview uses average configured prices and costs for its aggregate estimates.

## CSV imports

The Dataset page accepts a historical training CSV with `date`, `store`, `item`, and `sales` columns. The validator checks parseable dates, numeric identifiers, and non-negative sales. A successful import rebuilds the cached daily and monthly summaries. See the [deployment guide](DEPLOYMENT.md#hosted-edits) for hosted storage behavior.

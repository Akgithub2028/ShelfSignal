# ShelfSignal project walkthrough

Retail planners need to estimate future demand and decide when to reorder. ShelfSignal brings those steps together. It measures historical demand by store and item, compares forecasts on a chronological holdout, and applies planning assumptions to calculate reorder points and stockout risk.

## Walk through one product

1. Start at Executive Overview and filter to a store and item. Check the sales trend and the dataset date range.
2. Open Demand Forecasting Lab, choose a horizon, and generate a forecast. In Model Performance, compare the models' actual-versus-predicted curves and holdout errors.
3. In Inventory Intelligence, review the forecast-based planning estimates and ABC–XYZ segments. Download a purchase-order CSV or adjust the assumptions in What-If Simulation.
4. Open Dataset and Product Catalog to see which inputs come from historical unit sales and which are configurable demonstration values.

For details behind the results, see the [forecasting methodology](FORECASTING_METHODOLOGY.md), [inventory methodology](INVENTORY_METHODOLOGY.md), and [data provenance](DATA_INTEGRITY.md).

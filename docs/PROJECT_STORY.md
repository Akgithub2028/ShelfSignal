# ShelfSignal project walkthrough

A weekly retail planning review begins with three decisions. Which store and SKU need attention, how much demand should the planner expect, and when should the next replenishment order be reviewed? ShelfSignal links those decisions to historical demand, model evaluation, and explicit assumptions.

## Walk through one product

1. Open Executive Overview and select Store 1 and Item 1. Compare the sales trend with the network view, then open Time-Series Explorer or Demand Heatmap to inspect the recurring demand pattern.
2. In Model Performance, use a 30-day holdout. For this series, the recorded run returned 21.50% WAPE for XGBoost and 35.60% for seasonal naive. Review the actual-versus-predicted curves and the errors in units before choosing which forecast to use. [Recorded model benchmark](../reports/model_leaderboard_report.md)
3. Open Demand Forecasting Lab, select the model and horizon, and review the daily calendar and projected stock depletion. With the bundled history, future forecasts start January 1, 2018. Export the daily forecast CSV for the planning review.
4. In Inventory Intelligence, review the order quantity, safety stock, and risk status under the selected lead time and service level. Use the ABC–XYZ matrix to see which SKUs drive value and how variable their demand has been. Export the replenishment or segmentation CSV.
5. In What-If Simulation, change lead time or demand while holding the other inputs steady. The worked inventory example shows how increasing lead time from seven to 14 days moves the reorder point from 166.1 to 316.9 units. Use Dataset Management and Catalog & Pricing to verify which inputs come from sales and which are configurable. [Inventory methodology](INVENTORY_METHODOLOGY.md)
6. Download the executive brief from the workspace header. The report brings together sales volume, product opportunities, risk flags, and statistical anomalies for review.

## How the workflow fits together

Historical sales establish the demand pattern. Chronological evaluation gives the planner a baseline for comparing models. The forecast calendar estimates depletion from one model's daily predictions, while inventory recommendations use recent observed demand and configured supplier assumptions. Imports replace the active history, and edits to product prices flow through to estimates and value-based segmentation.

See the [live workspace](https://shelsignal.vercel.app), [forecasting methodology](FORECASTING_METHODOLOGY.md), and [data provenance](DATA_INTEGRITY.md).

# ShelfSignal inventory methodology

Inventory planning combines estimated daily demand and variability with current stock, supplier lead time, a target service level, and a review period. The historical CSV provides unit sales. Inventory levels and supplier terms come from planning assumptions or user inputs.

## Replenishment calculations

Let μ be mean daily demand, σ its standard deviation, L the lead time in days, R the review period, S the stock on hand, and Z the normal quantile for the target service level.

| Output | Calculation |
| --- | --- |
| Lead-time demand | μ × L |
| Safety stock | Z × σ × √L |
| Reorder point | Lead-time demand + safety stock |
| Days of inventory remaining | S ÷ μ for positive demand |
| Suggested order quantity | When S reaches or falls below the reorder point, order enough to cover lead time, safety stock, and μ × R. Otherwise the suggested quantity is zero. |

The default target service level is 95% (Z = 1.645), and the default review period is 30 days. Days of inventory below lead time indicate critical stockout risk. Inventory at or below the reorder point triggers a replenishment recommendation. Coverage above lead time plus two review periods flags excess inventory. The remaining cases are healthy.

## ABC–XYZ segmentation

ABC tiers rank products by cumulative estimated sales value using configured unit prices. XYZ tiers use the coefficient of variation of daily demand. The dashboard combines the two axes into a matrix with planning recommendations for each segment. The classifications and suggested order quantities are available as CSV exports.

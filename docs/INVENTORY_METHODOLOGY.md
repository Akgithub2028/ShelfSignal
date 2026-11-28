# ShelfSignal inventory methodology

ShelfSignal offers three views of replenishment. Inventory Intelligence uses the latest 90 observations per SKU to estimate daily demand and variability. The Forecasting Lab calendar subtracts each day's predicted demand from starting stock and reports the first projected depletion date. The What-If Simulation recalculates planning inputs in the browser so planners can see how demand, lead time, service level, stock, and price affect their scenario.

## Replenishment calculations

Let μ be mean daily demand, σ its standard deviation, L the supplier lead time in days, R the review period, S stock on hand, and Z the selected service-level factor.

| Output | Calculation |
| --- | --- |
| Lead-time demand | μ × L |
| Safety stock | Z × σ × √L |
| Reorder point (ROP) | Lead-time demand + safety stock |
| Days of supply | S ÷ μ for positive demand. The service returns 999 for zero demand. |
| Suggested order quantity | At or below ROP, order the positive difference between the order-up-to level (lead-time demand + safety stock + μ × R) and stock on hand. Above ROP, the result is zero. |
| Economic order quantity (EOQ) | √(2 × annualized demand × order setup cost ÷ annual holding cost). The estimate uses ₹500 per order and 20% of unit cost for annual holding with a ₹1 floor. |

Defaults are a seven-day lead time, a 95% service target (Z = 1.645), and a 30-day review period. The configured service levels are 85%, 90%, 95%, 98%, and 99%. A standard deviation scaled by √L assumes a fixed lead time and independent daily demand variability. The service target is a planning input.

The stock default uses a deterministic 5–29 days of estimated demand by item ID. Critical stockout risk triggers when days of supply fall below lead time. The other states are reorder required at or below ROP, excess inventory above lead time plus twice the review period, and healthy otherwise. Estimated revenue at risk multiplies days of exposure by mean demand and configured unit price.

The browser simulator uses a different quantity for its scenario, the shortfall to the reorder point. The inventory export uses the order-up-to policy and includes lead-time and review-period demand. CSV output supports review and downstream purchasing workflows.

## Lead-time sensitivity

For an example with 150 units in stock, mean demand of 20 units per day, a daily standard deviation of 6 units, and a 95% service target, changing lead time produces these results.

| Lead time | Lead-time demand | Safety stock | Reorder point | Suggested order | Status |
| --- | --- | --- | --- | --- | --- |
| 7 days | 140 | 26.1 | 166.1 | 616.1 | Reorder required |
| 14 days | 280 | 36.9 | 316.9 | 766.9 | Critical stockout risk |

Days of supply remain 7.5 in both cases. The longer lead time raises the reorder point by 150.8 units. Figures come from the calculation service before the inventory endpoint converts suggested orders to integer units.

## ABC–XYZ segmentation

ABC sorts SKUs by historical units multiplied by the current configured price. Items fall into A through 80% of cumulative estimated sales value, B through 95%, and C above 95%, with the highest-value item always in A. XYZ uses the coefficient of variation of daily sales, σ ÷ μ. X is at or below 0.35, Y is above 0.35 through 0.55, and Z is above 0.55.

The 3 × 3 matrix shows SKU counts, estimated value shares, and planning guidance. A store-specific view uses store-level history. The network view aggregates sales across stores by item and day before calculating variability. In the bundled Store 1 example with default prices, **21 of 50 SKUs** account for **79.8% of estimated sales value** in class A. The ABC–XYZ CSV includes the item-level classifications behind those totals.

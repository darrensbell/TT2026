# TECHNICAL GLOSSARY: Mathematics, Logic & Patterns

This document provides a line-by-line audit of the formulas and logic used across the TheatreTRACK platform.

---

## 1. Data Ingestion & Normalization

### Average Ticket Price (ATP)

Calculated during initial row transformation.

- **Formula:** `sold_gross_value / sold_tickets`
- **Constraint:** If `sold_tickets` is 0, ATP is 0.

### Show Time Bucketing

Derived from the `performance_start_time` string.

- **Morning:** `Hour < 13` (Before 1:00 PM)
- **Matinee:** `Hour >= 13 AND Hour <= 16` (1:00 PM to 4:59 PM)
- **Evening:** `Hour > 16 AND Hour < 24` (5:00 PM onwards)

### Deterministic Transaction ID (Deduplication)

Used to prevent duplicate imports of the same sale across multiple CSV uploads.

- **Algorithm:** SHA-256 Hash
- **Input String:** `event_name | trans_timestamp | perf_timestamp | tickets | value | channel | price_band | occurrence_index`

---

## 2. Commercial Analytics

### Portfolio Occupancy (Utilization)

- **Formula:** `(SUM(total_tickets_sold) / SUM(venue_total_capacity)) * 100`
- **Logic:** Aggregated across all active productions in the current filter.

### Revenue Opportunity (Lost Revenue)

Estimates the value of empty seats at current trading rates.

- **Formula:** `(Total Venue Capacity - Total Sold) * Current Mean ATP`
- **Usage:** Identifying shows with high demand but low yield efficiency.

### Pareto Concentration (80/20 Rule)

- **Logic:** Events are sorted by gross revenue. The system identifies the percentage of shows required to reach 80% of the portfolio total.
- **Calculation:** `(Count of top shows producing 80% revenue / Total active shows) * 100`

---

## 3. Pacing & Momentum

### Sales Velocity Score

Measures current trading force against recent history.

- **Formula:** `(Today's Admissions / MEAN(Admissions over prior 30 days)) * 100`
- **Interpretation:** 100% is "on pace". > 120% is "Heating Up".

### WoW Movement (Like-for-Like)

Used in the Daily Ledger PDF.

- **Formula:** `Current Date Value - (Date - 7 Days) Value`
- **Logic:** Strictly compares the same day of the week to remove weekend/weekday bias.

### Date Snapping (Chart Milestones)

Logic for aligning T-minus markers on non-linear time axes.

- **Formula:** `MIN(ABS(DataPointDate - MilestoneTargetDate))`
- **Result:** Marker snaps to the closest chronological coordinate that contains data.

---

## 4. corTEX AI: The 30 Neural Pathways

### Temporal Patterns (TEMP)

1. **Friday Factor:** `(Avg Friday Revenue / Avg Daily Revenue)`
2. **Matinee Decay:** `1 - (Avg Matinee Revenue / Avg Evening Revenue)`
3. **Launch Pulse:** `% of total revenue secured in Lead Time > 90 days`
4. **48-Hour Cliff:** `% of revenue secured in Lead Time < 2 days`
5. **Seasonality:** 12-point array of `SUM(Revenue)` grouped by month index.
6. **Time Preference:** Mode of `show_time` (The most frequent start time).

### Revenue Patterns (REV)

7. **Price Elasticity:** Correlation coefficient between `Daily ATP` and `Daily Volume`.
8. **Premium Saturation:** Mean Lead Time for transactions where `Price Band ~ "Premium"`.
9. **Discount Dependency:** `(Count(ATP < 0.75 * Global Mean) / Total Count)`
10. **Channel Power:** Rank of `MEAN(ATP)` grouped by `channel_name`.
11. **Unsold Value:** Projected value of remaining inventory at `Learned ATP`.
12. **Efficiency Score:** ATP Consistency (Low variance = High score).

### Lifecycle Patterns (LIFE)

13. **Curve Shape:** `Front-Loaded` (Early heavy) vs `Back-Loaded` (Late heavy).
14. **Stall Threshold:** Daily revenue floor required to maintain momentum.
15. **Mid-Run Sag:** Revenue drop-off detected at `Week 4-6`.
16. **Long-Tail Viability:** Count of weeks where `Occupancy > 30%`.
17. **On-Sale Velocity:** Volume spike intensity in the first 48 hours of on-sale.
18. **Closing Rush (FOMO):** Multiplier applied to the final 7 days of a run.

### Audience & Strategy (AUD/STR)

19. **Solo Traveller Index:** `% of transactions where sold_tickets == 1`.
20. **Group Trigger:** Minimum Lead Time for transactions where `sold_tickets >= 6`.
21. **Orphan Risk:** Statistical likelihood of single seats remaining unsold.
22. **Social Proof Tipping Point:** Occupancy % at which velocity naturally accelerates.
23. **Lead Time Drift:** Year-on-year delta in average booking lead time.
24. **Return Rate Proxy:** Frequency of repeated customer identifiers.
25. **Target Risk:** Probability of missing budget based on current pace.
26. **Dynamic Target:** Recommended % adjustment to budget for realism.
27. **Ideal Curve:** Historical median trajectory for this specific Genre.
28. **Anomaly Detection:** Flagging rows where `Value > (Mean * 3)`.
29. **Confidence Level:** Data density score (Rows / Days).
30. **Golden Ratio:** `% Sold required by T-30 to ensure 95% sell-out`.

---

## 5. Predictive Modeling (Simulations)

### Expert Model Weighting

Individual day weights are modified by a chain of multipliers:

- **Base:** 1.0
- **On-Sale:** 100.0 (Day 0-2)
- **The Rise (T-60 to T-30):** Linearly scales from 2.0 to 12.0
- **Pay Day:** 1.6x (Last Friday of month)
- **Holiday Lull:** 0.15x (Dec 24 - Jan 1)
- **Closed Dates:** 0.0 (Dec 25, Jan 1, Easter Sunday)
- **Cortex Adjustments:** `1 + (Verified Impact Sum / 100)`

### Gaussian Weight Smoothing

Prevents "jagged" forecasts by averaging weights across a 5-day window.

- **Kernel:** `[0.1, 0.2, 0.4, 0.2, 0.1]`
- **Calculation:** `SUM(Weight[n+offset] * Kernel[offset])`

### Monte Carlo: Social Proof Braking

Simulates the "Hard Sell" of final tickets.

- **Trigger:** Occupancy > 90%
- **Formula:** `Prediction * MAX(0, (1 - CurrentOccupancy) * 10)`
- **Logic:** Revenue potential decays exponentially as the auditorium fills, representing the difficulty of selling isolated single seats.

### Monte Carlo: Market Sentiment Drift

- **Logic:** Applies a global multiplier to all 10,000 iterations to simulate "Bull" or "Bear" market conditions.
- **Range:** `[0.5x to 1.5x]` derived from a Normal Distribution (z-score).

---

## 6. UI Formatting Logic

### The "£100 Rule"

- **Logic:** `IF ABS(Value) >= 100 THEN DecimalPlaces = 0 ELSE DecimalPlaces = 2`
- **Purpose:** Prevents clutter in executive-level totals while maintaining precision for small values (e.g. ATP).

### Yield Efficiency Grade

- **A+:** Efficiency > 98%
- **A:** Efficiency > 90%
- **B:** Efficiency > 80%
- **C:** Efficiency > 70%
- **D:** Efficiency > 60%
- **F:** Efficiency <= 60%

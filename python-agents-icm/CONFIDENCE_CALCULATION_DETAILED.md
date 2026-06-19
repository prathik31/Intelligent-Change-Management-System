# Confidence Calculation: Complete Formula & Methodology

## Executive Summary

**Confidence is NOT a probability.** It's a **prediction reliability score** (0.5–0.95) that answers: *"How grounded is this risk prediction in historical evidence?"*

- **Base confidence**: 0.50 (neutral starting point)
- **Maximum confidence**: 0.95 (cap to avoid overconfidence)
- **Increments**: +0.10 per evidence signal (5 signals max = 0.95)
- **Rounding**: 2 decimals (e.g., 0.65)

---

## Formula

```
confidence = 0.50  // Base

IF underprediction_frequency < 0.20:
    confidence += 0.10  // Good track record of not undershooting

IF historical_failure_rate > 0.20:
    confidence += 0.10  // Strong signal that similar changes fail

IF similar_changes_analyzed >= 5:
    confidence += 0.10  // Enough historical precedent

IF similar_changes_with_outages >= 3:
    confidence += 0.10  // Multiple outage incidents recorded

IF risk_score > 80:
    confidence += 0.10  // High score = stable prediction zone

confidence = MIN(confidence, 0.95)  // Cap at 0.95
return ROUND(confidence, 2)         // Return rounded value
```

---

## Signal Breakdown

### Signal 1: Underprediction Frequency
**Condition**: `historical["underprediction_frequency"] < 0.20`

**What it measures**: 
- Historical tendency to **underestimate** similar changes
- If < 20% were under-predicted → model has conservative bias (good)
- If >= 20% were under-predicted → model overshoots often (bad)

**Dataset**: `historical_cr_outcomes.csv` column `was_under_predicted`

**Calculation**:
```python
merged = similar_crs.merge(outcomes_df, on="cr_id")
under_predicted_count = len(merged[merged["was_under_predicted"] == True])
underprediction_frequency = under_predicted_count / len(merged)
```

**Example**:
- 100 similar changes analyzed
- 12 were under-predicted
- Frequency = 12/100 = 0.12
- 0.12 < 0.20 ✅ → **+0.10 confidence**

**Why it matters**: If predictions tend to overestimate (< 20% under-predictions), the model is conservative. You trust it more.

---

### Signal 2: Historical Failure Rate
**Condition**: `historical["historical_failure_rate"] > 0.20`

**What it measures**:
- % of similar changes that **FAILED** (final_status == "FAILED")
- If > 20% fail → the feature combination is risky
- A risky environment makes high predictions more credible

**Dataset**: `historical_cr_outcomes.csv` column `final_status`

**Calculation**:
```python
merged = similar_crs.merge(outcomes_df, on="cr_id")
failed_count = len(merged[merged["final_status"] == "FAILED"])
failure_rate = failed_count / len(merged)
```

**Example**:
- 100 similar NETWORK/STANDARD/Mumbai changes
- 30 resulted in FAILED status
- Failure_rate = 30/100 = 0.30
- 0.30 > 0.20 ✅ → **+0.10 confidence**

**Why it matters**: High failure rate in similar changes validates that your high-risk prediction is grounded in real operational experience.

---

### Signal 3: Similar Changes Analyzed
**Condition**: `grounding["similar_changes_analyzed"] >= 5`

**What it measures**:
- Number of historical changes in the same domain/type/region combination
- >= 5 = enough data to make grounded inference
- < 5 = limited precedent, prediction less reliable

**Dataset**: `historical_change_requests.csv` filtered by domain, change_type, region

**Calculation**:
```python
# In SimilarityEngine.find_similar_changes()
similar_changes = [
    row for row in cr_df 
    if compare_operational_similarity(incoming_cr, row) >= threshold
]
len(similar_changes)  # This is your count
```

**Example**:
- Change: NETWORK / STANDARD / Mumbai region
- Find all historical similar NETWORK/STANDARD/Mumbai changes
- Found 8 similar changes
- 8 >= 5 ✅ → **+0.10 confidence**

**Why it matters**: More historical data = more confident inference. One data point is unreliable; 5+ is statistically sound.

---

### Signal 4: Similar Changes with Outages
**Condition**: `grounding["similar_changes_with_outages"] >= 3`

**What it measures**:
- Count of similar historical changes that **caused outages**
- >= 3 outages in similar changes = high-risk environment confirmed
- Shows operational impact in real scenarios

**Dataset**: `historical_cr_outcomes.csv` column `outage_occurred`

**Calculation**:
```python
# In ContextBuilder.build_grounding_evidence()
outage_count = sum(
    1 for x in similar_changes 
    if x["outage_occurred"] == True
)
```

**Example**:
- 8 similar NETWORK/STANDARD/Mumbai changes found
- Historical outcomes:
  - Change 1: outage_occurred = True ✓
  - Change 2: outage_occurred = False
  - Change 3: outage_occurred = True ✓
  - Change 4: outage_occurred = False
  - Change 5: outage_occurred = True ✓
  - Change 6-8: outage_occurred = False
- Outage count = 3
- 3 >= 3 ✅ → **+0.10 confidence**

**Why it matters**: Multiple documented outages in similar changes validate that your prediction is addressing a real risk.

---

### Signal 5: Risk Score Stability
**Condition**: `risk_score > 80`

**What it measures**:
- Regressor confidence in magnitude estimation
- Scores > 80 are in the saturation zone (very high risk)
- High scores are more stable across features
- Low/medium scores vary more with small feature changes

**Calculation**: Direct from regressor output

**Example**:
- risk_score = 84.55
- 84.55 > 80 ✅ → **+0.10 confidence**

**Why it matters**: Extreme scores (HIGH/CRITICAL) tend to be more decisive. Borderline scores (around 50) are noisier.

---

## Complete Signal Matrix

| Signal # | Condition | Evidence Source | Impact | Example |
|----------|-----------|-----------------|--------|---------|
| 1 | underprediction_frequency < 0.20 | outcomes_df.was_under_predicted | Model bias conservative | 12/100 = 0.12 ✅ +0.10 |
| 2 | historical_failure_rate > 0.20 | outcomes_df.final_status | Feature risk confirmed | 30/100 = 0.30 ✅ +0.10 |
| 3 | similar_changes_analyzed >= 5 | cr_df filtered + similarity engine | Data adequacy | 8 similar ✅ +0.10 |
| 4 | similar_changes_with_outages >= 3 | outcomes_df.outage_occurred | Operational impact | 3 outages ✅ +0.10 |
| 5 | risk_score > 80 | regressor.predict() | Prediction stability | 84.55 ✅ +0.10 |

---

## Confidence Score Ranges

```
0.50 — Base (no signals)
0.60 — 1 signal present
0.70 — 2 signals present
0.80 — 3 signals present
0.90 — 4 signals present
0.95 — 5 signals present (capped)
```

### Interpretation

| Score | Meaning | Action |
|-------|---------|--------|
| 0.50 | Isolated change, no precedent | ⚠️ Less trusted |
| 0.60 | Minimal grounding evidence | ⚠️ Monitor carefully |
| 0.70 | Moderate historical basis | ✓ Acceptable |
| 0.80 | Strong grounding (3+ signals) | ✓ High confidence |
| 0.90 | Very strong grounding (4 signals) | ✓✓ Highly trusted |
| 0.95 | Maximum confidence (all signals) | ✓✓✓ Fully grounded |

---

## Data Flow: How Confidence is Computed

### Phase 1: Context Building
**File**: `intelligence/context_builder.py`

```python
incoming_cr = {
    "domain": "NETWORK",
    "change_type": "STANDARD",
    "region": "Mumbai",
    "asset_ids": ["ASSET-001", ...]
}

# Build historical intelligence
historical_context = build_historical_context(
    domain="NETWORK",
    change_type="STANDARD", 
    region="Mumbai"
)
# Result: {
#   "historical_failure_rate": 0.30,
#   "underprediction_frequency": 0.12,
#   ...
# }

# Build grounding evidence
grounding_context = build_grounding_evidence(incoming_cr)
# Result: {
#   "similar_changes_analyzed": 8,
#   "similar_changes_with_outages": 3,
#   ...
# }
```

### Phase 2: Risk Score Generation
**File**: `ml/predictor.py`

```python
feature_df = build_feature_vector(incoming_cr, context)
risk_score = regressor.predict(feature_df)[0]
# Result: 84.55
```

### Phase 3: Confidence Calculation
**File**: `ml/predictor.py:compute_confidence()`

```python
confidence = 0.5

# Signal 1
if context["historical_intelligence"]["underprediction_frequency"] < 0.2:
    confidence += 0.1  # 0.12 < 0.2 ✓ → 0.60

# Signal 2
if context["historical_intelligence"]["historical_failure_rate"] > 0.2:
    confidence += 0.1  # 0.30 > 0.2 ✓ → 0.70

# Signal 3
if context["grounding_evidence"]["similar_changes_analyzed"] >= 5:
    confidence += 0.1  # 8 >= 5 ✓ → 0.80

# Signal 4
if context["grounding_evidence"]["similar_changes_with_outages"] >= 3:
    confidence += 0.1  # 3 >= 3 ✓ → 0.90

# Signal 5
if risk_score > 80:
    confidence += 0.1  # 84.55 > 80 ✓ → 0.95 (but capped)

confidence = min(confidence, 0.95)
return round(confidence, 2)
# Result: 0.95
```

---

## Real-World Examples

### Example 1: High Confidence
```
Change: NETWORK / STANDARD / Mumbai

Datasets:
- Similar changes: 12
- Past failures: 35% 
- Past underpredictions: 10%
- Outage incidents: 5
- Risk score: 87.4

Calculation:
confidence = 0.50
+ 0.10 (underprediction 10% < 20%) ✓
+ 0.10 (failure_rate 35% > 20%) ✓
+ 0.10 (similar_analyzed 12 >= 5) ✓
+ 0.10 (outages_count 5 >= 3) ✓
+ 0.10 (risk_score 87.4 > 80) ✓
= 1.00 → MIN(1.00, 0.95) = 0.95

Result: confidence = 0.95 ✓✓✓ HIGHLY GROUNDED
```

### Example 2: Medium Confidence
```
Change: SERVER / MAINTENANCE / NewRegion

Datasets:
- Similar changes: 2
- Past failures: 10%
- Past underpredictions: 25%
- Outage incidents: 0
- Risk score: 45.2

Calculation:
confidence = 0.50
(underprediction 25% >= 20%) ✗
(failure_rate 10% < 20%) ✗
(similar_analyzed 2 < 5) ✗
(outages_count 0 < 3) ✗
(risk_score 45.2 < 80) ✗
= 0.50 + 0.00 = 0.50

Result: confidence = 0.50 ⚠️ LOW — Limited grounding
```

### Example 3: Good Confidence
```
Change: DATABASE / STANDARD / Delhi

Datasets:
- Similar changes: 7
- Past failures: 22%
- Past underpredictions: 14%
- Outage incidents: 2
- Risk score: 62.1

Calculation:
confidence = 0.50
+ 0.10 (underprediction 14% < 20%) ✓
+ 0.10 (failure_rate 22% > 20%) ✓
+ 0.10 (similar_analyzed 7 >= 5) ✓
(outages_count 2 < 3) ✗
(risk_score 62.1 < 80) ✗
= 0.50 + 0.30 = 0.80

Result: confidence = 0.80 ✓ GOOD — Well grounded
```

---

## Datasets Used

### 1. historical_change_requests.csv
**Purpose**: Baseline of past changes to find similar ones

**Key Columns**:
- `cr_id`: Change request identifier
- `domain`: NETWORK, DATABASE, SERVER, APPLICATION, SECURITY, CLOUD
- `change_type`: STANDARD, MAINTENANCE, MAJOR, EMERGENCY, SOFTWARE_UPDATE
- `region`: Mumbai, Chennai, Delhi, Bangalore, Kolkata
- `asset_count`: Number of assets affected
- `duration_minutes`: Planned duration
- `is_peak_hours`: Boolean
- `has_core_asset`: Boolean

**Sample Size**: 800+ historical CRs

### 2. historical_cr_outcomes.csv
**Purpose**: Outcome data to compute historical failure/underprediction rates

**Key Columns**:
- `cr_id`: Links to change_requests
- `final_status`: COMPLETED, FAILED, ROLLED_BACK
- `outage_occurred`: Boolean
- `outage_duration_mins`: Duration of outage if occurred
- `services_impacted_count`: Number of services impacted
- `rollback_triggered`: Boolean
- `rollback_successful`: Boolean
- `was_under_predicted`: Boolean (actual > predicted_risk_score)
- `was_over_predicted`: Boolean (actual < predicted_risk_score)

**Sample Size**: 800+ outcome records (1:1 with change_requests)

### 3. network_inventory.csv
**Purpose**: Asset topology for blast radius computation

**Key Columns**:
- `asset_id`: Unique identifier
- `criticality_level`: LOW, MEDIUM, HIGH, CRITICAL
- `is_core_infrastructure`: Boolean
- `is_internet_facing`: Boolean
- `redundancy_available`: Boolean
- `connected_asset_count`: Number of dependent assets
- `region_hub_weight`: Regional importance

---

## Code Implementation

### Location
**File**: [ml/predictor.py](risk-assessment/ml/predictor.py#L99-L156)

**Method**: `compute_confidence(risk_score, context)`

**Inputs**:
- `risk_score`: Float (0-100 from regressor)
- `context`: Dict containing historical_intelligence and grounding_evidence

**Output**:
- Float (0.50-0.95) rounded to 2 decimals

### Pseudocode
```python
def compute_confidence(self, risk_score, context):
    historical = context["historical_intelligence"]
    grounding = context["grounding_evidence"]
    
    confidence = 0.5  # Base
    
    # 5 signals
    if historical["underprediction_frequency"] < 0.2:
        confidence += 0.1
    
    if historical["historical_failure_rate"] > 0.2:
        confidence += 0.1
    
    if grounding["similar_changes_analyzed"] >= 5:
        confidence += 0.1
    
    if grounding["similar_changes_with_outages"] >= 3:
        confidence += 0.1
    
    if risk_score > 80:
        confidence += 0.1
    
    confidence = min(confidence, 0.95)  # Cap
    return round(confidence, 2)         # Round
```

---

## Key Design Decisions

### Why 0.50 Base?
- Neutral starting point reflects "uncertain"
- Not 0.0 (completely lacks information)
- Not 0.5 (would be immediately uncertain if score is mid-range)

### Why +0.10 per Signal?
- 5 signals max = 0.50 range from base
- Each signal weighted equally (no prioritization)
- Simple, interpretable increment

### Why 0.95 Cap?
- Prevents false certainty
- Always leaves room for unknown unknowns
- Reflects epistemic humility

### Why No Classifier Needed?
- All signals are directly measurable from data
- No ML model required for confidence
- Fully transparent and auditable

---

## Relationship to Risk Score

**Important**: Confidence and Risk Score are **independent**

| Scenario | Risk Score | Confidence | Meaning |
|----------|-----------|-----------|---------|
| Isolated high-risk change | 85 | 0.50 | "Risky but unprecedented" — less trusted |
| Common failure pattern | 45 | 0.85 | "Low risk in familiar territory" — well grounded |
| Well-tested operation | 25 | 0.95 | "Safe and proven" — maximum confidence |
| Novel high-risk environment | 92 | 0.60 | "Very risky but new" — unproven territory |

---

## Troubleshooting Low Confidence

**If confidence = 0.50**:
1. Check `similar_changes_analyzed` — need >= 5
2. Add more historical data for the domain/type/region combo
3. Low confidence is not bad; it's accurate reflection of limited precedent

**If confidence = 0.60-0.70**:
1. Good partial grounding
2. Increase data collection
3. Watch for operational changes (domain migration, region expansion)

**To increase confidence to 0.95**:
1. Collect more similar changes (need 5+)
2. Document outages in similar changes (need 3+)
3. Ensure failure_rate > 0.20 in similar population
4. Keep underprediction_frequency < 0.20
5. Make sure risk_score > 80 for high-risk predictions


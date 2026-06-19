# Backend Demo Flow: Risk Assessment Agent Calculation Pipeline

## Demo Structure Overview

**Goal**: Walk through a **single change request** from input to final risk assessment output, showing all files and calculations.

---

## **DEMO FLOW: 5 Stages**

```
INPUT CHANGE REQUEST
        ↓
STAGE 1: Intelligence Gathering (3 engines)
        ↓
STAGE 2: Feature Engineering (build vector)
        ↓
STAGE 3: Risk Prediction (generate scores)
        ↓
STAGE 4: Confidence Grounding (5 signals)
        ↓
FINAL OUTPUT (response + database)
```

---

## **STAGE 1: Intelligence Gathering**

### **Demo Files to Show**

1. **Input Change Request Example**
   - File: Show example JSON/dict
   - Highlight: domain, change_type, region, asset_ids, duration_minutes, etc.

2. **Context Builder Orchestrator**
   - File: `intelligence/context_builder.py` (lines 105-320)
   - Show: `build_context()` method calling 3 engines in sequence
   - Highlight: What context is assembled

3. **Three Intelligence Engines** (Show in parallel)
   
   **A. Topology Engine**
   - File: `intelligence/topology_engine.py`
   - Input: asset_ids
   - Data source: `network_inventory.csv`
   - Output: 8 topology features
   - Demo: Show 1-2 assets → how topology_centrality_score, dependency_density calculated
   
   **B. Historical Engine**
   - File: `intelligence/historical_engine.py`
   - Input: domain, change_type, region
   - Data sources: 
     - `historical_change_requests.csv` (base)
     - `historical_cr_outcomes.csv` (merge on cr_id)
   - Output: 7 historical metrics
   - Demo: Show SQL-like query → count failures, underpredictions, etc.
   
   **C. Similarity Engine**
   - File: `intelligence/similarity_engine.py`
   - Input: incoming_cr
   - Data sources:
     - `historical_change_requests.csv`
     - `historical_cr_outcomes.csv`
     - `historical_risk_assessments.csv`
   - Output: Similar changes + grounding evidence
   - Demo: Show find_similar_changes() → list of 5-8 similar past changes with metadata

### **Demo Output at Stage 1**
```json
{
  "topology_intelligence": {
    "topology_centrality_score": 0.78,
    "dependency_density": 0.45,
    "core_infra_ratio": 0.33,
    "internet_exposure_score": 0.12,
    "regional_hub_risk": 0.56,
    "redundancy_coverage_ratio": 0.85,
    "single_point_of_failure_score": 0.22,
    "infra_blast_factor": 0.34
  },
  "historical_intelligence": {
    "historical_failure_rate": 0.30,
    "outage_correlation": 0.18,
    "rollback_failure_rate": 0.10,
    "underprediction_frequency": 0.12,
    "overprediction_frequency": 0.08,
    "execution_variance": 45.2,
    "service_impact_expectation": 3.5
  },
  "grounding_evidence": {
    "similar_changes_analyzed": 8,
    "similar_changes_with_outages": 3,
    "similar_changes_with_rollbacks": 2,
    "similar_changes_failed": 2
  }
}
```

---

## **STAGE 2: Feature Engineering**

### **Demo Files to Show**

1. **Feature Engine**
   - File: `intelligence/feature_engine.py` (lines 50-250)
   - Input: incoming_cr + context from Stage 1
   - Process: Show how all 3 intelligence sources are encoded
   
2. **Feature Vector Construction**
   - Show mapping:
     - domain "NETWORK" → encoded as 4
     - change_type "STANDARD" → encoded as 1
     - risk scores extracted from context
   - Result: Single row pandas DataFrame

### **Demo Output at Stage 2**
```
Feature Vector (28 features):
[
  domain_encoded: 4,
  change_type_encoded: 1,
  asset_count: 5,
  duration_minutes: 120,
  is_peak_hours: 0,
  is_weekend: 0,
  topology_centrality_score: 0.78,
  ... (8 more topology features)
  historical_failure_rate: 0.30,
  ... (6 more historical features)
  similar_changes_analyzed: 8,
  ... (3 more grounding features)
]
```

---

## **STAGE 3: Risk Prediction**

### **Demo Files to Show**

1. **ML Models Loaded**
   - File: `ml/predictor.py` (lines 20-48 in __init__)
   - Show: 4 joblib models loaded
     - ✅ risk_regressor.pkl (XGBRegressor) — USED
     - ❌ risk_classifier.pkl (XGBClassifier) — BYPASSED
     - ✅ feature_names.pkl
     - ❌ risk_label_mapping.pkl — UNUSED
   - Highlight: Models are pre-trained, not trained during prediction

2. **Risk Score Generation**
   - File: `ml/predictor.py` (line 202)
   - Process:
     ```python
     feature_df = build_feature_vector(incoming_cr, context)
     risk_score = self.regressor.predict(feature_df)[0]  # 0-100
     risk_score = round(risk_score, 2)
     ```
   - Demo: Show regressor.predict() with feature vector → **84.55**

3. **Risk Level Assignment (Threshold Logic)**
   - File: `ml/predictor.py` (lines 207-220)
   - Process:
     ```python
     if risk_score <= 25:
         risk_level = "LOW"
     elif risk_score <= 50:
         risk_level = "MEDIUM"
     elif risk_score <= 75:
         risk_level = "HIGH"
     else:
         risk_level = "CRITICAL"
     ```
   - Demo: Show 84.55 → **"CRITICAL"** (>75)

4. **Blast Radius Calculation**
   - File: `ml/predictor.py` (lines 221-240)
   - Process: Weighted sum of topology features
     ```python
     blast_radius = (
         0.25 * topology["core_infra_ratio"] +
         0.20 * topology["dependency_density"] +
         0.15 * topology["single_point_of_failure_score"] +
         0.15 * topology["internet_exposure_score"] +
         0.15 * topology["regional_hub_risk"] +
         0.10 * topology["redundancy_coverage_ratio"]
     )
     ```
   - Demo: Show calculation → **0.34**

### **Demo Output at Stage 3**
```
Prediction Results:
{
  "risk_score": 84.55,
  "risk_level": "CRITICAL",
  "blast_radius": 0.34,
  "topology_context": {...},
  "historical_context": {...},
  "grounding_evidence": {...}
}
```

---

## **STAGE 4: Confidence Grounding (5 Signals)**

### **Demo Files to Show**

1. **Confidence Calculation Engine**
   - File: `ml/predictor.py` (lines 101-156)
   - Method: `compute_confidence(risk_score, context)`
   - Input: risk_score (84.55) + context from Stage 1

2. **Signal Evaluation (Show Each Signal)**

   **Signal 1: Underprediction Frequency < 0.20**
   - Source: `historical["underprediction_frequency"]` = 0.12
   - Check: 0.12 < 0.20 ✅
   - Add: +0.10

   **Signal 2: Historical Failure Rate > 0.20**
   - Source: `historical["historical_failure_rate"]` = 0.30
   - Check: 0.30 > 0.20 ✅
   - Add: +0.10

   **Signal 3: Similar Changes >= 5**
   - Source: `grounding["similar_changes_analyzed"]` = 8
   - Check: 8 >= 5 ✅
   - Add: +0.10

   **Signal 4: Outages >= 3**
   - Source: `grounding["similar_changes_with_outages"]` = 3
   - Check: 3 >= 3 ✅
   - Add: +0.10

   **Signal 5: Risk Score > 80**
   - Source: risk_score = 84.55
   - Check: 84.55 > 80 ✅
   - Add: +0.10

3. **Final Confidence Calculation**
   - Base: 0.50
   - Signals: 0.10 × 5 = 0.50
   - Total: 0.50 + 0.50 = 1.00
   - Cap: min(1.00, 0.95) = 0.95
   - Result: **0.95** ✓✓✓

### **Demo Output at Stage 4**
```
Confidence Calculation:
{
  "base_confidence": 0.50,
  "signals_fired": 5,
  "total_increment": 0.50,
  "subtotal": 1.00,
  "capped_to": 0.95,
  "final_confidence": 0.95,
  "signal_details": {
    "underprediction_frequency": 0.12 < 0.20 ✓,
    "historical_failure_rate": 0.30 > 0.20 ✓,
    "similar_changes_analyzed": 8 >= 5 ✓,
    "similar_changes_with_outages": 3 >= 3 ✓,
    "risk_score_stability": 84.55 > 80 ✓
  }
}
```

---

## **STAGE 5: Final Output & Storage**

### **Demo Files to Show**

1. **Response Builder**
   - File: `agent/response_builder.py` (lines 91-240)
   - Method: `build_production_response(prediction_result, reasoning_result)`
   - Process: Extract and format all 4 values + reasoning

2. **Final API Response**
   - File: `agent/main.py` (FastAPI endpoint)
   - Output:
     ```json
     {
       "riskScore": 84.55,
       "riskLevel": "CRITICAL",
       "blastRadius": 0.34,
       "confidence": 0.95,
       "reasoning": "...",
       "grounding": {
         "similar_changes_analyzed": 8,
         "similar_changes_with_outages": 3,
         "similar_changes_with_rollbacks": 2,
         "similar_changes_failed": 2
       },
       "timestamp": "2026-06-12T10:30:00Z"
     }
     ```

3. **Database Storage**
   - File: `persistence/repository.py` (lines 80-125)
   - Show: INSERT into RiskAssessment table
   - Fields stored: risk_score, risk_level, confidence, blast_radius, cr_id, domain, etc.

4. **Kafka Message**
   - File: `messaging/producer.py`
   - Topic: `ai.risk.completed`
   - Payload: Same as API response

5. **LLM Reasoning** (Optional)
   - File: `llm/grounded_reasoner.py`
   - Shows: How all 4 values + grounding evidence used in narrative

---

## **RECOMMENDED DEMO PRESENTATION ORDER**

### **Option 1: Data Flow Focus** (Best for Engineers)
```
1. Show Input CR (1 example)
   ↓
2. Show 3 Engines Running in Parallel
   - Topology (show 1 asset → features)
   - Historical (show SQL query → metrics)
   - Similarity (show matching algorithm → 8 similar changes)
   ↓
3. Show Feature Engineering (28-feature vector)
   ↓
4. Show Regressor Prediction (84.55)
   ↓
5. Show Threshold Logic (→ CRITICAL)
   ↓
6. Show Blast Radius (weighted sum → 0.34)
   ↓
7. Show Confidence Signals (5 checks → 0.95)
   ↓
8. Show Final Output (JSON)
```

### **Option 2: Calculation Focus** (Best for Product/Business)
```
1. Input CR Details
   ↓
2. Historical Context (What happened before?)
   - Similar changes: 8
   - Failure rate: 30%
   - Outage incidents: 3
   ↓
3. Topology Analysis (What could break?)
   - Blast radius: 0.34
   - Internet exposure: Yes
   ↓
4. Risk Prediction
   - Score: 84.55 (CRITICAL)
   - Why? Show feature importance
   ↓
5. Confidence Assessment
   - 5 signals all green
   - Confidence: 0.95 (highly grounded)
   ↓
6. Recommendations
```

### **Option 3: Interactive Live Demo** (Best for Stakeholders)
```
Step 1: Provide Sample CR (NETWORK/STANDARD/Mumbai)
Step 2: Run Agent, Show Real-Time Progress
        - "Fetching topology data..."
        - "Computing historical metrics..."
        - "Finding similar changes..."
Step 3: Show Intermediate Results (topology_intelligence, historical_intelligence)
Step 4: Show Final Score & Confidence
Step 5: Show Reasoning (Why CRITICAL? Which signals fired?)
Step 6: Show Database Entry
Step 7: Show Kafka Message
```

---

## **Key Files to Highlight in Demo**

| Stage | Primary File | Secondary Files | What to Show |
|-------|--------------|-----------------|-------------|
| 1 | context_builder.py | topology_engine.py, historical_engine.py, similarity_engine.py | 3 engines gathering evidence |
| 2 | feature_engine.py | — | Converting intelligence to features |
| 3 | predictor.py (lines 202-240) | trainer.py | Regressor prediction + threshold + blast radius |
| 4 | predictor.py (lines 101-156) | — | 5 signal evaluation |
| 5 | response_builder.py | repository.py, producer.py | Final output formatting |

---

## **Demo Data Files to Reference**

Show sample rows from:
1. `historical_change_requests.csv` — Show what "similar" means
2. `historical_cr_outcomes.csv` — Show how failure_rate, underprediction_freq calculated
3. `network_inventory.csv` — Show asset topology data
4. Output of each engine — Intermediate JSON results

---

## **Demo Script Example**

```
"Let's trace a NETWORK/STANDARD change in Mumbai region:

INPUT: New change request
- Domain: NETWORK
- Type: STANDARD
- Region: Mumbai
- Assets: 5 critical assets
- Duration: 120 minutes

STAGE 1: INTELLIGENCE
→ Topology Engine: Analyzes 5 assets → 8 topology features
→ Historical Engine: Found 100 similar NETWORK/STANDARD/Mumbai changes
  - 30% resulted in failures
  - 12% were under-predicted (model was conservative)
→ Similarity Engine: Found 8 most-similar historical changes
  - 3 caused outages
  - 2 required rollbacks

STAGE 2: FEATURES
→ Combined 28 features from all intelligence sources

STAGE 3: PREDICTION
→ XGBRegressor predicts: 84.55 (on 0-100 scale)
→ Threshold maps to: CRITICAL (>75)
→ Blast radius: 0.34 (34% of infrastructure affected)

STAGE 4: CONFIDENCE
→ Signal 1 (Conservative model): ✓ 12% < 20%
→ Signal 2 (High failure rate): ✓ 30% > 20%
→ Signal 3 (Enough history): ✓ 8 changes >= 5
→ Signal 4 (Outage incidents): ✓ 3 >= 3
→ Signal 5 (Extreme score): ✓ 84.55 > 80
→ All 5 signals fire → Confidence: 0.95 (maximum grounded prediction)

FINAL OUTPUT:
{
  riskScore: 84.55,
  riskLevel: CRITICAL,
  blastRadius: 0.34,
  confidence: 0.95
}

This change HIGHLY LIKELY to fail due to topology vulnerability.
Recommend: Staged rollout, extended runbook review, on-call escalation."
```

---

## **Visual Aids to Create**

1. **Data Flow Diagram** (ASCII or Flowchart)
   ```
   CR Input → 3 Engines → Features → Regressor → Scores → Confidence → Output
   ```

2. **Signal Firing Matrix** (Table showing 5 signals, their conditions, results)

3. **Confidence Ramp** (0.50 → 0.60 → 0.70 → 0.80 → 0.90 → 0.95)

4. **Risk Score Distribution** (Show where 84.55 falls on scale: LOW/MED/HIGH/CRIT)

5. **Blast Radius Calculation** (Show topology features weighted and summed)

---

## **Questions to Address in Demo**

- "Where does the 84.55 come from?" → Show regressor training data, feature importance
- "Why CRITICAL and not HIGH?" → Show threshold logic (>75 = CRITICAL)
- "Why 0.95 confidence?" → Show all 5 signals firing
- "What if a signal didn't fire?" → Show example with lower confidence
- "How accurate is this?" → Show historical comparison (predicted vs actual)
- "What data is used?" → Show all 4 CSV files and their roles
- "Can this be wrong?" → Explain confidence as "grounding in historical data", not guarantee


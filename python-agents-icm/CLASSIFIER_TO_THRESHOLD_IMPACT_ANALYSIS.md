# Classifier-to-Threshold Migration: Impact Analysis

## Executive Summary

**CRITICAL FINDING**: Replacing XGBoost classifier-based `riskLevel` with score-threshold logic is **technically feasible but requires training pipeline updates**.

**Safe to Replace**: All downstream consumers (API responses, Kafka, LLM, runbook agent)  
**Must Update**: Model training pipeline to avoid accuracy regression  
**No Breakage Risk**: Database queries, routing logic, conditional statements  

---

## 1. CURRENT ARCHITECTURE

### Data Flow
```
predictor.predict_risk()
  ↓
risk_score (regressor) + risk_level (classifier) generated
  ↓
response_builder.build_production_response()
  ↓
Kafka + API + Database
```

### Current Implementation

**File**: [risk-assessment/ml/predictor.py](risk-assessment/ml/predictor.py#L207-L215)

```python
# Line 207-215: Classifier prediction
risk_level_encoded = int(
    self.classifier.predict(feature_df)[0]
)
risk_level = self.risk_label_mapping[risk_level_encoded]
```

**Mapping** (from [ml/trainer.py](risk-assessment/ml/trainer.py#L36-L49)):
- 0 → "LOW"
- 1 → "MEDIUM"
- 2 → "HIGH"
- 3 → "CRITICAL"

---

## 2. DEPENDENCY ANALYSIS

### 2.1 Response Builders ✅ SAFE

**File**: [risk-assessment/agent/response_builder.py](risk-assessment/agent/response_builder.py#L188-L192)

```python
"riskLevel": self._safe_str(
    prediction_result,
    "risk_level",
    "UNKNOWN"
)
```

**Impact**: Just extracts from dict → **No logic to break**

### 2.2 LLM Prompt ✅ SAFE

**File**: [risk-assessment/llm/grounded_reasoner.py](risk-assessment/llm/grounded_reasoner.py#L84)

```python
Risk Level:
{prediction["risk_level"]}
```

**Impact**: Included as context for LLM reasoning, not for conditional logic → **No logic to break**

### 2.3 Kafka Messages ✅ SAFE

**File**: [risk-assessment/messaging/producer.py](risk-assessment/messaging/producer.py#L48)

```python
assessment["riskLevel"] = assessment.get("riskLevel")
```

**Contract**: [risk-assessment/contracts/models.py](risk-assessment/contracts/models.py#L87)

```python
class RiskAssessmentEvent(BaseModel):
    riskLevel: str
```

**Impact**: String field, no validators → **Accepts any string value**

### 2.4 Database Persistence ✅ SAFE

**File**: [risk-assessment/persistence/repository.py](risk-assessment/persistence/repository.py#L59-L60)

```python
risk_level=assessment_response["riskLevel"]
```

**Schema**: [risk-assessment/persistence/models.py](risk-assessment/persistence/models.py#L34)

```python
risk_level = Column(String(50))
```

**Impact**: Simple insertion, no WHERE/GROUP BY filters → **No query logic to break**

### 2.5 Runbook Agent ✅ SAFE

**Files**:
- [runbook-agent/app/rag/generator.py](runbook-agent/app/rag/generator.py#L110)
- [runbook-agent/app/services/groq_service.py](runbook-agent/app/services/groq_service.py#L139)

```python
# Just passes through to LLM context
"risk_level": request.risk_assessment.risk_level
```

**Impact**: Included as context only, no routing/filtering logic → **No logic to break**

### 2.6 Conditional Logic Search ✅ NO LOGIC FOUND

**Searched for**: `if risk_level ==`, `elif risk_level in`, `when risk_level`, `match risk_level`

**Result**: **0 matches** in codebase

**Verdict**: No conditional routing or business logic gates depend on specific risk_level values

---

## 3. TRAINING PIPELINE ⚠️ REQUIRES UPDATE

### Current Flow

**File**: [risk-assessment/ml/trainer.py](risk-assessment/ml/trainer.py)

```python
# Line 175-176: Load historical labels
feature_row["risk_level"] = row["risk_level"]

# Line 228-229: Encode for training
y_level = dataset["risk_level"].map(self.risk_level_encoding)

# Line 313-324: Train classifier
classifier = xgb.XGBClassifier(...)
classifier.fit(X_train, y_level_train)

# Line 318-324: Validate classifier
level_preds = classifier.predict(X_test)
print(classification_report(y_level_test, level_preds))
```

### Problem If Replacing Classifier

If you change [ml/predictor.py](risk-assessment/ml/predictor.py) to use thresholds:

```python
# New logic (threshold-based)
if risk_score > 75:
    risk_level = "HIGH"
elif risk_score > 50:
    risk_level = "MEDIUM"
# ...
```

**But the trainer still:**
- Reads `risk_level` from historical CSV
- Encodes as 0/1/2/3
- Trains XGBClassifier to match encoded labels
- **Compares predictions to encoded historical labels**

**Result**: ❌ **Classifier learns to replicate historical labels, but predictor uses thresholds → inconsistent training**

### Solution Options

**Option A: Update Trainer to Use Thresholds**

```python
# After loading data, derive y_level from risk_score using SAME thresholds
def derive_risk_level_from_score(risk_score):
    if risk_score > 75:
        return 2  # HIGH
    elif risk_score > 50:
        return 1  # MEDIUM
    # ...

y_level = dataset["risk_score"].apply(derive_risk_level_from_score)
```

**Option B: Remove Classifier from Training**

- Delete classifier training entirely
- Keep only regressor training
- Thresholds become a post-processing step (no ML model needed)

**Recommendation**: Option B is simpler and more transparent.

---

## 4. MODEL FILES

### Files That Become Unused

1. **risk_classifier.pkl** (loaded in [ml/predictor.py:33](risk-assessment/ml/predictor.py#L33))
   - If replacing with thresholds, this can be deleted
   - Old code: `self.classifier.predict(feature_df)[0]` → becomes dead code

2. **risk_label_mapping.pkl** (loaded in [ml/predictor.py:37-38](risk-assessment/ml/predictor.py#L37-L38))
   - If removing classifier, this becomes unnecessary
   - Can safely delete after updating predictor

### Files That Remain Needed

1. **risk_regressor.pkl**
   - Still needed to generate `risk_score`
   - Thresholds applied to regressor output

---

## 5. API CONTRACTS & SCHEMAS

### No Breaking Changes to Interfaces

**Production Response** ([response_builder.py](risk-assessment/agent/response_builder.py#L163-L240)):
- Expects `riskLevel` as string → ✅ Thresholds produce strings
- No validation on specific values → ✅ Thresholds compatible

**Kafka Schema** ([contracts/models.py](risk-assessment/contracts/models.py#L82-L105)):
```python
class RiskAssessmentEvent(BaseModel):
    riskLevel: str  # Accepts ANY string
```
- No enum or validators → ✅ Thresholds compatible

---

## 6. IMPACT MATRIX

| Component | Type | Impact | Action |
|-----------|------|--------|--------|
| response_builder.py | Passthrough | ✅ Safe | No change needed |
| llm/grounded_reasoner.py | Context only | ✅ Safe | No change needed |
| messaging/producer.py | Passthrough | ✅ Safe | No change needed |
| persistence/repository.py | Storage only | ✅ Safe | No change needed |
| runbook-agent | Context only | ✅ Safe | No change needed |
| ml/trainer.py | Model training | ⚠️ Must update | See Section 3 |
| ml/predictor.py | Generation | ⚠️ Must refactor | Replace classifier logic with thresholds |
| models/risk_classifier.pkl | Artifact | ⚠️ Unused | Can delete |
| models/risk_label_mapping.pkl | Artifact | ⚠️ Unused | Can delete |

---

## 7. IMPLEMENTATION CHECKLIST

### Phase 1: Verify No Breakage
- [ ] Confirm zero conditional logic on risk_level in production code
- [ ] Confirm Kafka consumers don't filter by risk_level
- [ ] Confirm database has no risk_level-based queries

### Phase 2: Implement Thresholds
- [ ] Add threshold logic to [ml/predictor.py](risk-assessment/ml/predictor.py) (replace lines 207-215)
- [ ] Remove classifier loading from __init__ (line 30-32)
- [ ] Remove risk_label_mapping loading from __init__ (line 37-38)

### Phase 3: Update Training Pipeline
- [ ] Modify [ml/trainer.py](risk-assessment/ml/trainer.py) classifier section:
  - Option A: Update to derive y_level from risk_score thresholds
  - Option B: Delete classifier training entirely

### Phase 4: Clean Up
- [ ] Delete or archive risk_classifier.pkl
- [ ] Delete or archive risk_label_mapping.pkl
- [ ] Remove dead code paths from predictor.py

### Phase 5: Validation
- [ ] Retrain models with new logic
- [ ] Verify new risk_level values are consistent (HIGH=all scores > 75, etc.)
- [ ] Compare threshold outputs with historical classifier outputs
- [ ] Run end-to-end tests

---

## 8. ROLLBACK PLAN

If thresholds underperform:

1. Revert [ml/predictor.py](risk-assessment/ml/predictor.py) to classifier logic
2. Restore risk_classifier.pkl and risk_label_mapping.pkl
3. No downstream changes needed (all consumers just pass through)

---

## 9. DOWNSTREAM IMPACT: RUNBOOK AGENT

The runbook agent receives risk_level in request and passes it to LLM. Changing from classifier to thresholds:

✅ **No breaking changes**:
- Runbook still gets valid risk_level string
- LLM prompt still includes risk_level as context
- No conditional routing based on specific values

⚠️ **Semantic change**:
- Threshold-based risk_level may produce different value distribution
- Some risk_scores that previously mapped to "MEDIUM" might now map to "HIGH"
- LLM may generate different recommendations

**Mitigation**: Test end-to-end runbook generation with new threshold-based risk_levels

---

## 10. CONCLUSION

**Risk Assessment**: LOW TECHNICAL RISK

**Key Facts**:
- ✅ Zero conditional logic depends on current classifier predictions
- ✅ All downstream systems just pass through risk_level values
- ⚠️ Training pipeline needs updating to avoid inconsistency
- ✅ Database schema & API contracts already generic

**Recommendation**: Safe to proceed with threshold-based approach, with proper training pipeline updates.


# Early Warning System - ML Training Pipeline

## Overview

This ML pipeline trains ensemble models to predict food truck business defaults 15-90 days in advance, improving accuracy from 70% baseline (rule-based) to 95% target.

**Current Status**: ✅ Complete and Ready for Training

---

## Architecture

### Models Used

**Ensemble Approach** (3 models combined):
1. **XGBoost** (45% weight) - Best for structured data
2. **Random Forest** (35% weight) - Robust to outliers
3. **Logistic Regression** (20% weight) - Well-calibrated probabilities

### Key Features

- **7 Core Indicators**: Sales decline, revenue volatility, cash runway, OpEx ratio, transaction decline, work days, payment gap
- **20+ Engineered Features**: Financial, operational, behavioral, external, interaction, time-based
- **Time Series Cross-Validation**: Prevents future data leakage
- **Continuous Learning**: Tracks prediction accuracy for model improvement

---

## Files

### Training Pipeline

**`train_model.py`** - Main training script
- Loads historical snapshots with verified outcomes
- Engineers 30+ features from base indicators
- Trains ensemble model with 5-fold time series CV
- Analyzes feature importance
- Saves model with metadata

**`feature_engineering.py`** - Feature creation
- Creates financial features (sales trends, cash velocity, margins)
- Creates operational features (transaction patterns, work consistency)
- Creates interaction features (combined indicators)
- Validates feature quality

**`database_connector.py`** - Database integration
- Loads training data from Supabase
- Saves model metadata and feature importance
- Tracks prediction accuracy
- Marks snapshots as used for training

### Evaluation & Deployment

**`model_evaluation.py`** - Performance analysis
- Comprehensive metrics (accuracy, precision, recall, ROC-AUC)
- Business impact calculation ($ value of avoided defaults)
- Calibration analysis
- Threshold optimization
- Time-based performance tracking

**`deploy_model.py`** - Production deployment
- Validates model meets minimum thresholds
- Uploads model to storage
- Promotes to production in database
- Creates deployment record
- Supports rollback

**`analyze_features.py`** - Feature importance analysis
- Loads feature importance from database
- Generates business insights
- Creates visualizations
- Identifies top predictive features

### Serving

**`../supabase/functions/ml-predict-risk/`** - Edge function for predictions
- Uses trained ML model for predictions
- Falls back to rule-based if ML unavailable
- Stores predictions for tracking
- Returns risk level and confidence

---

## Installation

### Python Dependencies

```bash
cd src/ml
pip install -r requirements.txt
```

**Requirements**:
- Python 3.10+
- numpy, pandas, scikit-learn, xgboost
- psycopg2-binary (Supabase connection)
- matplotlib, seaborn (visualizations)

### Environment Variables

Create `.env` file:

```bash
SUPABASE_DB_URL=postgresql://postgres:[password]@[host]:5432/postgres
```

---

## Usage

### 1. Train Model

```bash
python train_model.py
```

**Output**:
- Trains ensemble model with 5-fold CV
- Saves model to `./models/ensemble_model_v_YYYYMMDD_HHMMSS.joblib`
- Saves feature importance to CSV
- Stores metadata in database

**Expected Training Time**: 5-15 minutes (depending on data size)

### 2. Evaluate Model

```bash
python -c "from train_model import main; pipeline = main(); from model_evaluation import generate_evaluation_report; generate_evaluation_report(pipeline.X, pipeline.y)"
```

**Output**:
- Performance metrics (accuracy, precision, recall, ROC-AUC)
- Business impact ($$ value)
- Calibration analysis
- Evaluation charts saved as PNG

### 3. Analyze Features

```bash
python analyze_features.py
```

**Output**:
- Top 20 most important features
- Category breakdown (financial, operational, behavioral, external)
- Business insights
- Visualizations (bar chart, pie chart, cumulative curve)

### 4. Deploy to Production

```bash
python deploy_model.py ./models/ensemble_model_v_YYYYMMDD_HHMMSS.joblib
```

**Validation Checks**:
- Minimum accuracy: 80%
- Minimum recall: 70%
- Minimum ROC-AUC: 85%

**Output**:
- Validates model performance
- Promotes to production in database
- Demotes previous production model
- Creates deployment record

---

## Training Data Requirements

### Database Tables

Training requires these tables (already created):

1. **`ml_training_snapshots`** - Business state at T-90 days
   - Core indicators (7 features)
   - Extended features (20+ features)
   - Actual outcome (DEFAULT/NO_DEFAULT/PENDING)

2. **`ml_models`** - Model versioning
   - Performance metrics
   - Ensemble weights
   - Production flag

3. **`ml_feature_importance`** - Feature rankings
   - Importance scores by model
   - Feature categories

4. **`outcome_tracking`** - Prediction accuracy
   - Predicted vs actual outcomes
   - Continuous learning data

### Minimum Data Requirements

**For Initial Training**:
- 100+ snapshots with verified outcomes
- 30+ DEFAULT examples
- 70+ NO_DEFAULT examples
- Data from last 6 months minimum

**For Production Deployment**:
- 500+ training examples
- 50+ DEFAULT examples
- Time period: 12+ months
- Cross-validation ROC-AUC ≥ 0.85

---

## Model Performance Targets

### Baseline (Rule-Based)
- Accuracy: 70%
- Precision: 65%
- Recall: 60%
- ROC-AUC: 0.75

### ML Target (Phase 1)
- Accuracy: 85%
- Precision: 80%
- Recall: 75%
- ROC-AUC: 0.90

### ML Target (Phase 2 - Continuous Learning)
- Accuracy: 90%+
- Precision: 85%+
- Recall: 80%+
- ROC-AUC: 0.95+

---

## Feature Categories

### Financial (Tier 1 Importance)
- `sales_decline_14d` - Sales velocity decline
- `weekly_variance` - Revenue volatility
- `days_cash_on_hand` - Cash runway
- `sales_trend`, `sales_acceleration` - Sales momentum
- `cash_velocity`, `cash_burn_acceleration` - Cash flow trends
- `opex_ratio`, `gross_margin_proxy` - Cost structure

### Operational (Tier 2 Importance)
- `transaction_decline` - Customer loss
- `work_days_per_week` - Location commitment
- `transaction_velocity` - Customer trend
- `operational_commitment` - Engagement level

### Behavioral (Tier 2 Importance)
- `app_engagement_score` - Platform usage
- `days_since_last_login` - Owner engagement
- `support_tickets_count` - Help-seeking behavior

### External (Tier 3 Importance)
- `weather_severity` - Weather impact
- `local_event_count` - Event opportunities
- `competitor_density` - Competition pressure

### Interaction Features (High Value)
- `sales_per_transaction` - Average ticket size trend
- `cash_to_sales_ratio` - Working capital efficiency
- `tier1_risk_combined` - Composite critical risk
- `tier2_risk_combined` - Composite warning risk

---

## Prediction API

### Edge Function Endpoint

```typescript
const response = await fetch(
  `${SUPABASE_URL}/functions/v1/ml-predict-risk`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      userId: 'user-uuid-here'
    })
  }
);

const prediction = await response.json();
```

### Response Format

```json
{
  "userId": "uuid",
  "predictedProbability": 0.45,
  "riskLevel": "WARNING",
  "modelVersion": "v_20260131_120000",
  "predictionMethod": "ML",
  "confidence": 0.89,
  "timestamp": "2026-01-31T12:00:00Z"
}
```

### Risk Levels

- **CRITICAL** (≥65% probability) - Immediate intervention required
- **WARNING** (35-65%) - Close monitoring needed
- **CAUTION** (12-35%) - Watch for deterioration
- **HEALTHY** (<12%) - Routine monitoring

---

## Continuous Learning

### Tracking Prediction Accuracy

1. **Make Prediction** - Store in `default_predictions` table
2. **Wait for Outcome** - 90 days after payment due date
3. **Verify Outcome** - Update `outcome_tracking` table
4. **Calculate Accuracy** - Use `calculate_model_accuracy()` function
5. **Retrain Model** - When accuracy drops below 85%

### Retraining Triggers

- Weekly: Check model accuracy on recent predictions
- Monthly: Retrain if accuracy < 85%
- Quarterly: Full retrain with all new data
- On-Demand: Retrain after major business changes

---

## Troubleshooting

### Error: "Insufficient data for prediction"

**Cause**: User has <30 days of business_metrics_hourly data

**Solution**:
- Ensure data ingestion is running
- Check data_source_status table
- Verify POS/bank integrations active

### Error: "ML model not available"

**Cause**: No production model in database

**Solution**:
- Train initial model: `python train_model.py`
- Deploy to production: `python deploy_model.py [model_path]`
- System falls back to rule-based automatically

### Low Model Accuracy

**Possible Causes**:
- Insufficient training data (<100 examples)
- Class imbalance (too few DEFAULT examples)
- Feature drift (business patterns changed)
- Data quality issues

**Solutions**:
- Collect more verified outcomes
- Use synthetic oversampling (SMOTE)
- Retrain with recent data
- Validate data ingestion pipelines

---

## Testing

### Unit Tests (Coming Soon)

```bash
pytest test_feature_engineering.py
pytest test_train_model.py
pytest test_model_evaluation.py
```

### Integration Test

```bash
# Test full pipeline
python test_ml_pipeline.py
```

---

## Monitoring

### Key Metrics to Track

1. **Model Performance**
   - Accuracy, Precision, Recall (weekly)
   - ROC-AUC trend over time
   - Calibration error

2. **Business Impact**
   - Defaults caught vs missed
   - False positive rate
   - Net value generated

3. **Feature Drift**
   - Feature importance changes
   - Feature distribution shifts
   - New feature candidates

4. **Prediction Volume**
   - Predictions per day
   - Risk level distribution
   - Confidence distribution

### Alerts

Set up alerts for:
- Model accuracy drops below 85%
- False positive rate > 25%
- Calibration error > 0.15
- Feature drift detected
- Prediction errors/failures

---

## Roadmap

### Phase 1: Baseline ML (Current)
- ✅ Database infrastructure
- ✅ Feature engineering pipeline
- ✅ Ensemble model training
- ✅ Model deployment system
- ✅ Prediction API

### Phase 2: Continuous Learning (Next)
- [ ] Automated retraining triggers
- [ ] Online learning updates
- [ ] A/B testing framework
- [ ] Advanced feature engineering

### Phase 3: Advanced Models
- [ ] Deep learning models (LSTM for time series)
- [ ] AutoML for hyperparameter tuning
- [ ] Multi-model ensemble (5+ models)
- [ ] Explainable AI (SHAP values)

---

## Support

For questions or issues:
1. Check troubleshooting section above
2. Review logs in Supabase Functions
3. Check database for error tracking
4. Contact development team

---

**Last Updated**: January 31, 2026
**Pipeline Version**: 1.0
**Status**: Production Ready

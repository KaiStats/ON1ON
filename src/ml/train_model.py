"""
Early Warning System - ML Model Training Pipeline

Trains ensemble model to predict defaults 15-90 days in advance
Target: Improve accuracy from 70% baseline to 95%
"""

import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Tuple, List
import joblib

from sklearn.model_selection import TimeSeriesSplit
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    roc_auc_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    accuracy_score,
    confusion_matrix
)
import xgboost as xgb

from feature_engineering import create_features, get_feature_categories
from database_connector import get_training_data, save_model_metadata


class EarlyWarningMLPipeline:
    """Complete ML training pipeline for default prediction"""

    def __init__(self, model_version: str = None):
        self.model_version = model_version or f"v_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.models = {}
        self.feature_importance = None
        self.performance_metrics = {}

    def load_training_data(
        self,
        min_days_ago: int = 180,
        outcome_filter: str = 'verified'
    ) -> Tuple[pd.DataFrame, pd.Series]:
        """
        Load historical snapshots with verified outcomes

        Args:
            min_days_ago: Minimum days back to load
            outcome_filter: 'verified' or 'all'

        Returns:
            X (features), y (labels)
        """
        print(f"Loading training data (min {min_days_ago} days ago)...")

        # Load from database
        df = get_training_data(min_days_ago=min_days_ago)

        if outcome_filter == 'verified':
            df = df[df['actual_outcome'].isin(['DEFAULT', 'NO_DEFAULT'])]

        print(f"Loaded {len(df)} training records")

        # Create features
        print("Engineering features...")
        X = create_features(df)

        # Create labels (1 = DEFAULT, 0 = NO_DEFAULT)
        y = (df['actual_outcome'] == 'DEFAULT').astype(int)

        # Remove non-feature columns
        feature_columns = [col for col in X.columns if col not in [
            'id', 'user_id', 'snapshot_date', 'actual_outcome',
            'payment_due_date', 'outcome_verified_date', 'used_for_training'
        ]]

        X = X[feature_columns]

        print(f"Created {len(feature_columns)} features")
        print(f"Positive examples (defaults): {y.sum()} ({y.mean()*100:.1f}%)")

        return X, y

    def train_ensemble_model(
        self,
        X: pd.DataFrame,
        y: pd.Series,
        n_splits: int = 5
    ) -> Dict:
        """
        Train ensemble of XGBoost, Random Forest, and Logistic Regression
        Uses time series cross-validation to prevent future data leakage

        Args:
            X: Feature matrix
            y: Target labels
            n_splits: Number of time series splits

        Returns:
            Performance metrics dictionary
        """
        print(f"\nTraining ensemble model with {n_splits}-fold time series CV...")

        # Time series cross-validation (preserves temporal order)
        tscv = TimeSeriesSplit(n_splits=n_splits)

        cv_scores = {
            'xgboost': [],
            'random_forest': [],
            'logistic': [],
            'ensemble': []
        }

        fold_num = 0

        for train_idx, val_idx in tscv.split(X):
            fold_num += 1
            print(f"\nFold {fold_num}/{n_splits}")

            X_train, X_val = X.iloc[train_idx], X.iloc[val_idx]
            y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]

            # ==========================================
            # MODEL 1: XGBoost (Best for structured data)
            # ==========================================
            print("  Training XGBoost...")
            xgb_model = xgb.XGBClassifier(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                scale_pos_weight=len(y_train[y_train == 0]) / len(y_train[y_train == 1]),
                random_state=42,
                eval_metric='logloss'
            )

            xgb_model.fit(
                X_train, y_train,
                eval_set=[(X_val, y_val)],
                verbose=False
            )

            xgb_pred = xgb_model.predict_proba(X_val)[:, 1]
            cv_scores['xgboost'].append(roc_auc_score(y_val, xgb_pred))

            # ==========================================
            # MODEL 2: Random Forest (Robust to outliers)
            # ==========================================
            print("  Training Random Forest...")
            rf_model = RandomForestClassifier(
                n_estimators=200,
                max_depth=10,
                min_samples_split=20,
                min_samples_leaf=10,
                class_weight='balanced',
                random_state=42,
                n_jobs=-1
            )

            rf_model.fit(X_train, y_train)
            rf_pred = rf_model.predict_proba(X_val)[:, 1]
            cv_scores['random_forest'].append(roc_auc_score(y_val, rf_pred))

            # ==========================================
            # MODEL 3: Logistic Regression (Calibrated probabilities)
            # ==========================================
            print("  Training Logistic Regression...")
            lr_model = LogisticRegression(
                class_weight='balanced',
                max_iter=1000,
                random_state=42
            )

            # Calibrate probabilities
            calibrated_lr = CalibratedClassifierCV(lr_model, cv=3, method='sigmoid')
            calibrated_lr.fit(X_train, y_train)

            lr_pred = calibrated_lr.predict_proba(X_val)[:, 1]
            cv_scores['logistic'].append(roc_auc_score(y_val, lr_pred))

            # ==========================================
            # ENSEMBLE: Weighted average
            # ==========================================
            # Weights based on model strengths
            ensemble_pred = (
                0.45 * xgb_pred +      # XGBoost: Best overall
                0.35 * rf_pred +       # Random Forest: Stable
                0.20 * lr_pred         # Logistic: Well-calibrated
            )

            cv_scores['ensemble'].append(roc_auc_score(y_val, ensemble_pred))

        # Print cross-validation results
        print("\n" + "="*60)
        print("CROSS-VALIDATION RESULTS (ROC-AUC)")
        print("="*60)
        for model_name, scores in cv_scores.items():
            mean_score = np.mean(scores)
            std_score = np.std(scores)
            print(f"{model_name:15s}: {mean_score:.4f} ± {std_score:.4f}")

        # ==========================================
        # TRAIN FINAL MODELS ON FULL DATA
        # ==========================================
        print("\nTraining final models on full dataset...")

        # Final XGBoost
        self.models['xgboost'] = xgb.XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            scale_pos_weight=len(y[y == 0]) / len(y[y == 1]),
            random_state=42,
            eval_metric='logloss'
        )
        self.models['xgboost'].fit(X, y)

        # Final Random Forest
        self.models['random_forest'] = RandomForestClassifier(
            n_estimators=200,
            max_depth=10,
            min_samples_split=20,
            min_samples_leaf=10,
            class_weight='balanced',
            random_state=42,
            n_jobs=-1
        )
        self.models['random_forest'].fit(X, y)

        # Final Calibrated Logistic Regression
        lr_base = LogisticRegression(
            class_weight='balanced',
            max_iter=1000,
            random_state=42
        )
        self.models['logistic'] = CalibratedClassifierCV(lr_base, cv=3, method='sigmoid')
        self.models['logistic'].fit(X, y)

        # Store ensemble weights
        self.ensemble_weights = {
            'xgboost': 0.45,
            'random_forest': 0.35,
            'logistic': 0.20
        }

        # Store CV performance
        self.performance_metrics = {
            'cv_scores': cv_scores,
            'cv_mean': {k: np.mean(v) for k, v in cv_scores.items()},
            'cv_std': {k: np.std(v) for k, v in cv_scores.items()}
        }

        return self.performance_metrics

    def analyze_feature_importance(self, X: pd.DataFrame) -> pd.DataFrame:
        """
        Analyze feature importance from trained models

        Args:
            X: Feature matrix (for column names)

        Returns:
            DataFrame with feature importance scores
        """
        print("\nAnalyzing feature importance...")

        importance_scores = pd.DataFrame({
            'feature': X.columns
        })

        # XGBoost importance
        importance_scores['xgb_importance'] = self.models['xgboost'].feature_importances_

        # Random Forest importance
        importance_scores['rf_importance'] = self.models['random_forest'].feature_importances_

        # Logistic Regression coefficients (absolute values)
        lr_coef = np.abs(
            self.models['logistic'].calibrated_classifiers_[0].estimator.coef_[0]
        )
        importance_scores['lr_importance'] = lr_coef

        # Weighted ensemble importance
        importance_scores['ensemble_importance'] = (
            0.45 * importance_scores['xgb_importance'] +
            0.35 * importance_scores['rf_importance'] +
            0.20 * importance_scores['lr_importance']
        )

        # Sort by ensemble importance
        importance_scores = importance_scores.sort_values(
            'ensemble_importance',
            ascending=False
        )

        # Normalize to percentages
        importance_scores['importance_pct'] = (
            100 * importance_scores['ensemble_importance'] /
            importance_scores['ensemble_importance'].sum()
        )

        self.feature_importance = importance_scores

        # Print top 15 features
        print("\nTOP 15 MOST IMPORTANT FEATURES:")
        print("="*60)
        for idx, row in importance_scores.head(15).iterrows():
            print(f"{row['feature']:30s} {row['importance_pct']:6.2f}%")

        return importance_scores

    def predict(self, X: pd.DataFrame) -> np.ndarray:
        """
        Generate ensemble predictions

        Args:
            X: Feature matrix

        Returns:
            Array of default probabilities (0-1)
        """
        xgb_pred = self.models['xgboost'].predict_proba(X)[:, 1]
        rf_pred = self.models['random_forest'].predict_proba(X)[:, 1]
        lr_pred = self.models['logistic'].predict_proba(X)[:, 1]

        ensemble_pred = (
            self.ensemble_weights['xgboost'] * xgb_pred +
            self.ensemble_weights['random_forest'] * rf_pred +
            self.ensemble_weights['logistic'] * lr_pred
        )

        return ensemble_pred

    def evaluate_model(self, X: pd.DataFrame, y: pd.Series) -> Dict:
        """
        Comprehensive model evaluation

        Args:
            X: Feature matrix
            y: True labels

        Returns:
            Dictionary with evaluation metrics
        """
        print("\nEvaluating model performance...")

        y_pred_proba = self.predict(X)
        y_pred_binary = (y_pred_proba >= 0.5).astype(int)

        metrics = {
            'accuracy': accuracy_score(y, y_pred_binary),
            'precision': precision_score(y, y_pred_binary),
            'recall': recall_score(y, y_pred_binary),
            'roc_auc': roc_auc_score(y, y_pred_proba)
        }

        # Confusion matrix
        cm = confusion_matrix(y, y_pred_binary)
        metrics['confusion_matrix'] = {
            'true_negatives': int(cm[0, 0]),
            'false_positives': int(cm[0, 1]),
            'false_negatives': int(cm[1, 0]),
            'true_positives': int(cm[1, 1])
        }

        # Precision-Recall curve
        precision_curve, recall_curve, thresholds = precision_recall_curve(y, y_pred_proba)
        metrics['pr_curve'] = {
            'precision': precision_curve.tolist(),
            'recall': recall_curve.tolist(),
            'thresholds': thresholds.tolist()
        }

        print("\n" + "="*60)
        print("MODEL PERFORMANCE METRICS")
        print("="*60)
        print(f"Accuracy:  {metrics['accuracy']:.4f}")
        print(f"Precision: {metrics['precision']:.4f} (of predicted defaults, % correct)")
        print(f"Recall:    {metrics['recall']:.4f} (of actual defaults, % caught)")
        print(f"ROC-AUC:   {metrics['roc_auc']:.4f}")
        print("\nConfusion Matrix:")
        print(f"  TN: {metrics['confusion_matrix']['true_negatives']:4d}  |  FP: {metrics['confusion_matrix']['false_positives']:4d}")
        print(f"  FN: {metrics['confusion_matrix']['false_negatives']:4d}  |  TP: {metrics['confusion_matrix']['true_positives']:4d}")

        return metrics

    def save_model(self, output_dir: str = './models'):
        """
        Save trained model and metadata

        Args:
            output_dir: Directory to save models
        """
        os.makedirs(output_dir, exist_ok=True)

        model_path = os.path.join(output_dir, f'ensemble_model_{self.model_version}.joblib')

        # Save entire pipeline
        joblib.dump({
            'models': self.models,
            'ensemble_weights': self.ensemble_weights,
            'feature_importance': self.feature_importance,
            'performance_metrics': self.performance_metrics,
            'model_version': self.model_version,
            'trained_at': datetime.now().isoformat()
        }, model_path)

        print(f"\nModel saved to: {model_path}")

        # Save feature importance separately
        if self.feature_importance is not None:
            importance_path = os.path.join(
                output_dir,
                f'feature_importance_{self.model_version}.csv'
            )
            self.feature_importance.to_csv(importance_path, index=False)
            print(f"Feature importance saved to: {importance_path}")

        # Save to database
        save_model_metadata(
            model_version=self.model_version,
            model_path=model_path,
            performance_metrics=self.performance_metrics,
            feature_importance=self.feature_importance
        )

        return model_path


def main():
    """Main training pipeline"""
    print("="*60)
    print("EARLY WARNING SYSTEM - ML TRAINING PIPELINE")
    print("Target: 70% → 95% Prediction Accuracy")
    print("="*60)

    # Initialize pipeline
    pipeline = EarlyWarningMLPipeline()

    # Load data
    X, y = pipeline.load_training_data(min_days_ago=180)

    # Train ensemble model
    cv_metrics = pipeline.train_ensemble_model(X, y, n_splits=5)

    # Analyze feature importance
    feature_importance = pipeline.analyze_feature_importance(X)

    # Evaluate final model
    eval_metrics = pipeline.evaluate_model(X, y)

    # Save model
    model_path = pipeline.save_model(output_dir='./models')

    print("\n" + "="*60)
    print("TRAINING COMPLETE!")
    print("="*60)
    print(f"Model Version: {pipeline.model_version}")
    print(f"Cross-Validation ROC-AUC: {cv_metrics['cv_mean']['ensemble']:.4f}")
    print(f"Final Accuracy: {eval_metrics['accuracy']:.4f}")
    print(f"Model Path: {model_path}")

    return pipeline


if __name__ == '__main__':
    pipeline = main()

"""
Model Evaluation and Performance Tracking

Comprehensive evaluation of trained models including:
- Accuracy metrics
- Business impact analysis
- Calibration curves
- Feature importance analysis
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List
from sklearn.metrics import (
    roc_curve,
    auc,
    precision_recall_curve,
    confusion_matrix,
    classification_report
)
from sklearn.calibration import calibration_curve


def evaluate_model_performance(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    model_name: str = 'Model'
) -> Dict:
    """
    Comprehensive model performance evaluation

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        model_name: Name for reporting

    Returns:
        Dictionary with all metrics
    """
    y_pred_binary = (y_pred_proba >= 0.5).astype(int)

    # Basic metrics
    from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

    metrics = {
        'model_name': model_name,
        'accuracy': accuracy_score(y_true, y_pred_binary),
        'precision': precision_score(y_true, y_pred_binary, zero_division=0),
        'recall': recall_score(y_true, y_pred_binary, zero_division=0),
        'f1_score': f1_score(y_true, y_pred_binary, zero_division=0)
    }

    # ROC curve
    fpr, tpr, roc_thresholds = roc_curve(y_true, y_pred_proba)
    metrics['roc_auc'] = auc(fpr, tpr)
    metrics['roc_curve'] = {
        'fpr': fpr.tolist(),
        'tpr': tpr.tolist(),
        'thresholds': roc_thresholds.tolist()
    }

    # Precision-Recall curve
    precision, recall, pr_thresholds = precision_recall_curve(y_true, y_pred_proba)
    metrics['pr_curve'] = {
        'precision': precision.tolist(),
        'recall': recall.tolist(),
        'thresholds': pr_thresholds.tolist()
    }

    # Confusion matrix
    cm = confusion_matrix(y_true, y_pred_binary)
    metrics['confusion_matrix'] = {
        'tn': int(cm[0, 0]),
        'fp': int(cm[0, 1]),
        'fn': int(cm[1, 0]),
        'tp': int(cm[1, 1])
    }

    # False positive rate and false negative rate
    metrics['fpr_rate'] = metrics['confusion_matrix']['fp'] / (
        metrics['confusion_matrix']['fp'] + metrics['confusion_matrix']['tn']
    )
    metrics['fnr_rate'] = metrics['confusion_matrix']['fn'] / (
        metrics['confusion_matrix']['fn'] + metrics['confusion_matrix']['tp']
    )

    return metrics


def calculate_business_impact(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    avg_loan_amount: float = 50000,
    loss_rate_on_default: float = 0.30
) -> Dict:
    """
    Calculate business impact of predictions

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        avg_loan_amount: Average loan amount
        loss_rate_on_default: Expected loss rate on defaults

    Returns:
        Dictionary with business metrics
    """
    y_pred_binary = (y_pred_proba >= 0.5).astype(int)

    cm = confusion_matrix(y_true, y_pred_binary)
    tn, fp, fn, tp = cm.ravel()

    # Calculate costs
    cost_per_default = avg_loan_amount * loss_rate_on_default  # $15,000 typical loss

    # False negatives = missed defaults (highest cost)
    cost_missed_defaults = fn * cost_per_default

    # True positives = caught defaults (avoided losses)
    value_caught_defaults = tp * cost_per_default

    # False positives = unnecessary interventions (operational cost)
    cost_per_false_positive = 500  # Cost of unnecessary outreach
    cost_false_positives = fp * cost_per_false_positive

    # Net business value
    net_value = value_caught_defaults - cost_false_positives

    # ROI calculation
    total_possible_loss = (tp + fn) * cost_per_default
    roi = (net_value / total_possible_loss * 100) if total_possible_loss > 0 else 0

    return {
        'total_defaults': int(tp + fn),
        'caught_defaults': int(tp),
        'missed_defaults': int(fn),
        'false_alarms': int(fp),
        'catch_rate': tp / (tp + fn) if (tp + fn) > 0 else 0,
        'cost_missed_defaults': cost_missed_defaults,
        'value_caught_defaults': value_caught_defaults,
        'cost_false_positives': cost_false_positives,
        'net_business_value': net_value,
        'roi_percentage': roi,
        'avg_loan_amount': avg_loan_amount,
        'loss_rate_on_default': loss_rate_on_default
    }


def analyze_calibration(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    n_bins: int = 10
) -> Dict:
    """
    Analyze model calibration (are predicted probabilities accurate?)

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        n_bins: Number of bins for calibration curve

    Returns:
        Dictionary with calibration metrics
    """
    fraction_of_positives, mean_predicted_value = calibration_curve(
        y_true,
        y_pred_proba,
        n_bins=n_bins,
        strategy='uniform'
    )

    # Calculate calibration error (Expected Calibration Error - ECE)
    ece = np.mean(np.abs(fraction_of_positives - mean_predicted_value))

    return {
        'expected_calibration_error': ece,
        'calibration_curve': {
            'fraction_of_positives': fraction_of_positives.tolist(),
            'mean_predicted_value': mean_predicted_value.tolist()
        },
        'is_well_calibrated': ece < 0.1  # Threshold for good calibration
    }


def threshold_analysis(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    thresholds: List[float] = None
) -> pd.DataFrame:
    """
    Analyze performance at different prediction thresholds

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        thresholds: List of thresholds to evaluate

    Returns:
        DataFrame with metrics at each threshold
    """
    if thresholds is None:
        thresholds = [0.3, 0.4, 0.5, 0.6, 0.7]

    results = []

    for threshold in thresholds:
        y_pred_binary = (y_pred_proba >= threshold).astype(int)

        cm = confusion_matrix(y_true, y_pred_binary)
        tn, fp, fn, tp = cm.ravel()

        from sklearn.metrics import precision_score, recall_score, f1_score

        results.append({
            'threshold': threshold,
            'precision': precision_score(y_true, y_pred_binary, zero_division=0),
            'recall': recall_score(y_true, y_pred_binary, zero_division=0),
            'f1_score': f1_score(y_true, y_pred_binary, zero_division=0),
            'true_positives': int(tp),
            'false_positives': int(fp),
            'false_negatives': int(fn),
            'true_negatives': int(tn),
            'positive_predictions': int(tp + fp)
        })

    df = pd.DataFrame(results)
    return df


def time_based_evaluation(
    y_true: pd.Series,
    y_pred_proba: pd.Series,
    dates: pd.Series,
    period: str = 'M'
) -> pd.DataFrame:
    """
    Evaluate model performance over time

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        dates: Dates for each prediction
        period: Time period ('M' = monthly, 'Q' = quarterly)

    Returns:
        DataFrame with metrics by time period
    """
    df = pd.DataFrame({
        'date': dates,
        'y_true': y_true,
        'y_pred_proba': y_pred_proba,
        'y_pred_binary': (y_pred_proba >= 0.5).astype(int)
    })

    df['period'] = df['date'].dt.to_period(period)

    results = []

    for period_val, group in df.groupby('period'):
        from sklearn.metrics import accuracy_score, precision_score, recall_score, roc_auc_score

        if len(group) > 0 and group['y_true'].sum() > 0:
            metrics = {
                'period': str(period_val),
                'count': len(group),
                'actual_defaults': int(group['y_true'].sum()),
                'predicted_defaults': int(group['y_pred_binary'].sum()),
                'accuracy': accuracy_score(group['y_true'], group['y_pred_binary']),
                'precision': precision_score(group['y_true'], group['y_pred_binary'], zero_division=0),
                'recall': recall_score(group['y_true'], group['y_pred_binary'], zero_division=0),
                'roc_auc': roc_auc_score(group['y_true'], group['y_pred_proba'])
            }
            results.append(metrics)

    return pd.DataFrame(results)


def generate_evaluation_report(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    model_name: str = 'Early Warning Model'
) -> Dict:
    """
    Generate complete evaluation report

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        model_name: Model name for report

    Returns:
        Complete evaluation report dictionary
    """
    print(f"\n{'='*70}")
    print(f"MODEL EVALUATION REPORT: {model_name}")
    print(f"{'='*70}\n")

    # Performance metrics
    perf_metrics = evaluate_model_performance(y_true, y_pred_proba, model_name)

    print("PERFORMANCE METRICS:")
    print(f"  Accuracy:  {perf_metrics['accuracy']:.4f}")
    print(f"  Precision: {perf_metrics['precision']:.4f}")
    print(f"  Recall:    {perf_metrics['recall']:.4f}")
    print(f"  F1 Score:  {perf_metrics['f1_score']:.4f}")
    print(f"  ROC-AUC:   {perf_metrics['roc_auc']:.4f}")

    # Confusion matrix
    cm = perf_metrics['confusion_matrix']
    print(f"\nCONFUSION MATRIX:")
    print(f"              Predicted: NO    Predicted: YES")
    print(f"  Actual NO:  {cm['tn']:6d}         {cm['fp']:6d}")
    print(f"  Actual YES: {cm['fn']:6d}         {cm['tp']:6d}")

    # Business impact
    business_impact = calculate_business_impact(y_true, y_pred_proba)

    print(f"\nBUSINESS IMPACT:")
    print(f"  Total Defaults:          {business_impact['total_defaults']}")
    print(f"  Caught Defaults:         {business_impact['caught_defaults']} ({business_impact['catch_rate']*100:.1f}%)")
    print(f"  Missed Defaults:         {business_impact['missed_defaults']}")
    print(f"  False Alarms:            {business_impact['false_alarms']}")
    print(f"  Value (Avoided Losses):  ${business_impact['value_caught_defaults']:,.0f}")
    print(f"  Cost (False Positives):  ${business_impact['cost_false_positives']:,.0f}")
    print(f"  Net Business Value:      ${business_impact['net_business_value']:,.0f}")
    print(f"  ROI:                     {business_impact['roi_percentage']:.1f}%")

    # Calibration
    calibration = analyze_calibration(y_true, y_pred_proba)

    print(f"\nCALIBRATION:")
    print(f"  Expected Calibration Error: {calibration['expected_calibration_error']:.4f}")
    print(f"  Well Calibrated:            {calibration['is_well_calibrated']}")

    # Threshold analysis
    print(f"\nTHRESHOLD ANALYSIS:")
    threshold_df = threshold_analysis(y_true, y_pred_proba)
    print(threshold_df.to_string(index=False))

    print(f"\n{'='*70}\n")

    return {
        'performance_metrics': perf_metrics,
        'business_impact': business_impact,
        'calibration': calibration,
        'threshold_analysis': threshold_df.to_dict('records')
    }


def plot_evaluation_charts(
    y_true: np.ndarray,
    y_pred_proba: np.ndarray,
    output_path: str = './evaluation_charts.png'
):
    """
    Generate evaluation charts

    Args:
        y_true: True labels
        y_pred_proba: Predicted probabilities
        output_path: Path to save charts
    """
    fig, axes = plt.subplots(2, 2, figsize=(15, 12))

    # ROC Curve
    fpr, tpr, _ = roc_curve(y_true, y_pred_proba)
    roc_auc = auc(fpr, tpr)

    axes[0, 0].plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (AUC = {roc_auc:.2f})')
    axes[0, 0].plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    axes[0, 0].set_xlim([0.0, 1.0])
    axes[0, 0].set_ylim([0.0, 1.05])
    axes[0, 0].set_xlabel('False Positive Rate')
    axes[0, 0].set_ylabel('True Positive Rate')
    axes[0, 0].set_title('ROC Curve')
    axes[0, 0].legend(loc="lower right")
    axes[0, 0].grid(True, alpha=0.3)

    # Precision-Recall Curve
    precision, recall, _ = precision_recall_curve(y_true, y_pred_proba)

    axes[0, 1].plot(recall, precision, color='blue', lw=2)
    axes[0, 1].set_xlabel('Recall')
    axes[0, 1].set_ylabel('Precision')
    axes[0, 1].set_title('Precision-Recall Curve')
    axes[0, 1].grid(True, alpha=0.3)

    # Confusion Matrix Heatmap
    y_pred_binary = (y_pred_proba >= 0.5).astype(int)
    cm = confusion_matrix(y_true, y_pred_binary)

    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[1, 0],
                xticklabels=['No Default', 'Default'],
                yticklabels=['No Default', 'Default'])
    axes[1, 0].set_title('Confusion Matrix')
    axes[1, 0].set_ylabel('True Label')
    axes[1, 0].set_xlabel('Predicted Label')

    # Calibration Curve
    fraction_of_positives, mean_predicted_value = calibration_curve(
        y_true, y_pred_proba, n_bins=10
    )

    axes[1, 1].plot(mean_predicted_value, fraction_of_positives, "s-", label='Model')
    axes[1, 1].plot([0, 1], [0, 1], "k:", label='Perfectly calibrated')
    axes[1, 1].set_xlabel('Mean Predicted Probability')
    axes[1, 1].set_ylabel('Fraction of Positives')
    axes[1, 1].set_title('Calibration Curve')
    axes[1, 1].legend(loc="lower right")
    axes[1, 1].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"Evaluation charts saved to: {output_path}")

    plt.close()

"""
Feature Engineering for Early Warning System ML Model

Creates extended features from base indicators to improve prediction accuracy
from 70% baseline to 95% target.
"""

import pandas as pd
import numpy as np
from typing import Dict, List


def create_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Transform raw indicators into ML-ready features

    Args:
        df: DataFrame with base indicators

    Returns:
        DataFrame with engineered features
    """
    feature_df = df.copy()

    # ==========================================
    # FINANCIAL FEATURES
    # ==========================================

    # Sales momentum and trends
    feature_df['sales_mean_7d'] = df['sales_decline_14d'].rolling(7).mean()
    feature_df['sales_std_7d'] = df['sales_decline_14d'].rolling(7).std()
    feature_df['sales_trend'] = df['sales_decline_14d'].diff()
    feature_df['sales_acceleration'] = df['sales_decline_14d'].diff().diff()

    # Revenue volatility measures
    feature_df['revenue_cv'] = df['weekly_variance'] / (df['sales_mean_7d'] + 0.01)
    feature_df['revenue_range'] = df['weekly_variance'].rolling(4).max() - df['weekly_variance'].rolling(4).min()

    # Cash runway features
    feature_df['cash_velocity'] = df['days_cash_on_hand'].diff()
    feature_df['cash_burn_acceleration'] = df['days_cash_on_hand'].diff().diff()
    feature_df['cash_depletion_rate'] = -df['days_cash_on_hand'].diff() / (df['days_cash_on_hand'] + 1)

    # Cost structure features
    feature_df['opex_trend'] = df['opex_ratio'].diff()
    feature_df['opex_volatility'] = df['opex_ratio'].rolling(4).std()
    feature_df['gross_margin_proxy'] = 1 - df['opex_ratio']

    # ==========================================
    # OPERATIONAL FEATURES
    # ==========================================

    # Transaction patterns
    feature_df['transaction_velocity'] = df['transaction_decline'].diff()
    feature_df['transaction_consistency'] = 1 - df['transaction_decline'].rolling(7).std()
    feature_df['avg_transaction_value'] = df['sales_mean_7d'] / (df['transaction_decline'] + 0.01)

    # Operating rhythm
    feature_df['work_days_trend'] = df['work_days_per_week'].diff()
    feature_df['work_days_consistency'] = df['work_days_per_week'].rolling(4).std()
    feature_df['operational_commitment'] = df['work_days_per_week'] / 7.0

    # Payment patterns
    feature_df['payment_gap_trend'] = df['payment_cash_gap'].diff()
    feature_df['payment_coverage_ratio'] = df['days_cash_on_hand'] / 30.0

    # ==========================================
    # BEHAVIORAL FEATURES
    # ==========================================

    # Engagement patterns (if available in df)
    if 'app_engagement_score' in df.columns:
        feature_df['engagement_trend'] = df['app_engagement_score'].diff()
        feature_df['engagement_consistency'] = df['app_engagement_score'].rolling(7).std()

    if 'days_since_last_login' in df.columns:
        feature_df['login_frequency'] = 1 / (df['days_since_last_login'] + 1)
        feature_df['login_trend'] = df['days_since_last_login'].diff()

    # ==========================================
    # INTERACTION FEATURES
    # ==========================================

    # Sales vs Transaction patterns
    feature_df['sales_per_transaction'] = (
        df['sales_decline_14d'] / (df['transaction_decline'] + 0.01)
    )

    # Cash vs Sales relationship
    feature_df['cash_to_sales_ratio'] = (
        df['days_cash_on_hand'] / (df['sales_mean_7d'] + 0.01)
    )

    # Opex vs Cash efficiency
    feature_df['cost_efficiency'] = (
        df['opex_ratio'] * df['days_cash_on_hand']
    )

    # Combined risk indicators
    feature_df['tier1_risk_combined'] = (
        df['sales_decline_14d'] +
        df['weekly_variance'] +
        (1 / (df['days_cash_on_hand'] + 1))
    )

    feature_df['tier2_risk_combined'] = (
        df['opex_ratio'] +
        df['transaction_decline'] +
        (1 / (df['work_days_per_week'] + 1))
    )

    # ==========================================
    # TIME-BASED FEATURES
    # ==========================================

    if 'snapshot_date' in df.columns:
        df['snapshot_date'] = pd.to_datetime(df['snapshot_date'])
        feature_df['day_of_week'] = df['snapshot_date'].dt.dayofweek
        feature_df['week_of_year'] = df['snapshot_date'].dt.isocalendar().week
        feature_df['month'] = df['snapshot_date'].dt.month
        feature_df['is_weekend'] = (df['snapshot_date'].dt.dayofweek >= 5).astype(int)

    # ==========================================
    # EXTERNAL FACTORS (if available)
    # ==========================================

    if 'weather_severity' in df.columns:
        feature_df['weather_impact'] = df['weather_severity'] * df['sales_decline_14d']

    if 'local_event_count' in df.columns:
        feature_df['event_opportunity'] = df['local_event_count'] * df['work_days_per_week']

    if 'competitor_density' in df.columns:
        feature_df['competition_pressure'] = df['competitor_density'] / (df['sales_mean_7d'] + 0.01)

    # ==========================================
    # CLEAN UP
    # ==========================================

    # Fill NaN values from rolling/diff operations
    feature_df = feature_df.fillna(method='bfill').fillna(0)

    # Replace infinite values
    feature_df = feature_df.replace([np.inf, -np.inf], 0)

    return feature_df


def get_feature_categories() -> Dict[str, List[str]]:
    """
    Return feature groupings for analysis
    """
    return {
        'tier1_core': [
            'sales_decline_14d',
            'weekly_variance',
            'days_cash_on_hand'
        ],
        'tier2_core': [
            'opex_ratio',
            'transaction_decline',
            'work_days_per_week'
        ],
        'tier3_core': [
            'payment_cash_gap'
        ],
        'financial_engineered': [
            'sales_mean_7d',
            'sales_std_7d',
            'sales_trend',
            'sales_acceleration',
            'revenue_cv',
            'cash_velocity',
            'cash_burn_acceleration',
            'opex_trend',
            'gross_margin_proxy'
        ],
        'operational_engineered': [
            'transaction_velocity',
            'transaction_consistency',
            'avg_transaction_value',
            'work_days_trend',
            'operational_commitment'
        ],
        'interaction_features': [
            'sales_per_transaction',
            'cash_to_sales_ratio',
            'cost_efficiency',
            'tier1_risk_combined',
            'tier2_risk_combined'
        ]
    }


def select_top_features(
    feature_importance: pd.DataFrame,
    top_n: int = 30
) -> List[str]:
    """
    Select top N features by importance

    Args:
        feature_importance: DataFrame with 'feature' and 'importance' columns
        top_n: Number of top features to select

    Returns:
        List of feature names
    """
    return (
        feature_importance
        .nlargest(top_n, 'importance')['feature']
        .tolist()
    )


def validate_features(df: pd.DataFrame) -> Dict[str, any]:
    """
    Validate feature quality

    Returns:
        Dictionary with validation results
    """
    validation = {
        'total_features': len(df.columns),
        'null_counts': df.isnull().sum().to_dict(),
        'infinite_counts': np.isinf(df).sum().to_dict(),
        'zero_variance_features': df.columns[df.std() == 0].tolist(),
        'high_correlation_pairs': []
    }

    # Find highly correlated features (>0.95)
    corr_matrix = df.corr().abs()
    upper_triangle = corr_matrix.where(
        np.triu(np.ones(corr_matrix.shape), k=1).astype(bool)
    )

    for column in upper_triangle.columns:
        high_corr = upper_triangle[column][upper_triangle[column] > 0.95]
        if len(high_corr) > 0:
            for index in high_corr.index:
                validation['high_correlation_pairs'].append(
                    (column, index, upper_triangle[column][index])
                )

    return validation

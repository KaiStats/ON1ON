"""
Database connector for ML training pipeline
Connects to Supabase Postgres to load training data and save model metadata
"""

import os
import psycopg2
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, Optional
from dotenv import load_dotenv

load_dotenv()


def get_db_connection():
    """
    Create database connection to Supabase Postgres

    Returns:
        psycopg2 connection object
    """
    db_url = os.getenv('SUPABASE_DB_URL')

    if not db_url:
        raise ValueError("SUPABASE_DB_URL environment variable not set")

    conn = psycopg2.connect(db_url)
    return conn


def get_training_data(min_days_ago: int = 180) -> pd.DataFrame:
    """
    Load training snapshots with verified outcomes

    Args:
        min_days_ago: Minimum days back to load data

    Returns:
        DataFrame with training snapshots
    """
    conn = get_db_connection()

    cutoff_date = datetime.now() - timedelta(days=min_days_ago)

    query = """
        SELECT
            id,
            user_id,
            snapshot_date,
            payment_due_date,

            -- Core Tier 1 indicators
            sales_decline_14d,
            weekly_variance,
            days_cash_on_hand,

            -- Core Tier 2 indicators
            opex_ratio,
            transaction_decline,
            work_days_per_week,

            -- Core Tier 3 indicators
            payment_cash_gap,

            -- Extended financial features
            sales_mean_7d,
            sales_std_7d,
            sales_trend,
            revenue_cv,
            cash_velocity,
            opex_trend,
            gross_margin,

            -- Operational features
            transaction_count_avg,
            transaction_value_avg,
            location_consistency,
            operating_hours_avg,

            -- Behavioral features
            app_engagement_score,
            days_since_last_login,
            support_tickets_count,

            -- External factors
            weather_severity,
            local_event_count,
            competitor_density,

            -- Outcome
            actual_outcome,
            outcome_verified_date,
            used_for_training,
            model_version

        FROM ml_training_snapshots
        WHERE snapshot_date >= %s
        ORDER BY snapshot_date ASC
    """

    df = pd.read_sql_query(query, conn, params=(cutoff_date,))
    conn.close()

    return df


def save_model_metadata(
    model_version: str,
    model_path: str,
    performance_metrics: Dict,
    feature_importance: pd.DataFrame
) -> str:
    """
    Save trained model metadata to database

    Args:
        model_version: Model version identifier
        model_path: Path to saved model file
        performance_metrics: Performance metrics dictionary
        feature_importance: Feature importance DataFrame

    Returns:
        Model ID (uuid)
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    # Insert model record
    insert_query = """
        INSERT INTO ml_models (
            model_version,
            model_type,
            trained_at,
            training_data_size,
            cv_roc_auc,
            test_accuracy,
            test_precision,
            test_recall,
            model_file_path,
            ensemble_weights,
            feature_count,
            is_production
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
        )
        RETURNING id
    """

    cursor.execute(insert_query, (
        model_version,
        'ensemble_xgb_rf_lr',
        datetime.now(),
        performance_metrics.get('training_size', 0),
        performance_metrics.get('cv_mean', {}).get('ensemble', 0.0),
        performance_metrics.get('accuracy', 0.0),
        performance_metrics.get('precision', 0.0),
        performance_metrics.get('recall', 0.0),
        model_path,
        performance_metrics.get('ensemble_weights', {}),
        len(feature_importance) if feature_importance is not None else 0,
        False  # Not production until manually promoted
    ))

    model_id = cursor.fetchone()[0]

    # Insert feature importance records
    if feature_importance is not None:
        for _, row in feature_importance.iterrows():
            cursor.execute("""
                INSERT INTO ml_feature_importance (
                    model_version,
                    feature_name,
                    importance_score,
                    feature_category
                ) VALUES (%s, %s, %s, %s)
            """, (
                model_version,
                row['feature'],
                float(row['ensemble_importance']),
                categorize_feature(row['feature'])
            ))

    conn.commit()
    cursor.close()
    conn.close()

    print(f"Model metadata saved to database (ID: {model_id})")

    return model_id


def categorize_feature(feature_name: str) -> str:
    """
    Categorize feature by name

    Args:
        feature_name: Feature column name

    Returns:
        Category string
    """
    if 'sales' in feature_name or 'revenue' in feature_name:
        return 'financial'
    elif 'transaction' in feature_name:
        return 'operational'
    elif 'cash' in feature_name or 'payment' in feature_name:
        return 'financial'
    elif 'opex' in feature_name or 'expense' in feature_name:
        return 'financial'
    elif 'work_days' in feature_name or 'location' in feature_name:
        return 'operational'
    elif 'engagement' in feature_name or 'login' in feature_name:
        return 'behavioral'
    elif 'weather' in feature_name or 'event' in feature_name or 'competitor' in feature_name:
        return 'external'
    else:
        return 'other'


def mark_snapshot_used_for_training(snapshot_ids: list, model_version: str):
    """
    Mark snapshots as used for training

    Args:
        snapshot_ids: List of snapshot IDs
        model_version: Model version they were used for
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE ml_training_snapshots
        SET used_for_training = true,
            model_version = %s
        WHERE id = ANY(%s)
    """, (model_version, snapshot_ids))

    conn.commit()
    cursor.close()
    conn.close()


def get_latest_production_model() -> Optional[Dict]:
    """
    Get the latest production model metadata

    Returns:
        Dictionary with model metadata or None
    """
    conn = get_db_connection()

    query = """
        SELECT
            id,
            model_version,
            model_type,
            trained_at,
            cv_roc_auc,
            test_accuracy,
            model_file_path,
            ensemble_weights
        FROM ml_models
        WHERE is_production = true
        ORDER BY trained_at DESC
        LIMIT 1
    """

    df = pd.read_sql_query(query, conn)
    conn.close()

    if len(df) == 0:
        return None

    return df.iloc[0].to_dict()


def update_outcome_tracking(
    user_id: str,
    prediction_date: datetime,
    predicted_probability: float,
    actual_outcome: str
):
    """
    Track prediction accuracy for continuous learning

    Args:
        user_id: User identifier
        prediction_date: When prediction was made
        predicted_probability: Predicted default probability
        actual_outcome: Actual outcome (DEFAULT or NO_DEFAULT)
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO outcome_tracking (
            user_id,
            prediction_date,
            predicted_default_probability,
            predicted_outcome,
            actual_outcome,
            outcome_verified_date,
            prediction_correct
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s
        )
    """, (
        user_id,
        prediction_date,
        predicted_probability,
        'DEFAULT' if predicted_probability >= 0.5 else 'NO_DEFAULT',
        actual_outcome,
        datetime.now(),
        (predicted_probability >= 0.5) == (actual_outcome == 'DEFAULT')
    ))

    conn.commit()
    cursor.close()
    conn.close()

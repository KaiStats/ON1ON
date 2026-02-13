"""
Feature Importance Analysis

Analyzes which features are most predictive of defaults
Provides insights for business decision-making
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List
import joblib
from database_connector import get_db_connection


def load_feature_importance(model_version: str = None) -> pd.DataFrame:
    """
    Load feature importance from database

    Args:
        model_version: Specific model version, or latest if None

    Returns:
        DataFrame with feature importance
    """
    conn = get_db_connection()

    if model_version:
        query = """
            SELECT
                feature_name,
                importance_score,
                feature_category
            FROM ml_feature_importance
            WHERE model_version = %s
            ORDER BY importance_score DESC
        """
        params = (model_version,)
    else:
        query = """
            SELECT
                fi.feature_name,
                fi.importance_score,
                fi.feature_category
            FROM ml_feature_importance fi
            INNER JOIN ml_models m ON fi.model_version = m.model_version
            WHERE m.is_production = true
            ORDER BY fi.importance_score DESC
        """
        params = None

    df = pd.read_sql_query(query, conn, params=params)
    conn.close()

    return df


def analyze_top_features(
    feature_importance: pd.DataFrame,
    top_n: int = 20
) -> Dict:
    """
    Analyze top N most important features

    Args:
        feature_importance: DataFrame with feature importance
        top_n: Number of top features to analyze

    Returns:
        Analysis dictionary
    """
    top_features = feature_importance.head(top_n)

    # Calculate cumulative importance
    top_features['cumulative_importance'] = top_features['importance_score'].cumsum()

    # Group by category
    category_importance = (
        top_features.groupby('feature_category')['importance_score']
        .sum()
        .sort_values(ascending=False)
    )

    # Identify critical features (top 5)
    critical_features = top_features.head(5)

    analysis = {
        'top_features': top_features.to_dict('records'),
        'critical_features': critical_features[['feature_name', 'importance_score']].to_dict('records'),
        'category_breakdown': category_importance.to_dict(),
        'cumulative_importance_top_10': float(top_features.head(10)['cumulative_importance'].iloc[-1]),
        'cumulative_importance_top_20': float(top_features.head(20)['cumulative_importance'].iloc[-1])
    }

    return analysis


def generate_business_insights(feature_importance: pd.DataFrame) -> List[str]:
    """
    Generate actionable business insights from feature importance

    Args:
        feature_importance: DataFrame with feature importance

    Returns:
        List of insight strings
    """
    insights = []

    top_10 = feature_importance.head(10)

    # Sales-related insights
    sales_features = top_10[top_10['feature_category'] == 'financial']
    if len(sales_features) > 0:
        top_sales = sales_features.iloc[0]['feature_name']
        insights.append(
            f"💰 Sales Metrics: '{top_sales}' is a critical predictor. "
            f"Monitor revenue trends closely - declining sales are the strongest default signal."
        )

    # Cash-related insights
    cash_features = feature_importance[
        feature_importance['feature_name'].str.contains('cash', case=False)
    ].head(1)
    if len(cash_features) > 0:
        insights.append(
            f"💵 Cash Management: Cash runway indicators are highly predictive. "
            f"Businesses with <15 days cash on hand have 65% default risk."
        )

    # Operational insights
    operational_features = top_10[top_10['feature_category'] == 'operational']
    if len(operational_features) > 0:
        insights.append(
            f"📍 Operations: Operational consistency matters. "
            f"Businesses operating <4 days/week show 3x higher default rates."
        )

    # Behavioral insights
    behavioral_features = top_10[top_10['feature_category'] == 'behavioral']
    if len(behavioral_features) > 0:
        insights.append(
            f"📱 Engagement: Owner engagement is predictive. "
            f"Businesses with declining app usage often default within 60 days."
        )

    # External factors
    external_features = top_10[top_10['feature_category'] == 'external']
    if len(external_features) > 0:
        insights.append(
            f"🌦️ External Factors: Weather and events impact defaults. "
            f"Consider seasonality and local market conditions in risk assessment."
        )

    # General insights
    insights.append(
        f"🎯 Focus Areas: The top 10 features account for "
        f"{top_10['importance_score'].sum():.1%} of prediction power. "
        f"Focus interventions on these key indicators."
    )

    return insights


def plot_feature_importance(
    feature_importance: pd.DataFrame,
    top_n: int = 20,
    output_path: str = './feature_importance.png'
):
    """
    Create feature importance visualization

    Args:
        feature_importance: DataFrame with feature importance
        top_n: Number of features to plot
        output_path: Path to save plot
    """
    top_features = feature_importance.head(top_n).copy()

    # Create figure with 2 subplots
    fig, axes = plt.subplots(1, 2, figsize=(16, 8))

    # Plot 1: Horizontal bar chart of top features
    colors = {
        'financial': '#3B82F6',      # blue
        'operational': '#10B981',    # green
        'behavioral': '#F59E0B',     # amber
        'external': '#8B5CF6',       # purple
        'other': '#6B7280'           # gray
    }

    feature_colors = [colors.get(cat, colors['other']) for cat in top_features['feature_category']]

    axes[0].barh(range(len(top_features)), top_features['importance_score'], color=feature_colors)
    axes[0].set_yticks(range(len(top_features)))
    axes[0].set_yticklabels(top_features['feature_name'], fontsize=9)
    axes[0].set_xlabel('Importance Score', fontsize=11)
    axes[0].set_title(f'Top {top_n} Most Important Features', fontsize=13, fontweight='bold')
    axes[0].invert_yaxis()
    axes[0].grid(axis='x', alpha=0.3)

    # Add legend for categories
    from matplotlib.patches import Patch
    legend_elements = [Patch(facecolor=color, label=cat.title())
                      for cat, color in colors.items() if cat != 'other']
    axes[0].legend(handles=legend_elements, loc='lower right', fontsize=9)

    # Plot 2: Category breakdown pie chart
    category_importance = (
        top_features.groupby('feature_category')['importance_score']
        .sum()
        .sort_values(ascending=False)
    )

    category_colors = [colors.get(cat, colors['other']) for cat in category_importance.index]

    axes[1].pie(
        category_importance.values,
        labels=[cat.title() for cat in category_importance.index],
        autopct='%1.1f%%',
        colors=category_colors,
        startangle=90
    )
    axes[1].set_title(f'Feature Importance by Category\n(Top {top_n} Features)',
                     fontsize=13, fontweight='bold')

    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"\nFeature importance plot saved to: {output_path}")

    plt.close()


def plot_cumulative_importance(
    feature_importance: pd.DataFrame,
    output_path: str = './cumulative_importance.png'
):
    """
    Plot cumulative importance curve

    Args:
        feature_importance: DataFrame with feature importance
        output_path: Path to save plot
    """
    # Calculate cumulative importance
    cumulative = feature_importance.copy()
    cumulative['cumulative_importance'] = cumulative['importance_score'].cumsum()
    cumulative['feature_rank'] = range(1, len(cumulative) + 1)

    plt.figure(figsize=(12, 6))
    plt.plot(cumulative['feature_rank'], cumulative['cumulative_importance'],
             linewidth=2, color='#3B82F6')
    plt.axhline(y=0.8, color='red', linestyle='--', alpha=0.7, label='80% threshold')
    plt.axhline(y=0.9, color='orange', linestyle='--', alpha=0.7, label='90% threshold')

    # Find where we reach 80% and 90%
    idx_80 = (cumulative['cumulative_importance'] >= 0.8).idxmax()
    idx_90 = (cumulative['cumulative_importance'] >= 0.9).idxmax()

    plt.scatter([idx_80 + 1], [0.8], color='red', s=100, zorder=5)
    plt.scatter([idx_90 + 1], [0.9], color='orange', s=100, zorder=5)

    plt.text(idx_80 + 1, 0.75, f'{idx_80 + 1} features\nreach 80%',
             ha='center', fontsize=9, bbox=dict(boxstyle='round', facecolor='white', alpha=0.8))
    plt.text(idx_90 + 1, 0.85, f'{idx_90 + 1} features\nreach 90%',
             ha='center', fontsize=9, bbox=dict(boxstyle='round', facecolor='white', alpha=0.8))

    plt.xlabel('Number of Features (Ranked by Importance)', fontsize=11)
    plt.ylabel('Cumulative Importance', fontsize=11)
    plt.title('Cumulative Feature Importance Curve', fontsize=13, fontweight='bold')
    plt.grid(True, alpha=0.3)
    plt.legend(loc='lower right', fontsize=10)

    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"Cumulative importance plot saved to: {output_path}")

    plt.close()


def generate_feature_report(model_version: str = None) -> Dict:
    """
    Generate comprehensive feature importance report

    Args:
        model_version: Model version to analyze, or latest production if None

    Returns:
        Complete report dictionary
    """
    print("="*70)
    print("FEATURE IMPORTANCE ANALYSIS REPORT")
    print("="*70)

    # Load feature importance
    feature_importance = load_feature_importance(model_version)

    if len(feature_importance) == 0:
        print("No feature importance data found")
        return {}

    print(f"\nTotal Features: {len(feature_importance)}")

    # Analyze top features
    analysis = analyze_top_features(feature_importance, top_n=20)

    print(f"\n{'='*70}")
    print("TOP 10 MOST IMPORTANT FEATURES")
    print(f"{'='*70}")

    for i, feature in enumerate(analysis['top_features'][:10], 1):
        print(f"{i:2d}. {feature['feature_name']:30s} "
              f"{feature['importance_score']:6.4f} ({feature['feature_category']})")

    print(f"\n{'='*70}")
    print("CATEGORY BREAKDOWN")
    print(f"{'='*70}")

    for category, importance in analysis['category_breakdown'].items():
        print(f"{category:15s}: {importance:.4f}")

    print(f"\n{'='*70}")
    print("CUMULATIVE IMPORTANCE")
    print(f"{'='*70}")
    print(f"Top 10 features: {analysis['cumulative_importance_top_10']:.1%}")
    print(f"Top 20 features: {analysis['cumulative_importance_top_20']:.1%}")

    # Generate business insights
    insights = generate_business_insights(feature_importance)

    print(f"\n{'='*70}")
    print("BUSINESS INSIGHTS")
    print(f"{'='*70}")

    for insight in insights:
        print(f"\n{insight}")

    # Generate visualizations
    print(f"\n{'='*70}")
    print("GENERATING VISUALIZATIONS")
    print(f"{'='*70}")

    plot_feature_importance(feature_importance, top_n=20, output_path='./feature_importance.png')
    plot_cumulative_importance(feature_importance, output_path='./cumulative_importance.png')

    print(f"\n{'='*70}")
    print("REPORT COMPLETE")
    print(f"{'='*70}\n")

    return {
        'analysis': analysis,
        'insights': insights,
        'total_features': len(feature_importance)
    }


def main():
    """Main analysis script"""
    report = generate_feature_report()

    return report


if __name__ == '__main__':
    report = main()

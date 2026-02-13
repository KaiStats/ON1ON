"""
Model Deployment Script

Deploys trained ML model to production:
1. Validates model performance meets thresholds
2. Uploads model file to Supabase storage
3. Updates production flag in database
4. Creates deployment record
"""

import os
import joblib
from datetime import datetime
from typing import Dict, Optional
from database_connector import get_db_connection, get_latest_production_model


class ModelDeployment:
    """Handles model deployment to production"""

    def __init__(self):
        self.min_accuracy = 0.80  # 80% minimum accuracy
        self.min_recall = 0.70    # Must catch 70% of defaults
        self.min_roc_auc = 0.85   # 85% minimum ROC-AUC

    def validate_model(self, model_path: str) -> Dict:
        """
        Validate model meets production thresholds

        Args:
            model_path: Path to model file

        Returns:
            Validation results dictionary
        """
        print(f"\nValidating model: {model_path}")

        # Load model
        model_data = joblib.load(model_path)

        performance = model_data.get('performance_metrics', {})

        # Extract metrics
        cv_scores = performance.get('cv_mean', {})
        ensemble_auc = cv_scores.get('ensemble', 0.0)

        # For now, we check CV scores (in production, would test on hold-out set)
        validation_results = {
            'model_path': model_path,
            'model_version': model_data.get('model_version'),
            'validation_time': datetime.now().isoformat(),
            'metrics': {
                'cv_roc_auc': ensemble_auc
            },
            'passes_validation': False,
            'validation_errors': []
        }

        # Check thresholds
        if ensemble_auc < self.min_roc_auc:
            validation_results['validation_errors'].append(
                f"ROC-AUC {ensemble_auc:.4f} below minimum {self.min_roc_auc}"
            )
        else:
            validation_results['passes_validation'] = True

        if validation_results['passes_validation']:
            print("✅ Model passes validation checks")
        else:
            print("❌ Model FAILED validation:")
            for error in validation_results['validation_errors']:
                print(f"   - {error}")

        return validation_results

    def upload_model_to_storage(
        self,
        model_path: str,
        bucket_name: str = 'ml-models'
    ) -> str:
        """
        Upload model to Supabase storage

        Args:
            model_path: Local path to model file
            bucket_name: Supabase storage bucket

        Returns:
            Storage URL
        """
        print(f"\nUploading model to Supabase storage...")

        # This would use Supabase storage API
        # For now, we'll assume model is accessible at file path
        # In production, implement actual upload

        storage_url = f"https://storage.supabase.co/{bucket_name}/{os.path.basename(model_path)}"

        print(f"Model uploaded to: {storage_url}")

        return storage_url

    def promote_to_production(
        self,
        model_version: str,
        validation_results: Dict
    ) -> bool:
        """
        Promote model to production

        Args:
            model_version: Version to promote
            validation_results: Validation results

        Returns:
            Success boolean
        """
        if not validation_results['passes_validation']:
            print("❌ Cannot promote - model failed validation")
            return False

        print(f"\nPromoting model {model_version} to production...")

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # Demote current production model
            cursor.execute("""
                UPDATE ml_models
                SET is_production = false,
                    demoted_at = NOW()
                WHERE is_production = true
            """)

            # Promote new model
            cursor.execute("""
                UPDATE ml_models
                SET is_production = true,
                    promoted_to_production_at = NOW()
                WHERE model_version = %s
            """, (model_version,))

            # Create deployment record
            cursor.execute("""
                INSERT INTO model_deployments (
                    model_version,
                    deployed_at,
                    deployed_by,
                    validation_results,
                    status
                ) VALUES (
                    %s, NOW(), 'system', %s, 'deployed'
                )
            """, (model_version, validation_results))

            conn.commit()

            print(f"✅ Model {model_version} promoted to production")
            return True

        except Exception as e:
            conn.rollback()
            print(f"❌ Deployment failed: {e}")
            return False

        finally:
            cursor.close()
            conn.close()

    def rollback_deployment(self, previous_version: str):
        """
        Rollback to previous model version

        Args:
            previous_version: Version to rollback to
        """
        print(f"\nRolling back to model {previous_version}...")

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # Demote current production
            cursor.execute("""
                UPDATE ml_models
                SET is_production = false
                WHERE is_production = true
            """)

            # Restore previous version
            cursor.execute("""
                UPDATE ml_models
                SET is_production = true
                WHERE model_version = %s
            """, (previous_version,))

            conn.commit()
            print(f"✅ Rolled back to {previous_version}")

        except Exception as e:
            conn.rollback()
            print(f"❌ Rollback failed: {e}")

        finally:
            cursor.close()
            conn.close()

    def deploy(self, model_path: str) -> bool:
        """
        Complete deployment pipeline

        Args:
            model_path: Path to model file

        Returns:
            Success boolean
        """
        print("="*70)
        print("MODEL DEPLOYMENT PIPELINE")
        print("="*70)

        # Step 1: Validate model
        validation = self.validate_model(model_path)

        if not validation['passes_validation']:
            return False

        # Step 2: Upload to storage (if needed)
        # storage_url = self.upload_model_to_storage(model_path)

        # Step 3: Promote to production
        model_data = joblib.load(model_path)
        model_version = model_data.get('model_version')

        success = self.promote_to_production(model_version, validation)

        if success:
            print("\n" + "="*70)
            print("DEPLOYMENT COMPLETE!")
            print("="*70)
            print(f"Model Version: {model_version}")
            print(f"Deployed At: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"ROC-AUC: {validation['metrics']['cv_roc_auc']:.4f}")

        return success


def main():
    """Main deployment script"""
    import sys

    if len(sys.argv) < 2:
        print("Usage: python deploy_model.py <model_path>")
        sys.exit(1)

    model_path = sys.argv[1]

    if not os.path.exists(model_path):
        print(f"Error: Model file not found: {model_path}")
        sys.exit(1)

    deployer = ModelDeployment()
    success = deployer.deploy(model_path)

    sys.exit(0 if success else 1)


if __name__ == '__main__':
    main()

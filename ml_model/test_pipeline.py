import os
import sys

def verify_pipeline():
    print("--- Verifying Machine Learning Pipeline ---")
    
    # 1. Run dataset generator
    try:
        from dataset_generator import generate_addiction_dataset
        print("Generating dataset...")
        df = generate_addiction_dataset(num_samples=100)
        assert df.shape[0] == 100, "Dataset generation failed: incorrect row count"
        assert 'severity' in df.columns, "Dataset generation failed: missing 'severity'"
        assert 'recovery_time' in df.columns, "Dataset generation failed: missing 'recovery_time'"
        print("Dataset generator verified successfully.")
    except Exception as e:
        print(f"Error during dataset generator verification: {e}")
        return False
        
    # 2. Run model training
    try:
        import train
        print("\nRunning training script on small scale...")
        # We modify global variables or run main with small data
        # To avoid editing train.py, we can just run it since it has low estimators and runs quickly
        train.main()
        
        # Verify files were created
        expected_files = [
            os.path.join('ml_model', 'addiction_dataset.csv'),
            os.path.join('ml_model', 'addiction_models.json'),
            os.path.join('backend', 'severity_classifier.joblib'),
            os.path.join('backend', 'recovery_regressor.joblib'),
            os.path.join('frontend', 'src', 'utils', 'addiction_models.json')
        ]
        
        for f in expected_files:
            if not os.path.exists(f):
                print(f"Error: Missing output file {f}")
                return False
            else:
                print(f"Output file found: {f}")
                
        print("\nAll output files verified successfully.")
        print("--- Machine Learning Pipeline Verification: PASSED ---")
        return True
    except Exception as e:
        print(f"Error during training pipeline verification: {e}")
        return False

if __name__ == '__main__':
    success = verify_pipeline()
    sys.exit(0 if success else 1)

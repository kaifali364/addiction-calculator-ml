import pandas as pd
import numpy as np
import os
import json
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import accuracy_score, classification_report, mean_squared_error, r2_score

def serialize_decision_tree(tree, feature_names, is_classifier=True):
    """
    Recursively serializes a scikit-learn DecisionTree structure to a dictionary.
    """
    feature_names_list = list(feature_names)
    
    def recurse(node):
        # -2 is the constant for leaf nodes in scikit-learn tree structure
        if tree.feature[node] != -2:
            return {
                "feature": feature_names_list[tree.feature[node]],
                "threshold": float(tree.threshold[node]),
                "left": recurse(tree.children_left[node]),
                "right": recurse(tree.children_right[node])
            }
        else:
            # Leaf node
            if is_classifier:
                # Value is an array of shape (1, n_classes) containing class counts/proportions
                return {"value": tree.value[node][0].tolist()}
            else:
                # Value is an array of shape (1, 1) containing the regression value
                return {"value": float(tree.value[node][0][0])}
                
    return recurse(0)

def serialize_random_forest(rf_model, feature_names, is_classifier=True):
    """
    Serializes all decision trees in a Random Forest.
    """
    forest = []
    for estimator in rf_model.estimators_:
        forest.append(serialize_decision_tree(estimator.tree_, feature_names, is_classifier))
    return forest

def main():
    # Make sure we have the dataset
    dataset_path = os.path.join('ml_model', 'addiction_dataset.csv')
    if not os.path.exists(dataset_path):
        print("Dataset not found. Generating...")
        from dataset_generator import generate_addiction_dataset
        df = generate_addiction_dataset()
        os.makedirs('ml_model', exist_ok=True)
        df.to_csv(dataset_path, index=False)
    else:
        df = pd.read_csv(dataset_path)
        
    print(f"Loaded dataset with {df.shape[0]} samples.")
    
    # Define features and targets
    feature_cols = [
        'addiction_type', 'frequency_use', 'impact_sleep', 'financial_cost',
        'social_withdrawal', 'work_academic_impact', 'craving_intensity',
        'failed_quit_attempts', 'tolerance_level', 'withdrawal_symptoms'
    ]
    
    X = df[feature_cols]
    y_severity = df['severity']
    y_recovery = df['recovery_time']
    
    # Train-test split
    X_train, X_test, y_sev_train, y_sev_test, y_rec_train, y_rec_test = train_test_split(
        X, y_severity, y_recovery, test_size=0.2, random_state=42
    )
    
    print("\n--- Training Severity Classifier (Random Forest) ---")
    # Using small max_depth and n_estimators to keep the exported JSON size reasonable
    clf = RandomForestClassifier(n_estimators=30, max_depth=8, random_state=42)
    clf.fit(X_train, y_sev_train)
    
    clf_preds = clf.predict(X_test)
    clf_acc = accuracy_score(y_sev_test, clf_preds)
    print(f"Severity Classifier Accuracy: {clf_acc:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_sev_test, clf_preds, target_names=['Mild', 'Moderate', 'Severe']))
    
    print("\n--- Training Recovery Regressor (Random Forest) ---")
    reg = RandomForestRegressor(n_estimators=30, max_depth=8, random_state=42)
    reg.fit(X_train, y_rec_train)
    
    reg_preds = reg.predict(X_test)
    reg_mse = mean_squared_error(y_rec_test, reg_preds)
    reg_r2 = r2_score(y_rec_test, reg_preds)
    print(f"Recovery Regressor Mean Squared Error: {reg_mse:.4f}")
    print(f"Recovery Regressor R2 Score: {reg_r2:.4f}")
    
    # Export standard joblib models for Python backend
    print("\nSaving joblib models for FastAPI backend...")
    os.makedirs('backend', exist_ok=True)
    joblib.dump(clf, os.path.join('backend', 'severity_classifier.joblib'))
    joblib.dump(reg, os.path.join('backend', 'recovery_regressor.joblib'))
    print("Joblib models saved to backend/")
    
    # Export JSON representations for Client-Side JS Execution
    print("\nExporting models to JSON for React client-side evaluation...")
    serialized_classifier = serialize_random_forest(clf, feature_cols, is_classifier=True)
    serialized_regressor = serialize_random_forest(reg, feature_cols, is_classifier=False)
    
    models_json = {
        "features": feature_cols,
        "classes": ["Mild", "Moderate", "Severe"],
        "classifier": serialized_classifier,
        "regressor": serialized_regressor
    }
    
    # Save in ml_model
    with open(os.path.join('ml_model', 'addiction_models.json'), 'w') as f:
        json.dump(models_json, f, indent=2)
    print("JSON models saved to ml_model/addiction_models.json")
    
    # Also save inside frontend src/utils if the path exists
    frontend_utils_dir = os.path.join('frontend', 'src', 'utils')
    os.makedirs(frontend_utils_dir, exist_ok=True)
    with open(os.path.join(frontend_utils_dir, 'addiction_models.json'), 'w') as f:
        json.dump(models_json, f, indent=2)
    print("JSON models copied to frontend/src/utils/addiction_models.json")

if __name__ == '__main__':
    main()

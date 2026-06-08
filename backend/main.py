import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np

app = FastAPI(
    title="Aegis Addiction Calculator ML API",
    description="Machine Learning prediction service for analyzing addiction severity & recovery windows.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML models
CLF_PATH = os.path.join(os.path.dirname(__file__), "severity_classifier.joblib")
REG_PATH = os.path.join(os.path.dirname(__file__), "recovery_regressor.joblib")

clf_model = None
reg_model = None

@app.on_event("startup")
def load_models():
    global clf_model, reg_model
    if os.path.exists(CLF_PATH) and os.path.exists(REG_PATH):
        try:
            clf_model = joblib.load(CLF_PATH)
            reg_model = joblib.load(REG_PATH)
            print("Successfully loaded ML models from disk.")
        except Exception as e:
            print(f"Error loading models: {e}")
    else:
        print(f"Models not found at path: {CLF_PATH} or {REG_PATH}. Make sure to run the training script first.")

class PredictionInput(BaseModel):
    addiction_type: int = Field(..., ge=0, le=5, description="0: Nicotine, 1: Alcohol, 2: Gaming, 3: Screen Time, 4: Caffeine, 5: Sugar")
    frequency_use: int = Field(..., ge=0, le=7, description="Days per week")
    impact_sleep: int = Field(..., ge=0, le=4, description="Hours of sleep lost per night")
    financial_cost: float = Field(..., ge=0.0, description="Weekly spend in USD")
    social_withdrawal: int = Field(..., ge=0, le=3, description="0 (None) to 3 (Severe)")
    work_academic_impact: int = Field(..., ge=0, le=3, description="0 (None) to 3 (Severe)")
    craving_intensity: int = Field(..., ge=1, le=5, description="1 (Low) to 5 (High)")
    failed_quit_attempts: int = Field(..., ge=0, le=5, description="Attempts in past year")
    tolerance_level: int = Field(..., ge=0, le=2, description="0 (None) to 2 (High)")
    withdrawal_symptoms: int = Field(..., ge=0, le=3, description="0 (None) to 3 (Severe)")

class PredictionOutput(BaseModel):
    severity_index: int
    severity_class: str
    recovery_weeks: int
    probabilities: list[float]

@app.post("/predict", response_model=PredictionOutput)
def predict(payload: PredictionInput):
    global clf_model, reg_model
    
    # Check if models are loaded. If not, try loading again or raise error
    if clf_model is None or reg_model is None:
        load_models()
        if clf_model is None or reg_model is None:
            raise HTTPException(
                status_code=503,
                detail="Machine learning models are currently unavailable. Run the training script first."
            )
            
    # Format inputs into a 2D array for scikit-learn
    features = np.array([[
        payload.addiction_type,
        payload.frequency_use,
        payload.impact_sleep,
        payload.financial_cost,
        payload.social_withdrawal,
        payload.work_academic_impact,
        payload.craving_intensity,
        payload.failed_quit_attempts,
        payload.tolerance_level,
        payload.withdrawal_symptoms
    ]])
    
    try:
        # Run classification
        severity_idx = int(clf_model.predict(features)[0])
        probabilities = clf_model.predict_proba(features)[0].tolist()
        severity_classes = ["Mild", "Moderate", "Severe"]
        severity_class = severity_classes[severity_idx]
        
        # Run regression
        recovery_weeks = int(np.round(reg_model.predict(features)[0]))
        recovery_weeks = max(1, recovery_weeks)  # Ensure at least 1 week
        
        return PredictionOutput(
            severity_index=severity_idx,
            severity_class=severity_class,
            recovery_weeks=recovery_weeks,
            probabilities=probabilities
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference execution failed: {str(e)}")

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "models_loaded": (clf_model is not None and reg_model is not None)
    }

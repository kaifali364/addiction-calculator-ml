# Aegis | Machine Learning Addiction Calculator

Aegis is an interactive, privacy-first web application designed to help users assess behavioral and substance habits using Machine Learning models. Built using **React + Vanilla CSS** and **scikit-learn**, it classifies addiction severity according to DSM-5 clinical criteria and estimates neural recovery/dopamine re-baselining windows.

---

## Key Features
- **Client-Side ML Inference**: Executes Random Forest trees directly in the browser's javascript engine (zero network latency, total user privacy).
- **Interactive Dashboards**: Gauge metrics, financial spend over 1/5/10 years, sleep quality impact, and recovery timelines.
- **Dynamic Dopamine Charts**: Interactive charts projecting receptor sensitivity progress over the recovery period.
- **Clinical Action Plans**: Customized behavioral recommendations based on severity and category.
- **Optional Python API**: FastAPI server serving the serialized joblib models.

---

## Project Structure
```text
├── ml_model/               # Python ML Pipeline
│   ├── dataset_generator.py # Generates DSM-5 criteria synthetic dataset
│   ├── train.py            # Trains RandomForests & exports to JSON / Joblib
│   └── test_pipeline.py    # Pipeline unit verification
├── frontend/               # React Dashboard (Vite + Vanilla CSS)
│   ├── src/
│   │   ├── App.jsx         # Core app screens & questionnaire
│   │   ├── index.css       # Custom glassmorphic dark-mode CSS design system
│   │   ├── main.jsx        # App entry point
│   │   └── utils/
│   │       ├── mlEvaluator.js       # Client-side RF classifier interpreter
│   │       └── addiction_models.json # Exported ML decision boundaries
│   ├── package.json
│   └── vercel.json         # Static hosting configuration
├── backend/                # Optional Python API Server
│   ├── main.py             # FastAPI prediction endpoints
│   └── requirements.txt    # Python library requirements
└── run_local.bat           # Local automated orchestrator script (Windows)
```

---

## Quick Start: Local Run

### Windows (Automated)
Simply double-click the **`run_local.bat`** script in the project root directory. It will:
1. Run `ml_model/train.py` to compile the models.
2. Install the necessary node dependencies.
3. Start the local development server at `http://localhost:3000`.

### Manual Local Running

#### 1. Machine Learning Pipeline
Ensure Python 3.9+ is installed. In your terminal, run:
```bash
# Install scikit-learn & pandas
pip install pandas scikit-learn joblib

# Generate dataset and train models
python ml_model/train.py
```

#### 2. Running Frontend
Navigate to the `frontend/` directory, install packages, and boot:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

#### 3. Optional Backend (FastAPI)
To run the python prediction API instead of client-side execution:
```bash
# Install backend requirements
pip install -r backend/requirements.txt

# Start uvicorn server
uvicorn backend.main:app --reload
```
The FastAPI documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

---

## Hosting & Deployment

### 1. Frontend Static Hosting (Recommended)
Since the application operates client-side for maximum speed and absolute privacy, the frontend can be hosted for **free** on major static hosts:

#### Vercel
1. Install the Vercel CLI: `npm install -g vercel`.
2. Navigate to the `frontend/` directory and run: `vercel`.
3. Follow the prompts. The `vercel.json` rewrite configuration is already set up inside `frontend/` to support SPA routing.

#### Netlify
1. Build the production build: `npm run build` in the `frontend` folder.
2. Drag and drop the `frontend/dist` directory into the Netlify Web Dashboard.

---

## How the Machine Learning Model Works
1. **Clinical Mapping**: `dataset_generator.py` crafts records representing user habits. It calculates a weighted severity index using thresholds mimicking DSM-5 classification checklists (e.g. impact on daily obligations, withdrawal distress, failed quit attempts).
2. **Classifier & Regressor**: `train.py` fits a `RandomForestClassifier` (accuracy ~88%) to predict severity category (Mild, Moderate, Severe) and a `RandomForestRegressor` (R² ~0.87) to estimate the recovery duration.
3. **JSON Tree Transpiler**: Instead of forcing browser devices to download massive binary web-assembly dependencies, the random forest tree split nodes and thresholds are compiled into structured JSON trees. `mlEvaluator.js` recursively walks these trees in plain Javascript, giving instantaneous, offline prediction scores.

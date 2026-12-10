# AI Interview Preparation Assistant

A full-stack Data Science and Machine Learning web application built with **React + TypeScript + Tailwind CSS**, **FastAPI**, **Scikit-learn**, **Pandas**, and **NumPy**, reflecting practical ML engineering concepts from industrial training at **Ether Infotech**.

## Architecture

### Backend (`backend/`)
- **FastAPI REST API** (`backend/main.py`) with CORS middleware and Pydantic request validation
- **NLP Answer Evaluator** (`backend/ml/evaluator.py`): `TfidfVectorizer` (1–2 n-grams, sublinear TF) + Cosine Similarity paired with multi-token key-concept matching
- **ML Readiness Classifier & Trajectory Estimator** (`backend/ml/performance_model.py`):
  - `Pipeline(StandardScaler(), RandomForestClassifier)` trained and evaluated with 80/20 stratified split and 5-fold cross-validation on `backend/data/interview_training_dataset.csv`
  - Pandas Exploratory Data Analysis (summary stats, class balance, missing-value check, target correlations)
  - `LinearRegression` longitudinal score trajectory estimator
- **SQLite Persistence** (`backend/database.py`): stores sessions, evaluated answers, bookmarks, profile, and settings

### Frontend (`frontend/`)
- React 18 + Vite + TypeScript
- Tailwind CSS, Framer Motion, Recharts, Lucide React, React Router, Axios
- Pages: Dashboard, Start Interview, Question Bank, My Performance, Interview History, Learning Insights, Profile, Settings

## Running Locally

### 1. Start the FastAPI Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Start the React Frontend
```powershell
cd frontend
npm run dev
```

Configure `frontend/.env` with:
```env
VITE_API_BASE_URL=http://localhost:8000
```

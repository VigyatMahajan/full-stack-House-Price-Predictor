"""
main.py — FastAPI backend for the California House Price Predictor.

Endpoints:
  GET  /           → health check
  GET  /health     → health check JSON
  POST /predict    → return predicted price
"""

import os
import pickle
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.datasets import fetch_california_housing
from sklearn.tree import DecisionTreeRegressor
from sklearn.model_selection import train_test_split

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="House Price Predictor API",
    description="Decision Tree Regressor trained on the California Housing dataset.",
    version="1.0.0",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
# Allow Vercel frontend + local dev
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000,https://full-stack-house-price-predictor.vercel.app",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # keep open for Vercel preview URLs
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model loading (lazy-train if pkl missing) ─────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")


def _train_and_save() -> DecisionTreeRegressor:
    """Train a fresh model and cache it to disk."""
    print("[startup] model.pkl not found — training now…")
    data = fetch_california_housing()
    X_train, _, y_train, _ = train_test_split(
        data.data, data.target, test_size=0.2, random_state=42
    )
    m = DecisionTreeRegressor(
        max_depth=10,
        min_samples_split=10,
        min_samples_leaf=5,
        random_state=42,
    )
    m.fit(X_train, y_train)
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(m, f)
    print("[startup] model.pkl saved ✓")
    return m


def _load_model() -> DecisionTreeRegressor:
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            return pickle.load(f)
    return _train_and_save()


model: DecisionTreeRegressor = _load_model()

# ── Schema ────────────────────────────────────────────────────────────────────
class HouseFeatures(BaseModel):
    MedInc: float     = Field(..., ge=0,    description="Median income in block group (in $10k)")
    HouseAge: float   = Field(..., ge=1,    description="Median house age in block group (years)")
    AveRooms: float   = Field(..., ge=0,    description="Average number of rooms per household")
    AveBedrms: float  = Field(..., ge=0,    description="Average number of bedrooms per household")
    Population: float = Field(..., ge=1,    description="Block group population")
    AveOccup: float   = Field(..., ge=0,    description="Average number of household members")
    Latitude: float   = Field(..., ge=32.0, le=42.0, description="Block group latitude")
    Longitude: float  = Field(..., ge=-125.0, le=-114.0, description="Block group longitude")


class PredictionResponse(BaseModel):
    predicted_price: float
    predicted_price_usd: float
    unit: str


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "House Price Predictor API is running."}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy", "model": "DecisionTreeRegressor", "dataset": "California Housing"}


@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
def predict(features: HouseFeatures):
    try:
        input_array = np.array([[
            features.MedInc,
            features.HouseAge,
            features.AveRooms,
            features.AveBedrms,
            features.Population,
            features.AveOccup,
            features.Latitude,
            features.Longitude,
        ]])
        prediction = model.predict(input_array)[0]
        # Target is in $100k — convert to USD
        price_usd = float(prediction) * 100_000
        return PredictionResponse(
            predicted_price=round(float(prediction), 4),
            predicted_price_usd=round(price_usd, 2),
            unit="$100,000",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

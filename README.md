# Full-Stack House Price Predictor

A production-ready full-stack ML web application that predicts California median house prices using a **Decision Tree Regressor** trained on the [California Housing Dataset](https://scikit-learn.org/stable/datasets/real_world.html#california-housing-dataset).

---

## 🏗️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| ML Model  | Scikit-learn · Decision Tree      |
| Backend   | Python · FastAPI · Uvicorn        |
| Frontend  | React 19 · Vite · Tailwind CSS v4 |
| Hosting   | Render (backend) · Vercel (frontend) |

---

## 🚀 Quick Start (Local)

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python train_model.py      # generates model.pkl
uvicorn main:app --reload  # runs on http://127.0.0.1:8000
```

> API docs available at `http://127.0.0.1:8000/docs`

### 2. Frontend

```bash
cd my-project
npm install
npm run dev                # runs on http://localhost:5173
```

---

## 📡 API Reference

### `POST /predict`

**Request body:**

```json
{
  "MedInc":     3.5,
  "HouseAge":   20,
  "AveRooms":   5.5,
  "AveBedrms":  1.0,
  "Population": 1200,
  "AveOccup":   2.8,
  "Latitude":   37.5,
  "Longitude":  -120.0
}
```

**Response:**

```json
{
  "predicted_price":     2.1342,
  "predicted_price_usd": 213420.0,
  "unit":                "$100,000"
}
```

---

## 🌐 Deployment

### Backend → Render

1. Push this repo to GitHub.
2. Create a new **Web Service** on [render.com](https://render.com).
3. Set **Root Directory** to `backend`.
4. Build Command: `pip install -r requirements.txt && python train_model.py`
5. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Copy the Render URL (e.g. `https://house-price-api.onrender.com`).

### Frontend → Vercel

1. Import the repo in [vercel.com](https://vercel.com).
2. Set **Root Directory** to `my-project`.
3. Add environment variable:
   ```
   VITE_API_URL = https://house-price-api.onrender.com
   ```
4. Deploy — Vercel auto-detects Vite.

---

## 📊 Dataset Features

| Feature     | Description                               |
|-------------|-------------------------------------------|
| MedInc      | Median income (in $10,000 units)          |
| HouseAge    | Median house age in block group (years)   |
| AveRooms    | Average rooms per household               |
| AveBedrms   | Average bedrooms per household            |
| Population  | Block group population                    |
| AveOccup    | Average household members                 |
| Latitude    | Block group latitude                      |
| Longitude   | Block group longitude                     |

**Target:** Median house value in $100,000 units.

---

## 👤 Author

**Vigyat Mahajan** · [GitHub](https://github.com/VigyatMahajan)

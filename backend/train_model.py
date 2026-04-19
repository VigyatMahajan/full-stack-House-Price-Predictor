"""
train_model.py — Train the Decision Tree Regressor on California Housing dataset
and persist it as model.pkl for use by the FastAPI server.

Run once before starting the server:
    python train_model.py
"""

import pickle
from sklearn.datasets import fetch_california_housing
from sklearn.tree import DecisionTreeRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import numpy as np

print("Fetching California Housing dataset...")
data = fetch_california_housing()

X = data.data          # shape (20640, 8)
y = data.target        # in units of $100k

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training Decision Tree Regressor on full dataset (no 20% sampling — production mode)...")
model = DecisionTreeRegressor(
    max_depth=10,
    min_samples_split=10,
    min_samples_leaf=5,
    random_state=42
)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
mse   = mean_squared_error(y_test, y_pred)
rmse  = np.sqrt(mse)
r2    = r2_score(y_test, y_pred)

print(f"Model trained successfully!")
print(f"  RMSE : {rmse:.4f}  (in $100k units)")
print(f"  R²   : {r2:.4f}")

with open("model.pkl", "wb") as f:
    pickle.dump(model, f)

print("Model saved to model.pkl (done)")

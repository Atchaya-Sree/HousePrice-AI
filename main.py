
import numpy as np
import pandas as pd
import joblib

from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split, RandomizedSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

# ==========================================
# 1. LOAD DATASET
# ==========================================

housing = fetch_california_housing(as_frame=True)
df = housing.frame

print("\nDATASET OVERVIEW")
print("----------------")
print(df.head())
print("\nDataset Shape:", df.shape)


# ==========================================
# 2. DATASET EXPLORATION
# ==========================================

print("\nDATASET INFORMATION")
print("-------------------")
df.info()

print("\nSTATISTICAL SUMMARY")
print("-------------------")
print(df.describe())

print("\nMISSING VALUES")
print("--------------")
print(df.isnull().sum())

print("\nDUPLICATE ROWS")
print("--------------")
print(df.duplicated().sum())

print("\nCORRELATION WITH HOUSE VALUE")
print("----------------------------")
print(df.corr()["MedHouseVal"].sort_values(ascending=False))


# ==========================================
# 3. SEPARATE FEATURES AND TARGET
# ==========================================

X = df.drop("MedHouseVal", axis=1)
y = df["MedHouseVal"]

print("\nFEATURES AND TARGET")
print("-------------------")
print("X Shape:", X.shape)
print("y Shape:", y.shape)


# ==========================================
# 4. TRAIN-TEST SPLIT
# ==========================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("\nTRAIN-TEST SPLIT")
print("----------------")
print("X_train:", X_train.shape)
print("X_test:", X_test.shape)
print("y_train:", y_train.shape)
print("y_test:", y_test.shape)


# ==========================================
# 5. FEATURE SCALING
# ==========================================

scaler = StandardScaler()

X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)


# ==========================================
# 6. LINEAR REGRESSION
# ==========================================

lr_model = LinearRegression()

lr_model.fit(X_train_scaled, y_train)

lr_pred = lr_model.predict(X_test_scaled)

lr_mae = mean_absolute_error(y_test, lr_pred)
lr_mse = mean_squared_error(y_test, lr_pred)
lr_rmse = np.sqrt(lr_mse)
lr_r2 = r2_score(y_test, lr_pred)

print("\nLINEAR REGRESSION RESULTS")
print("-------------------------")
print("MAE:", lr_mae)
print("MSE:", lr_mse)
print("RMSE:", lr_rmse)
print("R2 Score:", lr_r2)


# ==========================================
# 7. RANDOM FOREST
# ==========================================

rf_model = RandomForestRegressor(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

rf_model.fit(X_train, y_train)

rf_pred = rf_model.predict(X_test)

rf_mae = mean_absolute_error(y_test, rf_pred)
rf_mse = mean_squared_error(y_test, rf_pred)
rf_rmse = np.sqrt(rf_mse)
rf_r2 = r2_score(y_test, rf_pred)

print("\nRANDOM FOREST RESULTS")
print("---------------------")
print("MAE:", rf_mae)
print("MSE:", rf_mse)
print("RMSE:", rf_rmse)
print("R2 Score:", rf_r2)


# ==========================================
# 8. HYPERPARAMETER TUNING
# ==========================================

param_grid = {
    "n_estimators": [100, 200, 300],
    "max_depth": [10, 20, 30, None],
    "min_samples_split": [2, 5, 10],
    "min_samples_leaf": [1, 2, 4]
}

rf = RandomForestRegressor(
    random_state=42,
    n_jobs=-1
)

random_search = RandomizedSearchCV(
    estimator=rf,
    param_distributions=param_grid,
    n_iter=10,
    cv=3,
    scoring="r2",
    random_state=42,
    n_jobs=-1,
    verbose=1
)

random_search.fit(X_train, y_train)

print("\nBEST PARAMETERS")
print("----------------")
print(random_search.best_params_)

print("\nBEST CROSS VALIDATION R2 SCORE")
print("------------------------------")
print(random_search.best_score_)


# ==========================================
# 9. FINAL TUNED RANDOM FOREST MODEL
# ==========================================

best_model = random_search.best_estimator_
joblib.dump(best_model, "backend/model.pkl")

print("Tuned model saved successfully!")

best_pred = best_model.predict(X_test)

mae = mean_absolute_error(y_test, best_pred)
mse = mean_squared_error(y_test, best_pred)
rmse = np.sqrt(mse)
r2 = r2_score(y_test, best_pred)

print("\nFINAL TUNED RANDOM FOREST RESULTS")
print("---------------------------------")
print("MAE:", mae)
print("MSE:", mse)
print("RMSE:", rmse)
print("R2 Score:", r2)


# ==========================================
# 10. MODEL COMPARISON
# ==========================================

comparison = pd.DataFrame({
    "Model": [
        "Linear Regression",
        "Random Forest",
        "Tuned Random Forest"
    ],
    "MAE": [
        lr_mae,
        rf_mae,
        mae
    ],
    "MSE": [
        lr_mse,
        rf_mse,
        mse
    ],
    "RMSE": [
        lr_rmse,
        rf_rmse,
        rmse
    ],
    "R2 Score": [
        lr_r2,
        rf_r2,
        r2
    ]
})

print("\nFINAL MODEL COMPARISON")
print("----------------------")
print(comparison.to_string(index=False))


# ==========================================
# 11. FEATURE IMPORTANCE
# ==========================================

importance = pd.DataFrame({
    "Feature": X.columns,
    "Importance": best_model.feature_importances_
})

importance = importance.sort_values(
    by="Importance",
    ascending=False
)

print("\nFEATURE IMPORTANCE")
print("------------------")
print(importance.to_string(index=False))


# ==========================================
# 12. NEW SAMPLE PREDICTION
# ==========================================

new_house = pd.DataFrame([{
    "MedInc": 5.0,
    "HouseAge": 30.0,
    "AveRooms": 5.0,
    "AveBedrms": 1.0,
    "Population": 1000.0,
    "AveOccup": 3.0,
    "Latitude": 34.0,
    "Longitude": -118.0
}])

new_prediction = best_model.predict(new_house)

print("\nNEW DISTRICT VALUE PREDICTION")
print("-----------------------------")
print("Predicted Value:", new_prediction[0])
print("Predicted Value in Dollars:", new_prediction[0] * 100000)

print("\nPROJECT COMPLETED!")

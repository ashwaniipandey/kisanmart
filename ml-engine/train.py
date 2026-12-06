"""Feature engineering and scikit-learn time-series training pipeline for KisanMart."""

from __future__ import annotations

from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

CATEGORICAL_FEATURES = ["commodity", "mandi"]
NUMERIC_FEATURES = [
    "day_of_year",
    "month",
    "day_of_week",
    "rolling_mean_7",
    "rolling_mean_14",
    "rolling_std_7",
    "lag_1",
    "lag_7",
    "lag_14",
    "momentum_7_pct",
    "momentum_14_pct",
    "mean_reversion_14_pct",
    "volatility_pct",
]
FEATURE_COLUMNS = CATEGORICAL_FEATURES + NUMERIC_FEATURES
TARGET_PRICE_COLUMN = "modal_price"
TARGET_RETURN_COLUMN = "daily_return"


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Compute temporal, lag, and causal rolling features per (commodity, mandi)."""
    featured = df.copy()
    featured["date"] = pd.to_datetime(featured["date"])
    featured = featured.sort_values(["commodity", "mandi", "date"])

    featured["day_of_year"] = featured["date"].dt.day_of_year
    featured["month"] = featured["date"].dt.month
    featured["day_of_week"] = featured["date"].dt.day_of_week

    grouped = featured.groupby(["commodity", "mandi"], sort=False)["modal_price"]

    # Causal lag and rolling features (strictly shifted by 1 day to avoid target leakage)
    prev_day_price = grouped.shift(1)
    featured["lag_1"] = prev_day_price
    featured["lag_7"] = grouped.shift(7)
    featured["lag_14"] = grouped.shift(14)

    featured["rolling_mean_7"] = (
        prev_day_price.groupby([featured["commodity"], featured["mandi"]], sort=False)
        .rolling(window=7, min_periods=7)
        .mean()
        .reset_index(level=[0, 1], drop=True)
    )
    featured["rolling_mean_14"] = (
        prev_day_price.groupby([featured["commodity"], featured["mandi"]], sort=False)
        .rolling(window=14, min_periods=14)
        .mean()
        .reset_index(level=[0, 1], drop=True)
    )
    featured["rolling_std_7"] = (
        prev_day_price.groupby([featured["commodity"], featured["mandi"]], sort=False)
        .rolling(window=7, min_periods=7)
        .std()
        .reset_index(level=[0, 1], drop=True)
    )

    # Scale-invariant momentum and mean-reversion signals derived from lags & rolling stats
    featured["momentum_7_pct"] = (featured["lag_1"] - featured["lag_7"]) / featured["lag_7"]
    featured["momentum_14_pct"] = (featured["lag_1"] - featured["lag_14"]) / featured["lag_14"]
    featured["mean_reversion_14_pct"] = (
        featured["lag_1"] - featured["rolling_mean_14"]
    ) / featured["rolling_mean_14"]
    featured["volatility_pct"] = featured["rolling_std_7"] / featured["rolling_mean_7"]

    # Target: next-day fractional price return relative to lag_1
    featured[TARGET_RETURN_COLUMN] = (
        featured[TARGET_PRICE_COLUMN] - featured["lag_1"]
    ) / featured["lag_1"]

    featured = featured.dropna(
        subset=NUMERIC_FEATURES + [TARGET_PRICE_COLUMN, TARGET_RETURN_COLUMN]
    )
    featured = featured.sort_values(["date", "commodity", "mandi"]).reset_index(drop=True)
    return featured


def build_pipeline() -> Pipeline:
    """Create preprocessing + HistGradientBoostingRegressor pipeline (zero C++ build deps)."""
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                CATEGORICAL_FEATURES,
            ),
            ("num", "passthrough", NUMERIC_FEATURES),
        ],
        remainder="drop",
    )

    regressor = HistGradientBoostingRegressor(
        max_iter=250,
        learning_rate=0.04,
        max_depth=5,
        min_samples_leaf=30,
        l2_regularization=2.0,
        random_state=42,
    )

    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("regressor", regressor),
        ]
    )


def extract_series_context(
    raw_df: pd.DataFrame,
    test_eval_df: pd.DataFrame,
    y_test_price: pd.Series,
    y_pred_price: np.ndarray,
) -> dict[str, object]:
    """Extract recent 21-day history buffers and holdout error bounds for serving."""
    eval_frame = test_eval_df[["commodity", "mandi"]].copy()
    eval_frame["residual"] = y_test_price.to_numpy() - y_pred_price

    per_commodity_std = (
        eval_frame.groupby("commodity")["residual"].std().fillna(20.0).to_dict()
    )
    global_residual_std = float(np.std(eval_frame["residual"]))

    raw_sorted = raw_df.copy()
    raw_sorted["date"] = pd.to_datetime(raw_sorted["date"])
    raw_sorted = raw_sorted.sort_values(["commodity", "mandi", "date"])

    series_history: dict[tuple[str, str], dict[str, object]] = {}
    for (commodity, mandi), grp in raw_sorted.groupby(["commodity", "mandi"]):
        tail = grp.tail(21)
        series_history[(str(commodity), str(mandi))] = {
            "latest_date": tail["date"].iloc[-1].strftime("%Y-%m-%d"),
            "latest_price": float(tail["modal_price"].iloc[-1]),
            "recent_prices": [float(x) for x in tail["modal_price"].tolist()],
            "recent_arrivals": [float(x) for x in tail["arrival_volume_qtl"].tolist()],
            "residual_std": float(per_commodity_std.get(str(commodity), global_residual_std)),
        }

    return {
        "commodities": sorted(raw_sorted["commodity"].unique().tolist()),
        "mandis": sorted(raw_sorted["mandi"].unique().tolist()),
        "series_history": series_history,
        "global_residual_std": global_residual_std,
    }


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    data_path = base_dir / "data" / "mandi_daily_rates.csv"
    models_dir = base_dir / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    artifact_path = models_dir / "mandi_forecast_pipeline.joblib"

    if not data_path.exists():
        raise FileNotFoundError(
            f"Dataset not found at {data_path}. Run `python ml-engine/generate_data.py` first."
        )

    raw_df = pd.read_csv(data_path)
    featured_df = build_features(raw_df)

    # Strict chronological time-based 80/20 split across unique dates
    unique_dates = np.sort(featured_df["date"].unique())
    split_idx = int(len(unique_dates) * 0.80)
    cutoff_date = unique_dates[split_idx]

    train_mask = featured_df["date"] < cutoff_date
    test_mask = featured_df["date"] >= cutoff_date

    train_df = featured_df.loc[train_mask]
    test_df = featured_df.loc[test_mask]

    X_train = train_df[FEATURE_COLUMNS]
    y_train_ret = train_df[TARGET_RETURN_COLUMN]
    X_test = test_df[FEATURE_COLUMNS]
    y_test_price = test_df[TARGET_PRICE_COLUMN]

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train_ret)

    pred_returns = pipeline.predict(X_test)
    y_pred_price = test_df["lag_1"].to_numpy() * (1.0 + pred_returns)

    mae = float(mean_absolute_error(y_test_price, y_pred_price))
    rmse = float(root_mean_squared_error(y_test_price, y_pred_price))
    r2 = float(r2_score(y_test_price, y_pred_price))
    mape = float(
        np.mean(np.abs((y_test_price.to_numpy() - y_pred_price) / y_test_price.to_numpy())) * 100.0
    )

    print("=== KisanMart Mandi Price Forecast Training ===")
    print(f"Dataset rows (featured): {len(featured_df):,}")
    print(f"Train rows (80%):        {len(train_df):,} (< {pd.Timestamp(cutoff_date).strftime('%Y-%m-%d')})")
    print(f"Test rows  (20%):        {len(test_df):,} (>= {pd.Timestamp(cutoff_date).strftime('%Y-%m-%d')})")
    print(f"MAE:                     ₹{mae:.2f}/Qtl")
    print(f"RMSE:                    ₹{rmse:.2f}/Qtl")
    print(f"R² Score:                {r2:.5f}")
    print(f"MAPE:                    {mape:.2f}%")

    # Refit final production pipeline on 100% of available historical data
    X_full = featured_df[FEATURE_COLUMNS]
    y_full_ret = featured_df[TARGET_RETURN_COLUMN]
    production_pipeline = build_pipeline()
    production_pipeline.fit(X_full, y_full_ret)

    context = extract_series_context(raw_df, test_df, y_test_price, y_pred_price)
    bundle = {
        "pipeline": production_pipeline,
        "categorical_features": CATEGORICAL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "feature_columns": FEATURE_COLUMNS,
        "prediction_mode": "return",
        "metrics": {
            "mae": round(mae, 2),
            "rmse": round(rmse, 2),
            "r2": round(r2, 5),
            "mape": round(mape, 2),
            "train_rows": int(len(train_df)),
            "test_rows": int(len(test_df)),
        },
        **context,
    }

    joblib.dump(bundle, artifact_path)
    print(f"Saved trained model pipeline bundle to: {artifact_path}")


if __name__ == "__main__":
    main()

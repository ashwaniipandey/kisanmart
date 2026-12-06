"""Generate a realistic 2-year daily Indian mandi price time-series dataset."""

from __future__ import annotations

from pathlib import Path
import numpy as np
import pandas as pd

MANDIS: list[dict[str, object]] = [
    {
        "mandi": "Varanasi (Chandanpur)",
        "district": "Varanasi",
        "state": "Uttar Pradesh",
        "price_mult": 1.00,
        "volume_mult": 1.00,
    },
    {
        "mandi": "Chandauli",
        "district": "Chandauli",
        "state": "Uttar Pradesh",
        "price_mult": 1.022,
        "volume_mult": 0.92,
    },
    {
        "mandi": "Mirzapur",
        "district": "Mirzapur",
        "state": "Uttar Pradesh",
        "price_mult": 1.042,
        "volume_mult": 0.78,
    },
    {
        "mandi": "Ghazipur",
        "district": "Ghazipur",
        "state": "Uttar Pradesh",
        "price_mult": 1.014,
        "volume_mult": 0.86,
    },
    {
        "mandi": "Khanna (Punjab)",
        "district": "Ludhiana",
        "state": "Punjab",
        "price_mult": 0.985,
        "volume_mult": 1.55,
    },
    {
        "mandi": "Lasalgaon (Maharashtra)",
        "district": "Nashik",
        "state": "Maharashtra",
        "price_mult": 1.055,
        "volume_mult": 1.25,
    },
    {
        "mandi": "Azadpur (Delhi)",
        "district": "North Delhi",
        "state": "Delhi",
        "price_mult": 1.072,
        "volume_mult": 1.75,
    },
]

COMMODITIES: dict[str, dict[str, object]] = {
    "Wheat (Sharbati)": {
        "base_price": 2520.0,
        "base_arrival": 1450.0,
        "annual_drift": 0.055,
        "harvest_months": (4, 5),
        "harvest_dip": -0.095,
        "lean_months": (11, 12, 1, 2),
        "lean_premium": 0.065,
        "elasticity": -0.14,
        "volatility": 14.0,
        "spread_pct": 0.045,
    },
    "Wheat (Dara)": {
        "base_price": 2340.0,
        "base_arrival": 1850.0,
        "annual_drift": 0.052,
        "harvest_months": (4, 5),
        "harvest_dip": -0.105,
        "lean_months": (11, 12, 1, 2),
        "lean_premium": 0.058,
        "elasticity": -0.15,
        "volatility": 12.0,
        "spread_pct": 0.042,
    },
    "Paddy (Common)": {
        "base_price": 2160.0,
        "base_arrival": 2100.0,
        "annual_drift": 0.048,
        "harvest_months": (10, 11),
        "harvest_dip": -0.110,
        "lean_months": (5, 6, 7, 8),
        "lean_premium": 0.062,
        "elasticity": -0.16,
        "volatility": 13.0,
        "spread_pct": 0.048,
    },
    "Paddy (Grade-A)": {
        "base_price": 2390.0,
        "base_arrival": 1600.0,
        "annual_drift": 0.056,
        "harvest_months": (10, 11),
        "harvest_dip": -0.090,
        "lean_months": (5, 6, 7, 8),
        "lean_premium": 0.072,
        "elasticity": -0.13,
        "volatility": 15.0,
        "spread_pct": 0.050,
    },
    "Mustard (Black)": {
        "base_price": 5420.0,
        "base_arrival": 820.0,
        "annual_drift": 0.050,
        "harvest_months": (4, 5),
        "harvest_dip": -0.088,
        "lean_months": (10, 11, 12, 1),
        "lean_premium": 0.075,
        "elasticity": -0.15,
        "volatility": 28.0,
        "spread_pct": 0.044,
    },
    "Mustard (Yellow)": {
        "base_price": 5680.0,
        "base_arrival": 680.0,
        "annual_drift": 0.052,
        "harvest_months": (4, 5),
        "harvest_dip": -0.082,
        "lean_months": (10, 11, 12, 1),
        "lean_premium": 0.078,
        "elasticity": -0.14,
        "volatility": 30.0,
        "spread_pct": 0.046,
    },
    "Maize": {
        "base_price": 2080.0,
        "base_arrival": 1300.0,
        "annual_drift": 0.046,
        "harvest_months": (10, 11),
        "harvest_dip": -0.105,
        "lean_months": (4, 5, 6, 7),
        "lean_premium": 0.068,
        "elasticity": -0.16,
        "volatility": 14.0,
        "spread_pct": 0.052,
    },
    "Potato": {
        "base_price": 1540.0,
        "base_arrival": 2400.0,
        "annual_drift": 0.060,
        "harvest_months": (2, 3),
        "harvest_dip": -0.165,
        "lean_months": (8, 9, 10, 11),
        "lean_premium": 0.180,
        "elasticity": -0.22,
        "volatility": 22.0,
        "spread_pct": 0.075,
    },
}


def seasonal_cycle_factor(
    month: np.ndarray,
    day_of_year: np.ndarray,
    harvest_months: tuple[int, ...],
    harvest_dip: float,
    lean_months: tuple[int, ...],
    lean_premium: float,
) -> tuple[np.ndarray, np.ndarray]:
    """Compute smooth harvest-dip price multipliers and arrival-surge multipliers."""
    harvest_center = float(np.mean(harvest_months)) * 30.4
    phase = 2.0 * np.pi * (day_of_year - harvest_center) / 365.25

    # Cosine wave troughs during harvest and peaks 6 months later
    seasonal_price = 1.0 + 0.5 * (
        harvest_dip * (1.0 + np.cos(phase)) * 0.5
        + lean_premium * (1.0 - np.cos(phase)) * 0.5
    )

    # Extra crisp harvest-month dampening and lean-month firming
    in_harvest = np.isin(month, harvest_months)
    in_lean = np.isin(month, lean_months)
    seasonal_price = np.where(in_harvest, seasonal_price + 0.5 * harvest_dip, seasonal_price)
    seasonal_price = np.where(in_lean, seasonal_price + 0.4 * lean_premium, seasonal_price)

    # Arrival volumes surge sharply during harvest months and taper in lean season
    arrival_cycle = 1.0 + 0.42 * np.cos(phase)
    arrival_cycle = np.where(in_harvest, arrival_cycle + 0.35, arrival_cycle)
    arrival_cycle = np.where(in_lean, np.maximum(0.45, arrival_cycle - 0.15), arrival_cycle)

    return seasonal_price, np.maximum(0.40, arrival_cycle)


def generate_dataset(num_days: int = 730, seed: int = 42) -> pd.DataFrame:
    """Synthesize 2 years of daily mandi prices with agricultural seasonality and elasticity."""
    rng = np.random.default_rng(seed)
    end_date = pd.Timestamp.today().normalize()
    dates = pd.date_range(end=end_date, periods=num_days, freq="D")

    day_idx = np.arange(num_days, dtype=float)
    months = dates.month.to_numpy()
    day_of_year = dates.day_of_year.to_numpy()
    day_of_week = dates.day_of_week.to_numpy()

    # Sunday mandi slowdown reduces arrivals; Monday post-weekend restocking boosts volume
    dow_volume_mult = np.where(day_of_week == 6, 0.58, np.where(day_of_week == 0, 1.16, 1.0))

    records: list[pd.DataFrame] = []

    for commodity, spec in COMMODITIES.items():
        base_price = float(spec["base_price"])
        base_arrival = float(spec["base_arrival"])
        annual_drift = float(spec["annual_drift"])
        harvest_months = tuple(spec["harvest_months"])  # type: ignore[arg-type]
        harvest_dip = float(spec["harvest_dip"])
        lean_months = tuple(spec["lean_months"])  # type: ignore[arg-type]
        lean_premium = float(spec["lean_premium"])
        elasticity = float(spec["elasticity"])
        volatility = float(spec["volatility"])
        spread_pct = float(spec["spread_pct"])

        seasonal_price, arrival_cycle = seasonal_cycle_factor(
            months, day_of_year, harvest_months, harvest_dip, lean_months, lean_premium
        )
        drift_mult = 1.0 + annual_drift * (day_idx / 365.0)

        for mandi_info in MANDIS:
            mandi_name = str(mandi_info["mandi"])
            district = str(mandi_info["district"])
            state = str(mandi_info["state"])
            mandi_price_mult = float(mandi_info["price_mult"])
            mandi_vol_mult = float(mandi_info["volume_mult"])

            # Arrival volume with seasonal cycle, weekly cadence, and supply shocks
            arrival_noise = rng.lognormal(mean=0.0, sigma=0.13, size=num_days)
            expected_arrival = base_arrival * mandi_vol_mult * arrival_cycle * dow_volume_mult
            arrival_volume = np.round(expected_arrival * arrival_noise, 1)

            # Supply elasticity: short-term excess arrivals vs seasonal norm dampen modal price
            arrival_ratio = np.clip(arrival_volume / expected_arrival, 0.55, 1.85)
            elasticity_mult = np.power(arrival_ratio, elasticity)

            # Fundamental equilibrium price trajectory
            equilibrium = base_price * mandi_price_mult * drift_mult * seasonal_price * elasticity_mult

            # Autoregressive momentum (mean-reverting AR(1) around fundamental equilibrium)
            modal_prices = np.empty(num_days, dtype=float)
            modal_prices[0] = equilibrium[0] + rng.normal(0.0, volatility * 0.6)
            reversion_speed = 0.24
            for t in range(1, num_days):
                shock = rng.normal(0.0, volatility)
                modal_prices[t] = (
                    modal_prices[t - 1]
                    + reversion_speed * (equilibrium[t] - modal_prices[t - 1])
                    + shock
                )

            modal_prices = np.round(np.maximum(modal_prices, 350.0), 0)

            # Intraday grade/moisture spread around modal price
            half_spread = modal_prices * spread_pct * rng.uniform(0.75, 1.25, size=num_days)
            min_prices = np.round(np.maximum(modal_prices - half_spread * rng.uniform(0.85, 1.15, size=num_days), 250.0), 0)
            max_prices = np.round(modal_prices + half_spread * rng.uniform(0.85, 1.15, size=num_days), 0)

            # Enforce min_price <= modal_price <= max_price
            min_prices = np.minimum(min_prices, modal_prices)
            max_prices = np.maximum(max_prices, modal_prices)

            df_slice = pd.DataFrame(
                {
                    "date": dates.strftime("%Y-%m-%d"),
                    "mandi": mandi_name,
                    "district": district,
                    "state": state,
                    "commodity": commodity,
                    "arrival_volume_qtl": arrival_volume,
                    "min_price": min_prices.astype(int),
                    "max_price": max_prices.astype(int),
                    "modal_price": modal_prices.astype(int),
                }
            )
            records.append(df_slice)

    full_df = pd.concat(records, ignore_index=True)
    full_df = full_df.sort_values(["date", "commodity", "mandi"]).reset_index(drop=True)
    return full_df


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    data_dir = base_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    output_path = data_dir / "mandi_daily_rates.csv"

    df = generate_dataset(num_days=730, seed=42)
    df.to_csv(output_path, index=False)

    print(f"Generated {len(df):,} rows across {df['date'].nunique()} days.")
    print(f"Mandis ({df['mandi'].nunique()}): {', '.join(sorted(df['mandi'].unique()))}")
    print(f"Commodities ({df['commodity'].nunique()}): {', '.join(sorted(df['commodity'].unique()))}")
    print(f"Saved dataset to: {output_path}")


if __name__ == "__main__":
    main()

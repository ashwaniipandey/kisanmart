# KisanMart

**Smart Pan-India Agritech Marketplace, Net-Profit Mandi Calculator & AI Price Intelligence**

[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.9-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://kisanmart-steel.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[Live Demo](https://kisanmart-steel.vercel.app) · [Local FastAPI Docs](http://127.0.0.1:8000/docs)

KisanMart connects Indian farmers directly with verified roller flour mills, gola traders, and APMC buyers across all **28 States and 8 Union Territories**. By factoring Haversine/road transport freight and mandi handling deductions into real-time commodity prices, farmers can see true net in-hand realization before dispatching their harvest.

---

## Key Features

- **Role-Based Marketplace & Profile Hub (`/profile`):** Dedicated onboarding, address management, password controls, and annual trade ledgers (`2024–2026`) tailored for Farmers, Mill Owners, and Gola Traders, paired with 6-digit PIN-code geocoding via the India Post API (`api.postalpincode.in`).
- **Live Market Intelligence:** Continuous auto-scrolling APMC mandi rate & government scheme ribbon (`LiveMarketTicker`), authentication-gated `NotificationDrawer` (deal activity & MSP alerts), 1-click WhatsApp Deal Slip sharing on harvest listings, and a smooth 3D Light/Dark theme toggle.
- **Official Agmarknet Integration:** Syncs live mandi rates from the Government of India `data.gov.in` APMC feed (resource `9ef84268-d588-465a-a308-a864a43d0070`) via `/api/mandi-rates/sync`, with automatic fallback to calibrated baseline rates across **21 monitored national APMC mandis**.
- **ML Price Forecasting Engine (`ml-engine/`):** Decoupled Python FastAPI + `scikit-learn` (`HistGradientBoostingRegressor`) microservice delivering multi-day price trajectories (`7`, `15`, and `30` days), confidence intervals, and actionable `BULLISH` / `BEARISH` / `STABLE` (`HOLD` / `SELL_NOW`) advisories.
- **Stealth Executive Control Center (`/admin/login`):** Completely hidden from public navigation and sign-in modals; protected server-side in Node.js via HMAC-SHA256 signed cookies (`kisanmart_admin_token`), featuring a 6-KPI Bento overview, 5 operational tabs (Trader KYC, Crop Listings Moderation, National APMC Rates & 1-click Agmarknet Sync, Freight Engine Configurator, and System Health/Audit), and instant rate overrides.

---

## Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js `15.5.29` (App Router), React `19.1.0`, TypeScript `5`, Tailwind CSS `v4`, Framer Motion, Lucide Icons, Sonner Toasts |
| **Backend & Database** | Next.js Route Handlers (Node.js runtime), Prisma ORM `6.19.3`, PostgreSQL (Supabase), `bcryptjs`, `jose`, Web Crypto HMAC-SHA256 |
| **Maps & Data Visualization** | Leaflet `1.9.4`, `react-leaflet`, Recharts, custom Haversine distance & freight deduction engine |
| **ML Engine** | Python `3.12`, FastAPI, Uvicorn, `scikit-learn` (`HistGradientBoostingRegressor`), `pandas`, `numpy`, `joblib` |
| **External APIs** | Government of India Agmarknet (`api.data.gov.in`), India Post Pincode API (`api.postalpincode.in`), Supabase Storage (optional crop photo uploads) |

---

## System Architecture & Data Flows

### 1. High-Level System Architecture

```mermaid
flowchart TB
  subgraph Client["Client & Presentation Layer (Next.js 15.5, TypeScript 5, Tailwind CSS v4)"]
    UI_Market["Public Marketplace & LiveMarketTicker"]
    UI_Profile["/profile Role-Based Hub & Annual Trade Ledgers"]
    UI_Notify["NotificationDrawer & WhatsApp Deal Slip"]
    UI_Forecast["AIForecastCard & NetProfitCalculator"]
    UI_Admin["Stealth /admin/login Control Center"]
  end

  subgraph AppLayer["Application & API Layer (Vercel / Node.js Runtime)"]
    API_Sync["/api/mandi-rates/sync (GET / POST)"]
    API_User["/api/user/*, /api/listings, /api/calculate"]
    API_Forecast["/api/ai-forecast & /api/auth/*"]
    Guard_Admin["HMAC-SHA256 Admin Guard (kisanmart_admin_token)"]
  end

  subgraph DataLayer["Database & Persistence Layer"]
    DB_Prisma["Prisma 6.19 ORM + PostgreSQL (Supabase)"]
    DB_Cache["Active Mandi Cache & Storage Uploads"]
  end

  subgraph MLLayer["ML Microservice (ml-engine/)"]
    ML_FastAPI["FastAPI 0.115 (POST /predict)"]
    ML_Model["HistGradientBoostingRegressor (mandi_forecast_pipeline.joblib)"]
  end

  subgraph ExtLayer["External APIs"]
    EXT_Agmarknet["data.gov.in Agmarknet Feed (9ef84268-d588-465a-a308-a864a43d0070)"]
    EXT_Post["India Post API (api.postalpincode.in)"]
    EXT_WA["WhatsApp Deep Link (wa.me)"]
  end

  UI_Market --> API_User
  UI_Market --> API_Sync
  UI_Profile --> API_User
  UI_Profile --> EXT_Post
  UI_Notify --> EXT_WA
  UI_Forecast --> API_Forecast
  UI_Admin --> Guard_Admin
  Guard_Admin --> API_Sync
  Guard_Admin --> DB_Prisma

  API_User --> DB_Prisma
  API_Sync --> DB_Cache
  API_Sync --> EXT_Agmarknet
  API_Forecast --> ML_FastAPI
  ML_FastAPI --> ML_Model
```

### 2. Core Data Flows

#### Live Agmarknet Mandi Rates Sync Flow

```mermaid
sequenceDiagram
  autonumber
  participant Caller as "Admin Tab 3 / Cron Job"
  participant SyncRoute as "/api/mandi-rates/sync"
  participant Service as "agmarknet-service.ts"
  participant GovAPI as "api.data.gov.in"
  participant UI as "Admin Table & LiveMarketTicker"

  Caller->>SyncRoute: POST /api/mandi-rates/sync (cookie or x-sync-secret)
  SyncRoute->>SyncRoute: Verify admin/user session or MANDI_SYNC_SECRET
  SyncRoute->>Service: fetchLiveMandiRates(state, district, commodity)
  alt DATA_GOV_IN_API_KEY present and upstream responds
    Service->>GovAPI: GET /resource/9ef84268-d588-465a-a308-a864a43d0070
    GovAPI-->>Service: Raw APMC JSON records
    Service-->>SyncRoute: Normalized rates (source GOVT_AGMARKNET, feedMode LIVE_API)
  else Missing API key, timeout, or portal maintenance
    Service-->>SyncRoute: Fallback baseline rates (feedMode VERIFIED_BASELINE)
  end
  SyncRoute->>Service: updateActiveMandiCache(rates)
  SyncRoute-->>Caller: 200 JSON (success, count, source, feedMode, syncedAt, rates)
  Caller->>UI: Merge rates, append audit log, refresh ticker
```

#### ML Price Forecasting Flow (Offline Training + Runtime Inference)

```mermaid
flowchart LR
  subgraph Offline["Offline Pipeline (ml-engine/)"]
    Gen["generate_data.py (730 days / 40,880 rows)"] --> Train["train.py (80/20 chronological split)"]
    Train --> Eval["Holdout Metrics: R2 0.99973, MAE Rs 21.30/Qtl, RMSE Rs 28.74/Qtl, MAPE 0.67%"]
    Train --> Artifact["models/mandi_forecast_pipeline.joblib"]
  end

  subgraph Runtime["Runtime Inference"]
    NextAPI["Next.js /api/ai-forecast (ML_ENGINE_URL / AI_SERVICE_URL)"] --> FastAPI["FastAPI serve.py (POST /predict or /predict-price)"]
    Artifact --> FastAPI
    FastAPI --> Out["7 / 15 / 30-day forecast + BULLISH / BEARISH / STABLE + HOLD / SELL_NOW"]
  end
```

#### Stealth Admin Auth Flow

```mermaid
sequenceDiagram
  autonumber
  participant Admin as "Operator"
  participant LoginPage as "/admin/login (or /auth)"
  participant LoginAPI as "/api/admin/login"
  participant Layout as "src/app/admin/(protected)/layout.tsx"
  participant Console as "AdminConsoleClient"

  Admin->>LoginPage: Enter ADMIN_EMAIL and ADMIN_PASSWORD
  LoginPage->>LoginAPI: POST credentials
  LoginAPI->>LoginAPI: Validate env vars and sign HMAC-SHA256 via ADMIN_SESSION_SECRET
  LoginAPI-->>LoginPage: Set HttpOnly cookie kisanmart_admin_token
  LoginPage->>Layout: Navigate to /admin (Node.js runtime)
  Layout->>Layout: verifyAdminToken(cookie) or redirect /admin/login
  Layout-->>Console: Render 6-KPI Bento Overview and 5 Management Tabs
```

#### Marketplace, Geolocation & Deal Slip Flow

```mermaid
flowchart LR
  PIN["6-digit PIN in /auth or /profile"] --> IndiaPost["api.postalpincode.in + PINCODE_COORDS fallback"]
  IndiaPost --> Geo["Auto-fill District & State + Haversine mandi ranking"]
  Geo --> Browse["Browse APMC rates & CropListingFeed lots"]
  Browse --> WA["1-click WhatsApp Deal Slip (wa.me with Crop, Qtl, Rate & District)"]
```

### 3. Component Responsibility Summary

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Frontend** | Next.js `15.5.29`, React `19.1.0`, TypeScript `5`, Tailwind CSS `v4` | App Router pages, `LiveMarketTicker`, `NotificationDrawer`, `/profile` hub, net-profit calculator, 3D theme toggle, WhatsApp deal slips |
| **Auth & Security** | Web Crypto HMAC-SHA256, `jose`, `bcryptjs`, Node.js Server Layouts | Standard farmer/buyer JWT sessions (`JWT_SECRET`), stealth `/admin/login`, `kisanmart_admin_token` cookie validation, `x-sync-secret` guard |
| **Data & ORM** | Prisma `6.19.3`, PostgreSQL (Supabase) | Relational persistence for users, roles, mandis, commodities, crop listings, procurement rates, and historical/baseline fallbacks |
| **Live Feed Service** | `src/lib/agmarknet-service.ts`, `/api/mandi-rates/sync` | Parses and normalizes official `data.gov.in` APMC rates, manages active in-memory cache, and serves calibrated fallback rates on outage |
| **ML Engine** | Python `3.12`, FastAPI `0.115`, `scikit-learn` (`HistGradientBoostingRegressor`), `joblib` | Generates 730-day commodity time-series, trains causal lag/rolling pipeline, and serves recursive multi-day price predictions via `/predict` |
| **External APIs** | `api.data.gov.in`, `api.postalpincode.in`, Supabase Storage, WhatsApp (`wa.me`) | Official mandi commodity prices, Indian PIN-code district/state geocoding, crop photo storage, and instant buyer-farmer deal handoff |

---

## ML Engine Performance

Trained on a synthetic 2-year daily commodity panel (`ml-engine/generate_data.py` → `ml-engine/train.py`) modeling Rabi/Kharif harvest dips, arrival supply elasticity, and annual price drift across 7 benchmark mandis and 8 commodity varieties.

| Metric / Property | Value |
| :--- | :--- |
| **Dataset Size** | `730` days / `40,880` daily records (`40,096` featured rows; chronological 80/20 split) |
| **Model Architecture** | `ColumnTransformer` (`OneHotEncoder`) + `HistGradientBoostingRegressor` |
| **Holdout R² Score** | `0.9997` (`0.99973`) |
| **Holdout MAE** | `₹21.30/Qtl` (`RMSE: ₹28.74/Qtl`) |
| **Holdout MAPE** | `0.67%` |
| **Forecast Horizon** | `7–30 days` default (`1–90 days` supported recursively) |
| **Model Artifact** | `ml-engine/models/mandi_forecast_pipeline.joblib` |

### Example `POST /predict` Request & Response

**Request (`http://127.0.0.1:8000/predict`)**

```json
{
  "commodity": "Wheat",
  "mandi": "Varanasi",
  "current_price": 2580,
  "days_ahead": 7
}
```

**Response**

```json
{
  "commodity": "Wheat",
  "mandi": "Varanasi",
  "forecast": [
    { "day": 1, "predicted_price": 2580, "lower_bound": 2556, "upper_bound": 2604 },
    { "day": 2, "predicted_price": 2580, "lower_bound": 2547, "upper_bound": 2614 },
    { "day": 7, "predicted_price": 2580, "lower_bound": 2518, "upper_bound": 2643 }
  ],
  "trend": "STABLE",
  "confidence_score": 0.89,
  "recommendation": "Prices are trading in a narrow band (+0.0%). Sell graded lots steadily or wait for regional mill bids."
}
```

---

## Project Structure

```text
kishan-setu/
├── ml-engine/
│   ├── generate_data.py              # Generates 2-year daily mandi time-series CSV
│   ├── train.py                      # Feature engineering & HistGradientBoosting training
│   ├── serve.py                      # FastAPI server exposing /predict, /predict-price, /health
│   ├── main.py                       # Lightweight FastAPI service entry fallback
│   ├── requirements.txt              # Python ML & API dependencies
│   ├── data/                         # Generated mandi_daily_rates.csv
│   └── models/                       # Exported mandi_forecast_pipeline.joblib
├── prisma/
│   ├── schema.prisma                 # PostgreSQL schema (User, Mandi, Commodity, CropListing, etc.)
│   └── seed.ts                       # Initial database seed script
├── public/
│   ├── favicon.ico                   # Multi-resolution site favicon
│   ├── icon.png                      # App icon asset
│   └── manifest.json                 # Web app manifest
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── (protected)/          # Server-verified Node.js admin layout & dashboard page
│   │   │   └── login/                # Stealth admin sign-in page
│   │   ├── api/                      # Next.js route handlers (auth, calculate, ai-forecast, sync, user)
│   │   ├── auth/                     # Farmer / Buyer login & registration page
│   │   ├── dealer/dashboard/         # Buyer / Mill procurement dashboard
│   │   ├── market-trends/            # Historical mandi trends & analytics page
│   │   ├── profile/                  # Role-based Profile Hub & Annual Trade Ledgers
│   │   ├── layout.tsx                # Root metadata, fonts, theme & providers
│   │   └── page.tsx                  # Main landing page & calculator
│   ├── components/
│   │   ├── admin/                    # AdminConsoleClient (5 tabs + Agmarknet sync)
│   │   ├── analytics/                # CorporatePriceIndex & HistoricalTrendChart
│   │   ├── calculator/               # NetProfitCalculator
│   │   ├── dashboard/                # AIForecastCard
│   │   ├── dealer/                   # DealerDashboardClient
│   │   ├── map/                      # NearbyMandiMap & MandiLocatorSection
│   │   ├── marketplace/              # CropListingFeed, CreateListingModal, ProcurementRatesFeed
│   │   ├── profile/                  # ProfileHubClient
│   │   ├── LiveMarketTicker.tsx      # Continuous mandi rate & govt scheme ticker
│   │   ├── MandiTiltCard.tsx         # Hero net-payout & pincode calculator card
│   │   ├── Navbar.tsx                # Scroll-spy navigation, theme toggle, notification bell
│   │   └── NotificationDrawer.tsx    # Auth-gated deal alerts & public scheme advisories
│   ├── context/                      # AuthContext, LanguageContext, ThemeContext
│   └── lib/                          # agmarknet-service, admin-auth, auth, india-geo-data, mandi-data, pincode-lookup, prisma
├── .env.example                      # Environment variable template
├── package.json
└── vercel.json                       # Multi-service Vercel config (Next.js app + FastAPI ml-engine)
```

---

## Local Setup & Installation

### Prerequisites

- **Node.js** `18+` (recommended `20+`) and `npm`
- **Python** `3.12` (recommended for prebuilt `scikit-learn` / `pandas` wheels on Windows)
- **PostgreSQL** (local instance or Supabase connection string; built-in fallback data activates automatically if DB is offline)

### 1. Clone & Install Frontend Dependencies

```bash
git clone <your-repo-url>
cd kishan-setu
npm install
```

### 2. Configure Environment & Database

Copy `.env.example` to `.env.local` (or `.env`) and fill in your credentials, then initialize Prisma:

```bash
cp .env.example .env.local
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 3. Build, Train & Start the FastAPI ML Engine

```bash
python -m venv ml-engine/venv
# Windows PowerShell: ml-engine\venv\Scripts\Activate.ps1
# macOS / Linux:      source ml-engine/venv/bin/activate

pip install -r ml-engine/requirements.txt
python ml-engine/generate_data.py
python ml-engine/train.py

uvicorn serve:app --app-dir ml-engine --port 8000 --reload
```

### 4. Start the Next.js Development Server

In a new terminal at the project root:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser (FastAPI interactive docs are available at `http://127.0.0.1:8000/docs`).

---

## Environment Variables

Configure these keys in `.env.local` (local development) and in the Vercel Project Settings (production):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes (DB mode) | PostgreSQL / Supabase connection string used by Prisma |
| `ADMIN_EMAIL` | Yes | Email address for Stealth Admin console sign-in (`/admin/login` or unified login detection) |
| `ADMIN_PASSWORD` | Yes | Password paired with `ADMIN_EMAIL` for admin verification |
| `ADMIN_SESSION_SECRET` | Yes | Secret key used to sign/verify the `kisanmart_admin_token` HMAC-SHA256 cookie |
| `JWT_SECRET` | Recommended | Secret used by `jose` to sign standard farmer/buyer session JWTs (`src/lib/auth.ts`) |
| `DATA_GOV_IN_API_KEY` | Optional | API key for live `api.data.gov.in` Agmarknet mandi rate sync (falls back to baseline rates if omitted) |
| `ML_ENGINE_URL` / `AI_SERVICE_URL` | Optional | Base URL of the FastAPI ML service (defaults to `http://127.0.0.1:8000`; auto-bound in `vercel.json`) |
| `MANDI_SYNC_SECRET` | Optional | Header secret (`x-sync-secret` or Bearer token) for automated `/api/mandi-rates/sync` calls |
| `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL for uploading crop photos to Storage (`src/app/api/upload/route.ts`) |
| `SUPABASE_SERVICE_ROLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase key for storage uploads (falls back to local `public/uploads/` if omitted) |

---

## API Routes Overview

| Method & Endpoint | Purpose |
| :--- | :--- |
| `POST /api/calculate` | Calculates freight deductions and ranks mandis by net pocket profit |
| `POST /api/ai-forecast` | Queries the FastAPI ML engine (`/predict-price`) with resilient seasonal fallback |
| `GET / POST /api/mandi-rates/sync` | Fetches & caches live Agmarknet rates from `data.gov.in` (requires admin/user session or sync secret) |
| `GET / POST /api/listings` | Lists active harvest lots with state/district/crop filters or creates a new listing |
| `GET /api/buyers` | Returns verified mill owners and gola traders |
| `GET / POST /api/procurement` & `PATCH / DELETE /api/procurement/[id]` | Manages mill/dealer daily procurement rates |
| `POST /api/upload` | Uploads crop lot images (max 5 MB; JPG, PNG, WebP) to Supabase Storage or local disk |
| `POST /api/auth/register`, `login`, `logout`, `GET /api/auth/me` | Standard farmer/buyer authentication and stealth admin credential detection |
| `GET / PUT /api/user/profile` & `POST /api/user/password` | Manages Profile Hub personal/mill address details and password updates |
| `POST /api/admin/login`, `logout`, `GET / PATCH / DELETE /api/admin/actions` | Admin session management, KPI telemetry, KYC verification, and listing moderation |
| `POST http://127.0.0.1:8000/predict` | FastAPI multi-day ML price forecast (`forecast`, `trend`, `confidence_score`, `recommendation`) |
| `GET http://127.0.0.1:8000/health` | FastAPI service & loaded model artifact health check |

---

## Screenshots

<!-- TODO: Replace placeholder paths under docs/screenshots/ with captured UI images -->

| View | Preview |
| :--- | :--- |
| **Landing Page & Net-Profit Calculator** | `docs/screenshots/landing-calculator.png` *(Add screenshot here)* |
| **Live Mandi Ticker & Notification Drawer** | `docs/screenshots/live-ticker-notifications.png` *(Add screenshot here)* |
| **AI Price Forecast & Market Trends** | `docs/screenshots/ai-price-forecast.png` *(Add screenshot here)* |
| **Stealth Admin Control Center & Agmarknet Sync** | `docs/screenshots/admin-control-center.png` *(Add screenshot here)* |

---

## Deployment & Verification

- **Vercel Multi-Service Setup:** [vercel.json](vercel.json) defines both the Next.js frontend (`app`) and the Python FastAPI microservice (`ml-engine`), automatically injecting `ML_ENGINE_URL` into the Next.js runtime.
- **Node.js Admin Auth:** Admin route protection runs strictly on the Node.js server runtime (`src/app/admin/(protected)/layout.tsx`) with no Edge middleware, avoiding Vercel Services Edge runtime conflicts.
- **Vercel Environment Setup:** Configure `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `JWT_SECRET`, and `DATA_GOV_IN_API_KEY` in the **Vercel Dashboard** before deploying.
- **Verified Build Output:** Verified with `npx tsc --noEmit` (0 errors) and `npx next build` (`26` prerendered static pages & icons alongside dynamic App Router API routes).

---

## License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.

Copyright © 2026 Ashwani Pandey
